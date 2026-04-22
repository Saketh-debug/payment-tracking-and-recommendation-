import { Plan, Transaction, UserProfile, InterventionResult, LLMContext } from '../types';
import { Category, CATEGORY_PRIORITIES } from '../constants/priorities';
import { projectTrajectory } from './projectionEngine';
import { differenceInDays, isSameMonth } from 'date-fns';
import { AVERAGE_WEEKS_PER_MONTH, getTimelineStats, getTotalWeeklyBudget } from './planMath';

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
  
  const now = new Date();
  const monthTransactions = transactions.filter((tx) => isSameMonth(new Date(tx.date), now));
  const catSpentSoFar = monthTransactions
    .filter((tx) => tx.category === category)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const monthlyLimitForCategory = Math.max(
    1,
    Math.round(plan.weeklyLimits[category] * AVERAGE_WEEKS_PER_MONTH)
  );
  const categorySpentPercent = ((catSpentSoFar + proposedAmount) / monthlyLimitForCategory) * 100;
  const weeklyTotalBudget = getTotalWeeklyBudget(plan);
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const recentTransactions = transactions.filter((tx) => new Date(tx.date) >= oneWeekAgo);
  const spentThisWeek = recentTransactions.reduce((sum, tx) => sum + tx.amount, 0);
  const weeklyBudgetRemainingAfter = Math.max(0, weeklyTotalBudget - spentThisWeek - proposedAmount);
  const weeklyDiscretionaryStart = (Object.keys(plan.weeklyLimits) as Category[])
    .filter((entryCategory) => CATEGORY_PRIORITIES[entryCategory] === 'LOW')
    .reduce((sum, entryCategory) => sum + plan.weeklyLimits[entryCategory], 0);

  const recentLowPrioritySpent = recentTransactions
    .filter((tx) => CATEGORY_PRIORITIES[tx.category] === 'LOW')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const discretionaryRemaining = Math.max(
    0,
    weeklyDiscretionaryStart - recentLowPrioritySpent - (priority === 'LOW' ? proposedAmount : 0)
  );

  let severity: 'SOFT' | 'HARD' | 'NONE' = 'NONE';
  if (
    categorySpentPercent >= 95 ||
    weeklyBudgetRemainingAfter <= 0 ||
    (priority === 'LOW' && discretionaryRemaining <= 0)
  ) {
    severity = 'HARD';
  } else if (categorySpentPercent >= 70 || discretionaryRemaining <= weeklyDiscretionaryStart * 0.2) {
    severity = 'SOFT';
  }

  const baseProjection = projectTrajectory(profile, plan, transactions);
  const projectionIfProceeds = Math.max(0, baseProjection.actualProjectedSavings - proposedAmount);
  if (projectionIfProceeds < profile.savingsGoal && severity === 'NONE') {
    severity = 'SOFT';
  }
  
  const shouldWarn = severity !== 'NONE';
  const { elapsedDays, remainingDays } = getTimelineStats(profile, now);
  const recentTxs = transactions.slice(0, 5).map((tx) => ({
    category: tx.category,
    amount: tx.amount,
    daysAgo: differenceInDays(now, new Date(tx.date))
  }));

  const llmContext: LLMContext = {
    proposedAmount,
    category,
    customCategoryText: customText,
    currentBalance: profile.currentBalance,
    savingsGoal: profile.savingsGoal,
    timeHorizonMonths: profile.timeHorizonMonths,
    daysElapsed: elapsedDays,
    daysRemaining: remainingDays,
    monthlyLimitForCategory,
    spentInCategoryThisMonth: catSpentSoFar,
    categorySpentPercent,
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
    savingsImpact: Math.max(0, profile.savingsGoal - projectionIfProceeds),
    categorySpentPercent,
    weeklyBudgetRemainingAfter,
    monthlyBudgetRemainingAfter: Math.max(0, monthlyLimitForCategory - (catSpentSoFar + proposedAmount)),
    priority,
    llmPromptContext: llmContext
  };
}
