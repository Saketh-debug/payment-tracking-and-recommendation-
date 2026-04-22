import React from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '../../components/ui/Text';
import { SavingsRing } from '../../components/charts/SavingsRing';
import { WeeklyBudgetStrip } from '../../components/dashboard/WeeklyBudgetStrip';
import { useFinanceStore } from '../../store/useFinanceStore';
import { MaterialIcons } from '@expo/vector-icons';
import { calculateBehavior } from '../../engine/behaviorTracker';
import { Category } from '../../constants/priorities';
import { formatRupees } from '../../utils/currency';
import { Card } from '../../components/ui/Card';
import { getTimelineStats, getTotalWeeklyBudget } from '../../engine/planMath';
import { projectTrajectory } from '../../engine/projectionEngine';

export default function DashboardScreen() {
  const router = useRouter();
  const { profile, activePlan, transactions } = useFinanceStore();

  if (!profile || !activePlan) return null;

  const behavior = calculateBehavior(profile, activePlan, transactions);

  // Compute category spend for this week
  const now = new Date();
  const oneWeekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const thisWeekTxs = transactions.filter(t => new Date(t.date).getTime() >= oneWeekAgo);
  
  const spentThisWeek: Record<Category, number> = {} as Record<Category, number>;
  thisWeekTxs.forEach(t => {
    spentThisWeek[t.category] = (spentThisWeek[t.category] || 0) + t.amount;
  });
  const totalWeeklyBudget = getTotalWeeklyBudget(activePlan);
  const spentThisWeekTotal = thisWeekTxs.reduce((sum, tx) => sum + tx.amount, 0);
  const weeklyRemaining = Math.max(0, totalWeeklyBudget - spentThisWeekTotal);
  const spendableRemaining = Math.max(0, profile.currentBalance - profile.savingsGoal);
  const projection = projectTrajectory(profile, activePlan, transactions);
  const timeline = getTimelineStats(profile, now);
  const isHealthy = projection.isAheadOfPlan && behavior.disciplineScore >= 70;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View className="mb-6 flex-row items-center justify-between py-4">
          <View>
            <Text variant="label" className="normal-case tracking-normal text-textMuted">Adaptive finance plan</Text>
            <Text variant="heading">{now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
            <Text className="mt-1 text-textSecondary">
              One place to protect your floor, check spends, and see drift early.
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/settings')}
            className="h-12 w-12 items-center justify-center rounded-[20px] border border-border bg-surface"
          >
            <MaterialIcons name="settings" size={22} color="#F3F7FB" />
          </TouchableOpacity>
        </View>

        <Card elevated className="mb-6">
          <View className="mb-4 flex-row items-center justify-between">
            <View className="rounded-full border border-accent/30 bg-background px-3 py-1.5">
              <Text variant="label" className="text-accent">Plan Live</Text>
            </View>
            <Text variant="muted">{timeline.remainingDays} days left in this plan</Text>
          </View>

          <Text variant="label" className="mb-2 text-textMuted">Current retained balance</Text>
          <Text variant="amount" className="mb-2">{formatRupees(profile.currentBalance)}</Text>
          <Text className={`mb-5 ${isHealthy ? 'text-accent' : 'text-warning'}`}>
            {isHealthy
              ? 'You are on pace to keep the goal protected if you stay near the current lane.'
              : 'The plan needs attention. Use spend checks before making optional purchases.'}
          </Text>

          <View className="mb-5 flex-row gap-3">
            <View className="flex-1 rounded-[22px] bg-background px-4 py-4">
              <Text variant="label" className="mb-1 text-textMuted">Weekly Left</Text>
              <Text>{formatRupees(weeklyRemaining)}</Text>
            </View>
            <View className="flex-1 rounded-[22px] bg-background px-4 py-4">
              <Text variant="label" className="mb-1 text-textMuted">Spendable Buffer</Text>
              <Text>{formatRupees(spendableRemaining)}</Text>
            </View>
          </View>

          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={() => router.push('/check')}
              className="flex-1 rounded-[22px] bg-accent px-4 py-4"
              activeOpacity={0.85}
            >
              <View className="flex-row items-center justify-center gap-2">
                <MaterialIcons name="price-check" size={20} color="#07111F" />
                <Text className="font-medium text-background">Check A Spend</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/chat')}
              className="flex-1 rounded-[22px] border border-border bg-background px-4 py-4"
              activeOpacity={0.85}
            >
              <View className="flex-row items-center justify-center gap-2">
                <MaterialIcons name="forum" size={20} color="#F3F7FB" />
                <Text className="font-medium">Ask Advisor</Text>
              </View>
            </TouchableOpacity>
          </View>
        </Card>

        <View className="mb-6">
          <SavingsRing actual={profile.currentBalance} goal={profile.savingsGoal} />
        </View>

        <Card className="mb-8">
          <View className="flex-row items-start justify-between">
            <View className="flex-1 pr-4">
              <Text variant="label" className="mb-2 text-textMuted">Projection & Discipline</Text>
              <Text variant="title" className="mb-2">
                Score {behavior.disciplineScore}/100
              </Text>
              <Text className="text-textSecondary">
                If you follow the plan from here, your retained balance trends toward {formatRupees(projection.projectedSavingsIfDisciplined)}.
                At the current burn rate, it trends toward {formatRupees(projection.actualProjectedSavings)}.
              </Text>
            </View>
            <View className={`rounded-full px-3 py-1.5 ${behavior.disciplineScore >= 70 ? 'bg-accent/15' : 'bg-warning/15'}`}>
              <Text className={behavior.disciplineScore >= 70 ? 'text-accent' : 'text-warning'}>
                {behavior.disciplineScore >= 70 ? 'Stable' : 'Watchlist'}
              </Text>
            </View>
          </View>

          <View className="mt-5 flex-row gap-3">
            <View className="flex-1 rounded-[22px] bg-background px-4 py-4">
              <Text variant="label" className="mb-1 text-textMuted">Burn Rate</Text>
              <Text>{formatRupees(projection.weeklyBurnRate)}</Text>
            </View>
            <View className="flex-1 rounded-[22px] bg-background px-4 py-4">
              <Text variant="label" className="mb-1 text-textMuted">Goal Gap</Text>
              <Text>{formatRupees(behavior.savingsGap)}</Text>
            </View>
          </View>

          <TouchableOpacity
            className="mt-5 flex-row items-center justify-between rounded-[22px] border border-border bg-background px-4 py-4"
            onPress={() => router.push('/analytics')}
          >
            <View className="flex-1 pr-4">
              <Text className="mb-1">See full analytics</Text>
              <Text variant="muted">Open the trend chart, monthly spend lanes, and behavior breakdown.</Text>
            </View>
            <MaterialIcons name="arrow-forward" size={20} color="#A8B5C7" />
          </TouchableOpacity>
        </Card>

        <WeeklyBudgetStrip 
          limits={activePlan.weeklyLimits}
          spent={spentThisWeek as Record<Category, number>}
        />

        <View className="mb-12">
          <View className="flex-row justify-between items-end mb-4">
            <Text variant="title">Recent Activity</Text>
            <Text variant="muted" onPress={() => router.push('/analytics')}>Open analytics</Text>
          </View>
          
          <Card>
            {transactions.length === 0 ? (
              <View className="items-center py-6">
                <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-background">
                  <MaterialIcons name="receipt-long" size={24} color="#6C7C93" />
                </View>
                <Text className="mb-2 text-center">No transactions yet</Text>
                <Text className="mb-4 text-center text-textMuted">
                  Your first logged spend will appear here and update the plan automatically.
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/check')}
                  className="rounded-[18px] border border-border bg-background px-4 py-3"
                >
                  <Text>Log first spend</Text>
                </TouchableOpacity>
              </View>
            ) : (
              transactions.slice(0, 5).map(tx => (
                <View key={tx.id} className="flex-row items-center justify-between border-b border-border py-3 last:border-b-0">
                  <View className="flex-row items-center flex-1 pr-3">
                    <View className="mr-3 h-11 w-11 items-center justify-center rounded-[18px] bg-background">
                      <MaterialIcons name="payments" size={18} color="#A8B5C7" />
                    </View>
                    <View className="flex-1">
                      <Text numberOfLines={1}>{tx.customCategoryText || tx.category}</Text>
                      <Text variant="muted" className="text-xs">{new Date(tx.date).toLocaleDateString('en-IN')}</Text>
                    </View>
                  </View>
                  <View className="items-end">
                    <Text>-{formatRupees(tx.amount)}</Text>
                    {tx.wasWarned ? (
                      <Text variant="muted" className={tx.userProceededDespiteWarning ? 'text-danger' : 'text-warning'}>
                        Warned
                      </Text>
                    ) : null}
                  </View>
                </View>
              ))
            )}
          </Card>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
