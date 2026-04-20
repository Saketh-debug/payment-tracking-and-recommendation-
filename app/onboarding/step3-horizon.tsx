import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Text } from '../../components/ui/Text';
import { Button } from '../../components/ui/Button';

export default function Step3Horizon() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [months, setMonths] = useState<number>(6);

  const handleNext = () => {
    router.push({\`./step4-discretionary?balance=\${params.balance}&goal=\${params.goal}&months=\${months}\`});
  };

  return (
    <View className="flex-1 justify-between">
      <View>
        <Text variant="heading" className="mb-4">Time Horizon</Text>
        <Text variant="body" className="text-textSecondary mb-8">
          How many months do you want to give yourself to reach this goal? (3-24 months)
        </Text>
        
        <View className="flex-row items-center justify-between bg-surfaceElevated p-6 rounded-xl border border-border">
          <Button variant="ghost" onPress={() => setMonths(Math.max(3, months - 1))}>
            <Text className="text-3xl">-</Text>
          </Button>
          
          <View className="items-center">
            <Text className="text-5xl font-bold">{months}</Text>
            <Text variant="label" className="text-textMuted mt-2">months</Text>
          </View>

          <Button variant="ghost" onPress={() => setMonths(Math.min(24, months + 1))}>
            <Text className="text-3xl">+</Text>
          </Button>
        </View>
      </View>

      <View className="flex-row gap-4 mb-4">
        <Button variant="secondary" className="flex-1" onPress={() => router.back()}>
          Back
        </Button>
        <Button className="flex-1" onPress={handleNext}>
          Next
        </Button>
      </View>
    </View>
  );
}
