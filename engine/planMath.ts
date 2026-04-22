import { addDays, differenceInCalendarDays, startOfDay } from 'date-fns';
import { CATEGORY_PRIORITIES, Category } from '../constants/priorities';
import { Plan, TrajectoryPoint, Transaction, UserProfile } from '../types';

export const AVERAGE_DAYS_PER_MONTH = 30.44;
export const AVERAGE_WEEKS_PER_MONTH = AVERAGE_DAYS_PER_MONTH / 7;

function distributeEvenly(categories: Category[], total: number): Record<Category, number> {
  const safeTotal = Math.max(0, total);
  const base = categories.length > 0 ? Math.floor(safeTotal / categories.length) : 0;
  let remainder = categories.length > 0 ? safeTotal - base * categories.length : 0;

  return categories.reduce((acc, category) => {
    acc[category] = base + (remainder > 0 ? 1 : 0);
    remainder = Math.max(0, remainder - 1);
    return acc;
  }, {} as Record<Category, number>);
}

export function getPlanAnchorDate(profile: Pick<UserProfile, 'setupCompletedAt'>) {
  return startOfDay(new Date(profile.setupCompletedAt));
}

export function getPlanEndDate(profile: Pick<UserProfile, 'setupCompletedAt' | 'timeHorizonMonths'>) {
  return addDays(
    getPlanAnchorDate(profile),
    Math.ceil(profile.timeHorizonMonths * AVERAGE_DAYS_PER_MONTH)
  );
}

export function getTimelineStats(
  profile: Pick<UserProfile, 'setupCompletedAt' | 'timeHorizonMonths'>,
  now = new Date()
) {
  const anchorDate = getPlanAnchorDate(profile);
  const today = startOfDay(now);
  const endDate = getPlanEndDate(profile);
  const totalDays = Math.max(1, differenceInCalendarDays(endDate, anchorDate));
  const elapsedDays = Math.min(totalDays, Math.max(0, differenceInCalendarDays(today, anchorDate)));
  const remainingDays = Math.max(0, differenceInCalendarDays(endDate, today));
  const elapsedWeeks = Math.max(1, Math.ceil(Math.max(elapsedDays, 1) / 7));
  const remainingWeeks = Math.max(1, Math.ceil(Math.max(remainingDays, 1) / 7));

  return {
    anchorDate,
    endDate,
    totalDays,
    elapsedDays,
    remainingDays,
    elapsedWeeks,
    remainingWeeks,
  };
}

export function getSpendableRemaining(currentBalance: number, savingsGoal: number) {
  return Math.max(0, currentBalance - savingsGoal);
}

export function getWeeklyPlanLimit(spendableRemaining: number, remainingWeeks: number) {
  if (remainingWeeks <= 0) return 0;
  return Math.max(0, Math.floor(spendableRemaining / remainingWeeks));
}

export function getMonthlyPlanLimit(weeklyPlanLimit: number) {
  return Math.max(0, Math.floor(weeklyPlanLimit * AVERAGE_WEEKS_PER_MONTH));
}

export function estimateStartingBalance(profile: UserProfile, transactions: Transaction[]) {
  return profile.currentBalance + transactions.reduce((sum, tx) => sum + tx.amount, 0);
}

export function allocateWeeklyLimits(
  weeklyPlanLimit: number,
  weeklyDiscretionaryBudget: number
): Record<Category, number> {
  const highCategories = (Object.keys(CATEGORY_PRIORITIES) as Category[]).filter(
    (category) => CATEGORY_PRIORITIES[category] === 'HIGH'
  );
  const mediumCategories = (Object.keys(CATEGORY_PRIORITIES) as Category[]).filter(
    (category) => CATEGORY_PRIORITIES[category] === 'MEDIUM'
  );
  const lowCategories = (Object.keys(CATEGORY_PRIORITIES) as Category[]).filter(
    (category) => CATEGORY_PRIORITIES[category] === 'LOW'
  );

  const lowBudgetTotal = Math.min(Math.max(0, weeklyDiscretionaryBudget), weeklyPlanLimit);
  const coreBudgetTotal = Math.max(0, weeklyPlanLimit - lowBudgetTotal);
  const highBudgetTotal = Math.floor(coreBudgetTotal * 0.65);
  const mediumBudgetTotal = Math.max(0, coreBudgetTotal - highBudgetTotal);

  return {
    ...distributeEvenly(highCategories, highBudgetTotal),
    ...distributeEvenly(mediumCategories, mediumBudgetTotal),
    ...distributeEvenly(lowCategories, lowBudgetTotal),
  };
}

export function estimateWeeklyBurnRate(transactions: Transaction[], now = new Date()) {
  if (transactions.length === 0) return 0;

  const windowStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  const recentSpent = transactions
    .filter((tx) => new Date(tx.date) >= windowStart)
    .reduce((sum, tx) => sum + tx.amount, 0);

  if (recentSpent > 0) {
    return Math.round(recentSpent / 2);
  }

  const oldestTx = transactions.reduce(
    (oldest, tx) => (new Date(tx.date) < oldest ? new Date(tx.date) : oldest),
    new Date(transactions[0].date)
  );
  const daysCovered = Math.max(7, differenceInCalendarDays(now, oldestTx));
  const totalSpent = transactions.reduce((sum, tx) => sum + tx.amount, 0);

  return Math.round(totalSpent / (daysCovered / 7));
}

export function buildSavingsTrajectory(
  profile: UserProfile,
  weeklyPlanLimit: number,
  transactions: Transaction[],
  now = new Date()
): TrajectoryPoint[] {
  const { elapsedWeeks, remainingWeeks } = getTimelineStats(profile, now);
  const pointCount = Math.max(2, remainingWeeks + 1);
  const projectedWeeklyBurn = estimateWeeklyBurnRate(transactions, now) || weeklyPlanLimit;

  return Array.from({ length: pointCount }).map((_, index) => {
    const weeksAhead = index;
    const idealBalance = Math.max(0, profile.currentBalance - weeklyPlanLimit * weeksAhead);
    const projectedBalance = Math.max(0, profile.currentBalance - projectedWeeklyBurn * weeksAhead);

    return {
      weekNumber: elapsedWeeks + weeksAhead,
      idealCumulativeSavings: idealBalance,
      projectedCumulativeSavings: projectedBalance,
      date: addDays(now, weeksAhead * 7).toISOString(),
    };
  });
}

export function getTotalWeeklyBudget(plan: Plan) {
  return (Object.values(plan.weeklyLimits) as number[]).reduce((sum, amount) => sum + amount, 0);
}
