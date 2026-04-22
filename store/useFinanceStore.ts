import { create } from 'zustand';
import * as SQLite from 'expo-sqlite';
import { UserProfile, Plan, Transaction, InterventionResult } from '../types';
import { Category } from '../constants/priorities';
import { buildPlan } from '../engine/planBuilder';
import { replan } from '../engine/replanEngine';
import { checkIntervention } from '../engine/interventionSystem';
import {
  getUserProfile,
  saveUserProfile,
  getActivePlan,
  savePlan,
  getTransactions,
  saveTransaction,
} from '../db/queries';
import { calculateBehavior } from '../engine/behaviorTracker';
import { generateUUID } from '../utils/uuid';

interface FinanceState {
  profile: UserProfile | null;
  activePlan: Plan | null;
  transactions: Transaction[];
  isOnboarded: boolean;
  isLoading: boolean;
  
  loadData: () => Promise<void>;
  completeOnboarding: (profile: UserProfile) => Promise<void>;
  logTransaction: (
    amount: number,
    category: Category,
    customText?: string,
    note?: string,
    proceededDespiteWarning?: boolean
  ) => Promise<void>;
  updateBalance: (newBalance: number) => Promise<void>;
  checkIntervention: (amount: number, category: Category, customText?: string) => Promise<InterventionResult>;
}

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('finance.db');
  }
  return dbPromise;
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  profile: null,
  activePlan: null,
  transactions: [],
  isOnboarded: false,
  isLoading: true,

  loadData: async () => {
    const db = await getDb();
    const profile = await getUserProfile(db);
    const activePlan = await getActivePlan(db);
    const transactions = await getTransactions(db);

    set({
      profile,
      activePlan,
      transactions,
      isOnboarded: !!profile,
      isLoading: false,
    });
  },

  completeOnboarding: async (profile: UserProfile) => {
    const db = await getDb();
    await saveUserProfile(db, profile);
    const plan = buildPlan(profile);
    await savePlan(db, plan);
    
    set({
      profile,
      activePlan: plan,
      isOnboarded: true,
    });
  },

  logTransaction: async (amount, category, customText, note, proceededDespiteWarning = false) => {
    const state = get();
    if (!state.profile || !state.activePlan) return;

    const db = await getDb();
    
    // Update balance
    const updatedProfile = {
      ...state.profile,
      currentBalance: Math.max(0, state.profile.currentBalance - amount),
    };

    const newTx: Transaction = {
      id: generateUUID(),
      amount,
      category,
      customCategoryText: customText,
      note,
      date: new Date().toISOString(),
      planVersion: state.activePlan.version,
      wasWarned: proceededDespiteWarning, // Warning implicitly fired if they proceeded
      userProceededDespiteWarning: proceededDespiteWarning,
      balanceAfter: updatedProfile.currentBalance,
    };

    const newTransactions = [newTx, ...state.transactions];

    // Replan based on the new transaction
    const newPlan = replan(updatedProfile, state.activePlan, newTransactions);

    // Persist everything
    await saveUserProfile(db, updatedProfile);
    await saveTransaction(db, newTx);
    await savePlan(db, newPlan);

    set({
      profile: updatedProfile,
      transactions: newTransactions,
      activePlan: newPlan,
    });
  },

  updateBalance: async (newBalance: number) => {
    const state = get();
    if (!state.profile || !state.activePlan) return;

    const db = await getDb();
    const updatedProfile = {
      ...state.profile,
      currentBalance: newBalance,
    };

    const newPlan = replan(updatedProfile, state.activePlan, state.transactions);
    
    await saveUserProfile(db, updatedProfile);
    await savePlan(db, newPlan);

    set({
      profile: updatedProfile,
      activePlan: newPlan,
    });
  },

  checkIntervention: async (amount, category, customText) => {
    const state = get();
    if (!state.profile || !state.activePlan) {
      throw new Error("Missing profile or plan");
    }

    const behavior = calculateBehavior(state.profile, state.activePlan, state.transactions);

    return checkIntervention(
      amount,
      category,
      customText,
      state.activePlan,
      state.transactions,
      state.profile,
      behavior.overrideRateThisMonth
    );
  },
}));
