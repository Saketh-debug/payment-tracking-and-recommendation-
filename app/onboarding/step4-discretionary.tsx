import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Text } from '../../components/ui/Text';
import { AmountInput } from '../../components/ui/AmountInput';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export default function Step4Discretionary() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [budget, setBudget] = useState<number>(0);
  const [error, setError] = useState('');

  const handleNext = () => {
    if (budget <= 0) {
      setError('Please enter a valid weekly budget');
      return;
    }
    setError('');
    router.push(`./step5-confirm?balance=${params.balance}&goal=${params.goal}&months=${params.months}&discretionary=${budget}`);
  };

  return (
    <View className="flex-1 justify-between">
      <View>
        <Text variant="heading" className="mb-4">Discretionary Budget</Text>
        <Text variant="body" className="text-textSecondary mb-8">
          How much weekly room should shopping, entertainment, and other lower-priority spends share?
        </Text>

        <Card className="mb-6">
          <Text variant="muted">This acts as a hard cap for low-priority categories, even if the broader weekly budget still has room.</Text>
        </Card>
        
        <AmountInput 
          value={budget} 
          onChangeValue={setBudget} 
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
