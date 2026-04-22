import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useFinanceStore } from '../../store/useFinanceStore';
import { formatRupees } from '../../utils/currency';

export default function Step5Confirm() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { completeOnboarding } = useFinanceStore();
  const [isLoading, setIsLoading] = useState(false);

  const balance = parseInt(params.balance as string, 10);
  const goal = parseInt(params.goal as string, 10);
  const months = parseInt(params.months as string, 10);
  const discretionary = parseInt(params.discretionary as string, 10);

  // Simplified projection preview
  const spendableRemaining = Math.max(0, balance - goal);
  const monthlyLimit = Math.floor(spendableRemaining / months);
  
  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await completeOnboarding({
        id: 1,
        currentBalance: balance,
        savingsGoal: goal,
        timeHorizonMonths: months,
        weeklyDiscretionaryBudget: discretionary,
        setupCompletedAt: new Date().toISOString(),
      });
      // Replace removes the onboarding stack so we can't go back
      router.replace('/(tabs)');
    } catch (e) {
      console.error(e);
      // Handle error
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1 justify-between">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <Text variant="heading" className="mb-4">Your Custom Plan</Text>
        <Text variant="body" className="text-textSecondary mb-8">
          Review the plan before we start tracking and warning against risky spends.
        </Text>

        <Card className="mb-4">
          <View className="mb-4">
            <Text variant="label" className="normal-case tracking-normal text-textMuted mb-1">Starting Balance</Text>
            <Text className="text-2xl font-bold">{formatRupees(balance)}</Text>
          </View>
          
          <View className="mb-4">
            <Text variant="label" className="normal-case tracking-normal text-textMuted mb-1">Protected Balance Goal</Text>
            <Text className="text-2xl font-bold">{formatRupees(goal)}</Text>
            <Text variant="muted">in {months} months</Text>
          </View>

          <View className="mb-4 pt-4 border-t border-border">
            <Text variant="label" className="normal-case tracking-normal text-textMuted mb-1">Estimated Monthly Limit</Text>
            <Text className="text-2xl font-bold text-accent">{formatRupees(monthlyLimit)}</Text>
            <Text variant="muted">Across all categories</Text>
          </View>
          
          <View className="pt-4 border-t border-border">
            <Text variant="label" className="normal-case tracking-normal text-textMuted mb-1">Discretionary Cap</Text>
            <Text className="text-xl font-bold text-warning">{formatRupees(discretionary)} / week</Text>
          </View>
        </Card>
      </ScrollView>

      <View className="flex-row gap-4 mb-4 mt-4">
        <Button variant="secondary" className="flex-1" onPress={() => router.back()} disabled={isLoading}>Back</Button>
        <Button className="flex-1" onPress={handleConfirm} isLoading={isLoading}>Start Tracking</Button>
      </View>
    </View>
  );
}
