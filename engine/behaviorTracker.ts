import { BehaviorSummary, Plan, Transaction, UserProfile, Category } from '../types';
import { projectTrajectory } from './projectionEngine';

export function calculateBehavior(
  profile: UserProfile,
  plan: Plan,
  transactions: Transaction[]
): BehaviorSummary {
  const currentMonthIdx = new Date().getMonth();
  const monthTransactions = transactions.filter(t => new Date(t.date).getMonth() === currentMonthIdx);
  
  const warnedTxs = monthTransactions.filter(t => t.wasWarned);
  const overriddenTxs = warnedTxs.filter(t => t.userProceededDespiteWarning);
  
  const overrideRateThisMonth = warnedTxs.length > 0 ? overriddenTxs.length / warnedTxs.length : 0;
  
  const categoryOverrides: Record<string, number> = {};
  let topOverriddenCategory: Category | null = null;
  let maxOverrides = 0;

  for (const t of overriddenTxs) {
    categoryOverrides[t.category] = (categoryOverrides[t.category] || 0) + 1;
    if (categoryOverrides[t.category] > maxOverrides) {
      maxOverrides = categoryOverrides[t.category];
      topOverriddenCategory = t.category;
    }
  }

  const projection = projectTrajectory(profile, plan, transactions);
  const savingsGap = Math.max(0, projection.idealSavingsToDate - projection.actualProjectedSavings);
  
  // Calculate discipline score
  const savingsGoalScorePenalty = profile.savingsGoal > 0 ? (savingsGap / profile.savingsGoal) * 40 : 0;
  const rawScore = 100 - (overrideRateThisMonth * 60) - savingsGoalScorePenalty;
  const disciplineScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  return {
    overrideRateThisMonth,
    topOverriddenCategory,
    disciplineScore,
    idealProjectedSavings: projection.idealSavingsToDate,
    actualProjectedSavings: projection.actualProjectedSavings,
    savingsGap,
  };
}
