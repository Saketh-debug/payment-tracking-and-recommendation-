import { SQLiteDatabase } from 'expo-sqlite';
import { UserProfile, Plan, Transaction, ChatMessage } from '../types';

// User Profile
export async function getUserProfile(db: SQLiteDatabase): Promise<UserProfile | null> {
  const result = await db.getFirstAsync<any>('SELECT * FROM user_profile WHERE id = 1');
  if (!result) return null;
  return {
    id: 1,
    currentBalance: result.current_balance,
    savingsGoal: result.savings_goal,
    timeHorizonMonths: result.time_horizon_months,
    weeklyDiscretionaryBudget: result.weekly_discretionary_budget,
    setupCompletedAt: result.setup_completed_at,
  };
}

export async function saveUserProfile(db: SQLiteDatabase, profile: UserProfile) {
  await db.runAsync(
    \`INSERT OR REPLACE INTO user_profile (id, current_balance, savings_goal, time_horizon_months, weekly_discretionary_budget, setup_completed_at)
     VALUES (1, ?, ?, ?, ?, ?)\`,
    [
      profile.currentBalance,
      profile.savingsGoal,
      profile.timeHorizonMonths,
      profile.weeklyDiscretionaryBudget,
      profile.setupCompletedAt,
    ]
  );
}

// Plans
export async function getActivePlan(db: SQLiteDatabase): Promise<Plan | null> {
  const row = await db.getFirstAsync<any>('SELECT * FROM plans WHERE is_active = 1 LIMIT 1');
  if (!row) return null;
  return {
    id: row.id,
    version: row.version,
    createdAt: row.created_at,
    monthlySpendingLimit: row.monthly_spending_limit,
    weeklyLimits: JSON.parse(row.weekly_limits_json),
    projectedSavings: row.projected_savings,
    savingsTrajectory: JSON.parse(row.savings_trajectory_json),
    isActive: row.is_active === 1,
  };
}

export async function savePlan(db: SQLiteDatabase, plan: Plan) {
  if (plan.isActive) {
    await db.runAsync('UPDATE plans SET is_active = 0 WHERE is_active = 1');
  }
  await db.runAsync(
    \`INSERT INTO plans (id, version, created_at, monthly_spending_limit, weekly_limits_json, projected_savings, savings_trajectory_json, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)\`,
    [
      plan.id,
      plan.version,
      plan.createdAt,
      plan.monthlySpendingLimit,
      JSON.stringify(plan.weeklyLimits),
      plan.projectedSavings,
      JSON.stringify(plan.savingsTrajectory),
      plan.isActive ? 1 : 0,
    ]
  );
}

// Transactions
export async function getTransactions(db: SQLiteDatabase): Promise<Transaction[]> {
  const rows = await db.getAllAsync<any>('SELECT * FROM transactions ORDER BY date DESC');
  return rows.map((row) => ({
    id: row.id,
    amount: row.amount,
    category: row.category,
    customCategoryText: row.custom_category_text,
    note: row.note,
    date: row.date,
    planVersion: row.plan_version,
    wasWarned: row.was_warned === 1,
    userProceededDespiteWarning: row.user_proceeded_despite_warning === 1,
    balanceAfter: row.balance_after,
  }));
}

export async function saveTransaction(db: SQLiteDatabase, tx: Transaction) {
  await db.runAsync(
    \`INSERT INTO transactions (id, amount, category, custom_category_text, note, date, plan_version, was_warned, user_proceeded_despite_warning, balance_after)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)\`,
    [
      tx.id,
      tx.amount,
      tx.category,
      tx.customCategoryText || null,
      tx.note || null,
      tx.date,
      tx.planVersion,
      tx.wasWarned ? 1 : 0,
      tx.userProceededDespiteWarning ? 1 : 0,
      tx.balanceAfter,
    ]
  );
}

// Chat Messages
export async function getRecentChatMessages(db: SQLiteDatabase, limit: number = 20): Promise<ChatMessage[]> {
  const rows = await db.getAllAsync<any>('SELECT * FROM chat_messages ORDER BY created_at DESC LIMIT ?', [limit]);
  return rows.reverse().map((row) => ({
    id: row.id,
    role: row.role,
    content: row.content,
    createdAt: row.created_at,
    contextSnapshot: row.context_snapshot_json,
  }));
}

export async function saveChatMessage(db: SQLiteDatabase, msg: ChatMessage) {
  await db.runAsync(
    \`INSERT INTO chat_messages (id, role, content, created_at, context_snapshot_json)
     VALUES (?, ?, ?, ?, ?)\`,
    [msg.id, msg.role, msg.content, msg.createdAt, msg.contextSnapshot || null]
  );
}
