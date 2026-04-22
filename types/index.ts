import { Category, Priority } from '../constants/priorities';

export interface UserProfile {
  id: 1; // always 1, single user
  currentBalance: number; // paise
  savingsGoal: number; // paise
  timeHorizonMonths: number; // 3–24
  weeklyDiscretionaryBudget: number; // paise — food + entertainment + shopping combined
  setupCompletedAt: string; // ISO date
}

export interface Plan {
  id: string; // uuid
  version: number; // increments on every replan
  createdAt: string; // ISO date
  monthlySpendingLimit: number; // paise
  weeklyLimits: Record<Category, number>; // paise per category per week
  projectedSavings: number; // paise — if plan followed perfectly
  savingsTrajectory: TrajectoryPoint[]; // one per remaining week
  isActive: boolean;
}

export interface TrajectoryPoint {
  weekNumber: number;
  idealCumulativeSavings: number;
  projectedCumulativeSavings: number;
  date: string;
}

export interface Transaction {
  id: string;
  amount: number; // paise
  category: Category;
  customCategoryText?: string; // only when category === 'Other'
  note?: string;
  date: string; // ISO
  planVersion: number; // which plan was active
  wasWarned: boolean; // did intervention trigger?
  userProceededDespiteWarning: boolean;
  balanceAfter: number; // paise — snapshot of balance post-transaction
}

export interface InterventionResult {
  shouldWarn: boolean;
  severity: 'SOFT' | 'HARD' | 'NONE';
  savingsImpact: number; // how much this reduces projected savings (paise)
  categorySpentPercent: number; // 0–100
  weeklyBudgetRemainingAfter: number; // paise
  monthlyBudgetRemainingAfter: number; // paise
  priority: Priority;
  llmPromptContext?: LLMContext; // pre-built context object to send to Claude
}

export interface LLMContext {
  proposedAmount: number;
  category: Category;
  customCategoryText?: string;
  currentBalance: number;
  savingsGoal: number;
  timeHorizonMonths: number;
  daysElapsed: number;
  daysRemaining: number;
  monthlyLimitForCategory: number;
  spentInCategoryThisMonth: number;
  categorySpentPercent: number;
  weeklyDiscretionaryRemaining: number;
  projectedSavingsIfProceeds: number;
  projectedSavingsIfCancels: number;
  idealSavings: number;
  recentTransactions: { category: string; amount: number; daysAgo: number }[];
  overrideRateThisMonth: number; // 0–1
  priority: Priority;
  severity: string;
}

export interface BehaviorSummary {
  overrideRateThisMonth: number;
  topOverriddenCategory: Category | null;
  disciplineScore: number; // 0–100
  idealProjectedSavings: number;
  actualProjectedSavings: number;
  savingsGap: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string; // ISO
  contextSnapshot?: string; // stringified JSON
}
