import { Plan, Transaction, UserProfile } from '../types';
import { differenceInDays, differenceInWeeks } from 'date-fns';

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
  const planStart = new Date(plan.createdAt);
  
  const totalDays = profile.timeHorizonMonths * 30.44; 
  const daysElapsed = differenceInDays(now, planStart) || 1;
  const daysRemaining = Math.max(0, Math.floor(totalDays - daysElapsed));
  const weeksElapsed = differenceInWeeks(now, planStart) || 1;
  
  const totalSpent = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  
  // actualSavingsToDate = currentBalance
  const actualSavingsToDate = profile.currentBalance;
  
  // weeklyBurnRate
  const oneWeekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const lastWeekSpent = transactions
    .filter(tx => new Date(tx.date).getTime() >= oneWeekAgo)
    .reduce((sum, tx) => sum + tx.amount, 0);
    
  const currentBurnRate = lastWeekSpent > 0 ? lastWeekSpent : (totalSpent / weeksElapsed);
  const weeklyBurnRate = currentBurnRate;

  // actualProjectedSavings: project current burn forward
  const weeksRemaining = daysRemaining / 7;
  const projectedFutureSpend = weeklyBurnRate * weeksRemaining;
  const actualProjectedSavings = Math.max(0, profile.currentBalance - projectedFutureSpend);
  
  // idealSavingsToDate
  const currentWeekInfo = plan.savingsTrajectory.find(t => t.weekNumber === weeksElapsed);
  const idealSavingsToDate = currentWeekInfo ? currentWeekInfo.idealCumulativeSavings : profile.savingsGoal;
  
  // Discipline means following the plan limits exactly
  const projectedSavingsIfDisciplined = Math.max(0, profile.currentBalance - (plan.monthlySpendingLimit / 4.33 * weeksRemaining));

  return {
    projectedSavingsIfDisciplined,
    actualProjectedSavings,
    weeklyBurnRate,
    daysRemaining,
    idealSavingsToDate,
    actualSavingsToDate,
    isAheadOfPlan: actualProjectedSavings >= profile.savingsGoal
  };
}
