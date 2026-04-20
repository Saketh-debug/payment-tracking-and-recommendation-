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

export default function AnalyticsScreen() {
  const { profile, activePlan, transactions } = useFinanceStore();

  if (!profile || !activePlan) return null;

  const behavior = calculateBehavior(profile, activePlan, transactions);

  // Compute category spend for the month
  const currentMonthIdx = new Date().getMonth();
  const monthTransactions = transactions.filter(t => new Date(t.date).getMonth() === currentMonthIdx);
  
  const spentThisMonth: Record<string, number> = {};
  monthTransactions.forEach(t => {
    spentThisMonth[t.category] = (spentThisMonth[t.category] || 0) + t.amount;
  });

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        <Text variant="heading" className="py-4 mb-4">Analytics & Behavior</Text>

        <Card className="mb-8">
          <Text variant="heading" className="mb-4 text-xl">Behavior Patterns</Text>
          <View className="mb-4">
            <Text variant="label" className="text-textMuted mb-1">Discipline Score</Text>
            <Text className={\`text-3xl font-bold \${behavior.disciplineScore >= 70 ? 'text-accent' : 'text-warning'}\`}>
              {behavior.disciplineScore}/100
            </Text>
          </View>
          
          <View className="mb-4">
            <Text variant="label" className="text-textMuted mb-1">Ignored Warnings</Text>
            <Text className="text-lg text-textPrimary">
              {(behavior.overrideRateThisMonth * 100).toFixed(0)}% of limit alerts this month
            </Text>
          </View>

          {behavior.topOverriddenCategory && (
            <View>
              <Text variant="label" className="text-textMuted mb-1">Top Overridden Category</Text>
              <Text className="text-lg text-textPrimary">{behavior.topOverriddenCategory}</Text>
            </View>
          )}
        </Card>

        <Text variant="heading" className="mb-4 text-xl">Trajectory Projection</Text>
        <View className="mb-8 overflow-hidden rounded-xl">
           {/* Hardcoded 340 width as simple mobile approximation to prevent rerenders on layout */}
           <TrajectoryChart 
             data={activePlan.savingsTrajectory} 
             actualCumulativeMax={profile.currentBalance}
             width={340}
             height={220}
           />
        </View>

        <Text variant="heading" className="mb-4 text-xl">Category Spend (This Month)</Text>
        <Card className="mb-8">
          {(Object.keys(activePlan.weeklyLimits) as Category[]).map(cat => {
            const limit = activePlan.weeklyLimits[cat] * 4.33; 
            const spent = spentThisMonth[cat] || 0;
            const progress = spent / limit;
            const info = CATEGORIES[cat];
            return (
              <View key={cat} className="mb-4">
                <View className="flex-row justify-between mb-1">
                  <View className="flex-row items-center">
                     <View className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: info.color }} />
                     <Text className="font-medium text-textPrimary">{info.name}</Text>
                  </View>
                  <Text className="text-textPrimary">{formatRupees(spent)} / {formatRupees(limit)}</Text>
                </View>
                <ProgressBar progress={progress} color={progress > 0.9 ? '#F87171' : info.color} />
              </View>
            );
          })}
        </Card>

      </ScrollView>
    </SafeAreaView>
  );
}
