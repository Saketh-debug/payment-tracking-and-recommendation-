import React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { useFinanceStore } from '../../store/useFinanceStore';
import { calculateBehavior } from '../../engine/behaviorTracker';
import { formatRupees } from '../../utils/currency';
import { CATEGORY_PRIORITIES, Category } from '../../constants/priorities';
import { CATEGORIES } from '../../constants/categories';
import { TrajectoryChart } from '../../components/charts/TrajectoryChart';
import { useWindowDimensions } from 'react-native';
import { projectTrajectory } from '../../engine/projectionEngine';
import { isSameMonth } from 'date-fns';
import { getTimelineStats } from '../../engine/planMath';
import { MaterialIcons } from '@expo/vector-icons';

export default function AnalyticsScreen() {
  const { profile, activePlan, transactions } = useFinanceStore();
  const { width } = useWindowDimensions();

  if (!profile || !activePlan) return null;

  const behavior = calculateBehavior(profile, activePlan, transactions);
  const projection = projectTrajectory(profile, activePlan, transactions);
  const timeline = getTimelineStats(profile);

  const now = new Date();
  const monthTransactions = transactions.filter(t => isSameMonth(new Date(t.date), now));
  
  const spentThisMonth: Record<string, number> = {};
  monthTransactions.forEach(t => {
    spentThisMonth[t.category] = (spentThisMonth[t.category] || 0) + t.amount;
  });

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View className="py-4 mb-4">
          <Text variant="heading" className="mb-3">Analytics & Behavior</Text>
          <Text className="text-textSecondary">
            This view shows whether you are preserving the goal floor and which categories are pushing you off track.
          </Text>
        </View>

        <Card elevated className="mb-6">
          <View className="mb-4 flex-row items-center justify-between">
            <View>
              <Text variant="label" className="mb-1 text-textMuted">Behavior Health</Text>
              <Text className={`text-3xl font-bold ${behavior.disciplineScore >= 70 ? 'text-accent' : 'text-warning'}`}>
                {behavior.disciplineScore}/100
              </Text>
            </View>
            <View className={`rounded-full px-3 py-1.5 ${projection.isAheadOfPlan ? 'bg-accent/15' : 'bg-warning/15'}`}>
              <Text className={projection.isAheadOfPlan ? 'text-accent' : 'text-warning'}>
                {projection.isAheadOfPlan ? 'On pace' : 'Behind pace'}
              </Text>
            </View>
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1 rounded-[22px] bg-background px-4 py-4">
              <Text variant="label" className="mb-1 text-textMuted">Days Left</Text>
              <Text>{timeline.remainingDays}</Text>
            </View>
            <View className="flex-1 rounded-[22px] bg-background px-4 py-4">
              <Text variant="label" className="mb-1 text-textMuted">Weekly Burn</Text>
              <Text>{formatRupees(projection.weeklyBurnRate)}</Text>
            </View>
          </View>

          <View className="mt-4 rounded-[22px] bg-background px-4 py-4">
            <Text variant="label" className="mb-1 text-textMuted">Ignored Warnings</Text>
            <Text className="text-lg text-textPrimary">
              {(behavior.overrideRateThisMonth * 100).toFixed(0)}% of alerts this month
            </Text>
            {behavior.topOverriddenCategory ? (
              <Text className="mt-2 text-textSecondary">
                Most commonly overridden category: {behavior.topOverriddenCategory}
              </Text>
            ) : (
              <Text className="mt-2 text-textSecondary">
                No category is standing out yet from warning overrides.
              </Text>
            )}
          </View>
        </Card>

        <View className="mb-6 flex-row gap-3">
          <Card className="flex-1">
            <Text variant="label" className="mb-1 text-textMuted">Plan Projection</Text>
            <Text className="mb-1 text-[24px] font-bold">{formatRupees(projection.projectedSavingsIfDisciplined)}</Text>
            <Text variant="muted">If you stay in line with the plan from here.</Text>
          </Card>
          <Card className="flex-1">
            <Text variant="label" className="mb-1 text-textMuted">Current Projection</Text>
            <Text className="mb-1 text-[24px] font-bold">{formatRupees(projection.actualProjectedSavings)}</Text>
            <Text variant="muted">At the current spending pace.</Text>
          </Card>
        </View>

        <Card className="mb-8">
          <View className="mb-4 flex-row items-center justify-between">
            <View>
              <Text variant="title">Trajectory Projection</Text>
              <Text variant="muted">Ideal vs projected retained balance over the remaining plan.</Text>
            </View>
            <MaterialIcons name="insights" size={22} color="#74A8FF" />
          </View>
          <View className="overflow-hidden rounded-[24px]">
            <TrajectoryChart 
              data={activePlan.savingsTrajectory} 
              actualCumulativeMax={profile.currentBalance}
              width={Math.max(300, width - 72)}
              height={220}
            />
          </View>
        </Card>

        <Text variant="title" className="mb-4">Category Spend This Month</Text>
        <Card className="mb-8">
          {(Object.keys(activePlan.weeklyLimits) as Category[]).map(cat => {
            const limit = Math.round(activePlan.weeklyLimits[cat] * 4.35); 
            const spent = spentThisMonth[cat] || 0;
            const progress = limit > 0 ? spent / limit : 0;
            const info = CATEGORIES[cat];
            return (
              <View key={cat} className="mb-5 last:mb-0">
                <View className="mb-2 flex-row items-center justify-between">
                  <View className="flex-row items-center">
                     <View
                       className="mr-3 h-10 w-10 items-center justify-center rounded-[16px]"
                       style={{ backgroundColor: `${info.color}22` }}
                     >
                       <View className="h-3 w-3 rounded-full" style={{ backgroundColor: info.color }} />
                     </View>
                     <View>
                       <Text className="font-medium text-textPrimary">{info.name}</Text>
                       <Text variant="muted">{CATEGORY_PRIORITIES[cat]} priority</Text>
                     </View>
                  </View>
                  <Text className="text-textPrimary">{formatRupees(spent)} / {formatRupees(limit)}</Text>
                </View>
                <ProgressBar progress={progress} color={progress > 0.9 ? '#FF7B7B' : info.color} />
              </View>
            );
          })}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
