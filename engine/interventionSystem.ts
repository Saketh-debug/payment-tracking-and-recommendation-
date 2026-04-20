import { Plan, Transaction, UserProfile, InterventionResult, LLMContext } from '../types';
import { Category, Priority, CATEGORY_PRIORITIES } from '../constants/priorities';
import { projectTrajectory } from './projectionEngine';
import { differenceInDays } from 'date-fns';

export function checkIntervention(
  proposedAmount: number,
  category: Category,
  customText: string | undefined,
  plan: Plan,
  transactions: Transaction[],
  profile: UserProfile,
  overrideRateThisMonth: number
): InterventionResult {
  const priority = CATEGORY_PRIORITIES[category];
  
  // Monthly calculations
  const now = new Date();
  const currentMonthIdx = now.getMonth();
  
  const monthTransactions = transactions.filter(t => new Date(t.date).getMonth() === currentMonthIdx);
  const catSpentSoFar = monthTransactions
    .filter(t => t.category === category)
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyLimitForCategory = plan.weeklyLimits[category] * 4.33; 
  const categorySpentPercent = ((catSpentSoFar + proposedAmount) / monthlyLimitForCategory) * 100;
  
  // Discretionary calculation
  const weeklyDiscretionaryStart = Object.keys(plan.weeklyLimits)
    .filter(c => CATEGORY_PRIORITIES[c as Category] !== 'HIGH')
    .reduce((sum, c) => sum + plan.weeklyLimits[c as Category], 0);

  const oneWeekAgoTs = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const recentLowMedSpent = transactions
    .filter(t => new Date(t.date).getTime() >= oneWeekAgoTs && CATEGORY_PRIORITIES[t.category] !== 'HIGH')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const discretionaryRemaining = Math.max(0, weeklyDiscretionaryStart - recentLowMedSpent - (priority !== 'HIGH' ? proposedAmount : 0));

  let severity: 'SOFT' | 'HARD' | 'NONE' = 'NONE';
  if (categorySpentPercent >= 90 || (priority === 'LOW' && discretionaryRemaining <= 0)) {
    severity = 'HARD';
  } else if (categorySpentPercent >= 70) {
    severity = 'SOFT';
  }

  // Calculate generic trajectory
  const baseProjection = projectTrajectory(profile, plan, transactions);
  const projectionIfProceeds = Math.max(0, baseProjection.actualProjectedSavings - proposedAmount);
  
  const shouldWarn = severity !== 'NONE';

  const daysElapsed = differenceInDays(now, new Date(plan.createdAt)) || 1;
  const daysRemaining = (profile.timeHorizonMonths * 30.44) - daysElapsed;

  const recentTxs = transactions.slice(0, 5).map(t => ({
    category: t.category,
    amount: t.amount,
    daysAgo: differenceInDays(now, new Date(t.date))
  }));

  const llmContext: LLMContext = {
    proposedAmount,
    category,
    customCategoryText: customText,
    currentBalance: profile.currentBalance,
    savingsGoal: profile.savingsGoal,
    timeHorizonMonths: profile.timeHorizonMonths,
    daysElapsed,
    daysRemaining: Math.floor(daysRemaining),
    monthlyLimitForCategory,
    spentInCategoryThisMonth: catSpentSoFar,
    weeklyDiscretionaryRemaining: discretionaryRemaining,
    projectedSavingsIfProceeds: projectionIfProceeds,
    projectedSavingsIfCancels: baseProjection.actualProjectedSavings,
    idealSavings: baseProjection.idealSavingsToDate,
    recentTransactions: recentTxs,
    overrideRateThisMonth,
    priority,
    severity
  };

  return {
    shouldWarn,
    severity,
    savingsImpact: proposedAmount,
    categorySpentPercent,
    weeklyBudgetRemainingAfter: discretionaryRemaining,
    monthlyBudgetRemainingAfter: Math.max(0, monthlyLimitForCategory - (catSpentSoFar + proposedAmount)),
    priority,
    llmPromptContext: llmContext
  };
}
