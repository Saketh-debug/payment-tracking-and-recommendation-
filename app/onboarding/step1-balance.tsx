import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '../../components/ui/Text';
import { AmountInput } from '../../components/ui/AmountInput';
import { Button } from '../../components/ui/Button';
import { useFinanceStore } from '../../store/useFinanceStore';

export default function Step1Balance() {
  const router = useRouter();
  const [balance, setBalance] = useState<number>(0);
  const [error, setError] = useState('');

  const handleNext = () => {
    if (balance <= 0) {
      setError('Please enter a valid balance');
      return;
    }
    setError('');
    // Pass state via params or temporary local state (Zustand doesn't have an onboarding draft)
    // We can just use router param passing for onboarding since it's linear structure
    router.push({\`./step2-goal?balance=\${balance}\`});
  };

  return (
    <View className="flex-1 justify-between">
      <View>
        <Text variant="heading" className="mb-4">Current Balance</Text>
        <Text variant="body" className="text-textSecondary mb-8">
          How much money do you currently have available for your budget?
        </Text>
        
        <AmountInput 
          value={balance} 
          onChangeValue={setBalance} 
          error={error}
          autoFocus
        />
      </View>

      <Button onPress={handleNext} className="mb-4">
        Next
      </Button>
    </View>
  );
}
