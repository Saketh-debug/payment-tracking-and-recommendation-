import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Text } from '../../components/ui/Text';
import { AmountInput } from '../../components/ui/AmountInput';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export default function Step2Goal() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [goal, setGoal] = useState<number>(0);
  const [error, setError] = useState('');

  const handleNext = () => {
    if (goal <= 0) {
      setError('Please enter a valid savings goal');
      return;
    }
    setError('');
    router.push(`./step3-horizon?balance=${params.balance}&goal=${goal}`);
  };

  return (
    <View className="flex-1 justify-between">
      <View>
        <Text variant="heading" className="mb-4">Savings Goal</Text>
        <Text variant="body" className="text-textSecondary mb-8">
          What minimum balance do you want to protect by the end of this plan?
        </Text>

        <Card className="mb-6">
          <Text variant="muted">Think of this as the floor you do not want your money to fall below.</Text>
        </Card>
        
        <AmountInput 
          value={goal} 
          onChangeValue={setGoal} 
          error={error}
          autoFocus
        />
      </View>

      <View className="flex-row gap-4 mb-4">
        <Button variant="secondary" className="flex-1" onPress={() => router.back()}>Back</Button>
        <Button className="flex-1" onPress={handleNext}>Next</Button>
      </View>
    </View>
  );
}
