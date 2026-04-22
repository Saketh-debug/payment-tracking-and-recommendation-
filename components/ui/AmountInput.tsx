import React from 'react';
import { View, TextInput, TextInputProps } from 'react-native';
import { Text, cn } from './Text';

interface AmountInputProps extends Omit<TextInputProps, 'onChangeText' | 'value'> {
  value: number; // in paise
  onChangeValue: (paise: number) => void;
  error?: string;
  className?: string;
}

export function AmountInput({ value, onChangeValue, error, className, ...props }: AmountInputProps) {
  const handleTextChange = (text: string) => {
    // Remove non-numeric chars
    const numericText = text.replace(/[^0-9]/g, '');
    if (!numericText) {
      onChangeValue(0);
      return;
    }
    
    onChangeValue(parseInt(numericText, 10) * 100); // simplify: assume user types rupees
  };

  const displayValue = value > 0 ? (value / 100).toString() : '';

  return (
    <View className={className}>
      <View className="rounded-[32px] border border-border bg-surface px-5 py-5">
        <View className="mb-4 flex-row items-center justify-between">
          <Text variant="label" className="text-textMuted">Amount</Text>
          <Text variant="muted">Enter rupees</Text>
        </View>
        <View className="flex-row items-center rounded-[26px] bg-background px-4 py-5">
          <Text variant="amount" className="mr-3 text-textMuted">₹</Text>
          <TextInput
            value={displayValue}
            onChangeText={handleTextChange}
            keyboardType="number-pad"
            className="flex-1 text-[40px] text-textPrimary"
            style={{ fontFamily: 'Inter_700Bold' }}
            placeholder="0"
            placeholderTextColor="#6C7C93"
            {...props}
          />
        </View>
      </View>
      {error ? (
        <Text className="text-danger mt-2 text-xs">{error}</Text>
      ) : (
        <Text variant="muted" className="mt-3">We store the value precisely in paise after you type the rupee amount.</Text>
      )}
    </View>
  );
}
