import { UserProfile, Plan, TrajectoryPoint } from '../types';
import { CATEGORY_PRIORITIES, Category } from '../constants/priorities';
import { v4 as uuidv4 } from 'uuid';
import { addWeeks, addDays } from 'date-fns';

export function buildPlan(profile: UserProfile): Plan {
  const totalSpendable = Math.max(0, profile.currentBalance - profile.savingsGoal);
  const monthlySpendingLimit = Math.floor(totalSpendable / profile.timeHorizonMonths);
  
  // Weights for priorities
  const totalWeeks = profile.timeHorizonMonths * 4.33;
  const weeklyTotalLimit = Math.floor(monthlySpendingLimit / 4.33);

  // Allocate weekly limits
  // HIGH: 60%, MEDIUM: 30%, LOW: 10%
  const highBudget = Math.floor(weeklyTotalLimit * 0.60);
  const mediumBudget = Math.floor(weeklyTotalLimit * 0.30);
  const lowBudget = profile.weeklyDiscretionaryBudget; // Low priority budget is discretionary budget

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
      // For LOW categories, divide the weekly discretionary budget
      weeklyLimits[cat] = Math.floor(profile.weeklyDiscretionaryBudget / lowCount);
    }
  }

  // Trajectory points
  const savingsTrajectory: TrajectoryPoint[] = [];
  let currentSimulatedBalance = profile.currentBalance;
  let currentSimulatedSavings = 0; // Cumulative savings against the baseline path
  // Ideal savings per week to reach the goal:
  // If we just need to hit savingsGoal at the end, the savings amount shouldn't decrease.
  // Actually, standard savings goal implies user's currentBalance includes the savings.
  // Savings to achieve is `savingsGoal`.
  // Wait, if currentBalance = 100k, savingsGoal = 50k inside timeHorizonMonths = 10.
  // Then we can spend 50k. The ideal trajectory shows how much of the "spendable" budget remains, 
  // or how much we've strictly saved.
  // We'll define idealCumulativeSavings as increasing weekly towards the savingsGoal ? 
  // No, if currentBalance > savingsGoal, saving means just NOT spending it.
  
  const idealWeeklySpend = weeklyTotalLimit;
  const totalWeeksInt = Math.floor(totalWeeks);
  
  for (let i = 1; i <= totalWeeksInt; i++) {
    const pointDate = addWeeks(new Date(), i);
    currentSimulatedBalance -= idealWeeklySpend;
    // idealCumulativeSavings could represent how much is "safely" left for goal.
    // Let's just track the projected balance if followed perfectly
    savingsTrajectory.push({
      weekNumber: i,
      idealCumulativeSavings: currentSimulatedBalance, 
      projectedCumulativeSavings: currentSimulatedBalance,
      date: pointDate.toISOString(),
    });
  }

  return {
    id: uuidv4(),
    version: 1,
    createdAt: new Date().toISOString(),
    monthlySpendingLimit,
    weeklyLimits: weeklyLimits as Record<Category, number>,
    projectedSavings: Math.max(0, profile.currentBalance - (monthlySpendingLimit * profile.timeHorizonMonths)), // essentially goal
    savingsTrajectory,
    isActive: true,
  };
}
