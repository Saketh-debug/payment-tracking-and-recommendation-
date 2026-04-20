import { Plan, UserProfile, TrajectoryPoint, Transaction } from '../types';
import { CATEGORY_PRIORITIES, Category } from '../constants/priorities';
import { v4 as uuidv4 } from 'uuid';
import { addWeeks, differenceInDays } from 'date-fns';

export function replan(profile: UserProfile, oldPlan: Plan, transactions: Transaction[]): Plan {
  // Compute remaining spendable money
  const spendableRemaining = Math.max(0, profile.currentBalance - profile.savingsGoal);
  
  // Compute remaining time
  const now = new Date();
  const planStart = new Date(oldPlan.createdAt);
  const totalDays = profile.timeHorizonMonths * 30.44; 
  const daysElapsed = differenceInDays(now, planStart) || 1;
  const daysRemaining = Math.max(1, totalDays - daysElapsed); // avoid division by 0
  
  const remainingMonths = daysRemaining / 30.44;
  const monthlySpendingLimit = Math.floor(spendableRemaining / remainingMonths);
  
  const weeklyTotalLimit = Math.floor(monthlySpendingLimit / 4.33);

  const highBudget = Math.floor(weeklyTotalLimit * 0.60);
  const mediumBudget = Math.floor(weeklyTotalLimit * 0.30);

  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;

  for (const cat of Object.keys(CATEGORY_PRIORITIES) as Category[]) {
    if (CATEGORY_PRIORITIES[cat] === 'HIGH') highCount++;
    if (CATEGORY_PRIORITIES[cat] === 'MEDIUM') mediumCount++;
    if (CATEGORY_PRIORITIES[cat] === 'LOW') lowCount++;
  }

  const weeklyLimits: Partial<Record<Category, number>> = {};
  for (const cat of Object.keys(CATEGORY_PRIORITIES) as Category[]) {
    if (CATEGORY_PRIORITIES[cat] === 'HIGH') {
      weeklyLimits[cat] = Math.floor(highBudget / highCount);
    } else if (CATEGORY_PRIORITIES[cat] === 'MEDIUM') {
      weeklyLimits[cat] = Math.floor(mediumBudget / mediumCount);
    } else {
      // Discretionary
      weeklyLimits[cat] = Math.floor(profile.weeklyDiscretionaryBudget / lowCount);
    }
  }

  const remainingWeeks = daysRemaining / 7;
  const savingsTrajectory: TrajectoryPoint[] = [];
  let currentSimulatedBalance = profile.currentBalance;
  const idealWeeklySpend = weeklyTotalLimit;
  
  const totalWeeksInt = Math.floor(remainingWeeks);
  for (let i = 1; i <= totalWeeksInt; i++) {
    const pointDate = addWeeks(now, i);
    currentSimulatedBalance -= idealWeeklySpend;
    savingsTrajectory.push({
      weekNumber: oldPlan.savingsTrajectory.length + i, 
      idealCumulativeSavings: currentSimulatedBalance,
      projectedCumulativeSavings: currentSimulatedBalance,
      date: pointDate.toISOString(),
    });
  }

  return {
    id: uuidv4(),
    version: oldPlan.version + 1,
    createdAt: now.toISOString(),
    monthlySpendingLimit,
    weeklyLimits: weeklyLimits as Record<Category, number>,
    projectedSavings: Math.max(0, profile.currentBalance - (monthlySpendingLimit * remainingMonths)),
    savingsTrajectory,
    isActive: true,
  };
}
