import { BehaviorSummary, Plan, Transaction, UserProfile } from '../types';
import { Category } from '../constants/priorities';
import { projectTrajectory } from './projectionEngine';
import { isSameMonth } from 'date-fns';

export function calculateBehavior(
  profile: UserProfile,
  plan: Plan,
  transactions: Transaction[]
): BehaviorSummary {
  const now = new Date();
  const monthTransactions = transactions.filter((tx) => isSameMonth(new Date(tx.date), now));
  
  const warnedTxs = monthTransactions.filter((tx) => tx.wasWarned);
  const overriddenTxs = warnedTxs.filter((tx) => tx.userProceededDespiteWarning);
  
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
  const savingsGap = Math.max(0, projection.projectedSavingsIfDisciplined - projection.actualProjectedSavings);
  
  const savingsGoalScorePenalty = profile.savingsGoal > 0 ? (savingsGap / profile.savingsGoal) * 40 : 0;
  const rawScore = 100 - (overrideRateThisMonth * 60) - savingsGoalScorePenalty;
  const disciplineScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  return {
    overrideRateThisMonth,
    topOverriddenCategory,
    disciplineScore,
    idealProjectedSavings: projection.projectedSavingsIfDisciplined,
    actualProjectedSavings: projection.actualProjectedSavings,
    savingsGap,
  };
}
