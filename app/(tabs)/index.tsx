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

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="flex-row justify-between items-center py-4 mb-4">
          <View>
            <Text variant="muted">Good morning,</Text>
            <Text variant="heading">{now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/settings')}>
            <MaterialIcons name="settings" size={24} color="#F5F5F5" />
          </TouchableOpacity>
        </View>

        {/* Savings Ring */}
        <View className="mb-8 items-center">
          <SavingsRing 
            actual={profile.currentBalance} 
            goal={profile.savingsGoal} 
          />
        </View>

        {/* Behavior Banner */}
        {behavior.disciplineScore < 70 && (
          <TouchableOpacity 
            className="bg-surfaceElevated p-4 rounded-xl border border-warning flex-row items-center justify-between mb-8"
            onPress={() => router.push('/analytics')}
          >
            <View className="flex-1">
              <Text className="text-warning font-bold mb-1">Attention recommended</Text>
              <Text className="text-textSecondary text-sm">
                You're on track to save {formatRupees(behavior.actualProjectedSavings)} instead of {formatRupees(profile.savingsGoal)}.
              </Text>
            </View>
            <MaterialIcons name="arrow-forward-ios" size={16} color="#FACC15" style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        )}

        {/* Weekly Budget Strip */}
        <WeeklyBudgetStrip 
          limits={activePlan.weeklyLimits}
          spent={spentThisWeek as Record<Category, number>}
        />

        {/* Recent Transactions */}
        <View className="mb-12">
          <View className="flex-row justify-between items-end mb-4">
            <Text variant="heading">Recent</Text>
            <Text variant="muted" onPress={() => router.push('/analytics')}>See all</Text>
          </View>
          
          {transactions.length === 0 ? (
            <Text className="text-textMuted text-center py-8">No transactions yet.</Text>
          ) : (
            transactions.slice(0, 5).map(tx => (
              <View key={tx.id} className="flex-row items-center justify-between py-3 border-b border-border">
                <View className="flex-row items-center">
                  <View className="w-10 h-10 rounded-full bg-surfaceElevated items-center justify-center mr-3">
                    <MaterialIcons name="attach-money" size={20} color="#9A9A9A" />
                  </View>
                  <View>
                    <Text className="font-medium">{tx.customCategoryText || tx.category}</Text>
                    <Text variant="muted" className="text-xs">{new Date(tx.date).toLocaleDateString()}</Text>
                  </View>
                </View>
                <View className="items-end">
                  <Text className="font-bold">-{formatRupees(tx.amount)}</Text>
                  {tx.wasWarned && (
                    <View className="flex-row items-center mt-1">
                      <MaterialIcons name="warning" size={12} color={tx.userProceededDespiteWarning ? '#F87171' : '#FACC15'} />
                      <Text className="text-[10px] text-textMuted ml-1">Warned</Text>
                    </View>
                  )}
                </View>
              </View>
            ))
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
