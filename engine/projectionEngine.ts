import { Plan, Transaction, UserProfile } from '../types';
import {
  estimateStartingBalance,
  estimateWeeklyBurnRate,
  getTimelineStats,
  getTotalWeeklyBudget,
} from './planMath';

export interface ProjectionResult {
  projectedSavingsIfDisciplined: number;
  actualProjectedSavings: number;
  weeklyBurnRate: number;
  daysRemaining: number;
  idealSavingsToDate: number;
  actualSavingsToDate: number;
  isAheadOfPlan: boolean;
}

export function projectTrajectory(
  profile: UserProfile,
  plan: Plan,
  transactions: Transaction[]
): ProjectionResult {
  const now = new Date();
  const { elapsedWeeks, remainingDays } = getTimelineStats(profile, now);
  const totalWeeklyBudget = getTotalWeeklyBudget(plan);
  const startingBalanceEstimate = estimateStartingBalance(profile, transactions);
  const actualSavingsToDate = profile.currentBalance;
  const weeklyBurnRate = estimateWeeklyBurnRate(transactions, now);
  const weeksRemaining = Math.max(1, Math.ceil(remainingDays / 7));
  const projectedFutureSpend = weeklyBurnRate * weeksRemaining;
  const actualProjectedSavings = Math.max(0, profile.currentBalance - projectedFutureSpend);
  const idealSpendToDate = Math.min(
    Math.max(0, startingBalanceEstimate - profile.savingsGoal),
    totalWeeklyBudget * elapsedWeeks
  );
  const idealSavingsToDate = Math.max(0, startingBalanceEstimate - idealSpendToDate);
  const projectedSavingsIfDisciplined = Math.max(
    0,
    profile.currentBalance - totalWeeklyBudget * weeksRemaining
  );

  return {
    projectedSavingsIfDisciplined,
    actualProjectedSavings,
    weeklyBurnRate,
    daysRemaining: remainingDays,
    idealSavingsToDate,
    actualSavingsToDate,
    isAheadOfPlan:
      actualSavingsToDate >= idealSavingsToDate ||
      actualProjectedSavings >= projectedSavingsIfDisciplined,
  };
}
