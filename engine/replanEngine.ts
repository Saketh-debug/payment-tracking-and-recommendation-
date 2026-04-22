import { Plan, UserProfile, Transaction } from '../types';
import { v4 as uuidv4 } from 'uuid';
import {
  allocateWeeklyLimits,
  buildSavingsTrajectory,
  getMonthlyPlanLimit,
  getSpendableRemaining,
  getTimelineStats,
  getWeeklyPlanLimit,
} from './planMath';

export function replan(profile: UserProfile, oldPlan: Plan, transactions: Transaction[]): Plan {
  const now = new Date();
  const { remainingWeeks } = getTimelineStats(profile, now);
  const spendableRemaining = getSpendableRemaining(profile.currentBalance, profile.savingsGoal);
  const weeklyPlanLimit = getWeeklyPlanLimit(spendableRemaining, remainingWeeks);
  const monthlySpendingLimit = getMonthlyPlanLimit(weeklyPlanLimit);
  const weeklyLimits = allocateWeeklyLimits(weeklyPlanLimit, profile.weeklyDiscretionaryBudget);
  const savingsTrajectory = buildSavingsTrajectory(profile, weeklyPlanLimit, transactions, now);

  return {
    id: uuidv4(),
    version: oldPlan.version + 1,
    createdAt: now.toISOString(),
    monthlySpendingLimit,
    weeklyLimits,
    projectedSavings: Math.max(0, profile.currentBalance - weeklyPlanLimit * remainingWeeks),
    savingsTrajectory,
    isActive: true,
  };
}
