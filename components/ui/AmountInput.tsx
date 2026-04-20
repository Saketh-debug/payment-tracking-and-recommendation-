import React from 'react';
import { View, TextInput, TextInputProps } from 'react-native';
import { Text, cn } from './Text';
import { formatRupees } from '../../utils/currency';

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
      <View className="flex-row items-center border-b border-border py-2">
        <Text variant="amount" className="text-textMuted mr-1">₹</Text>
        <TextInput
          value={displayValue}
          onChangeText={handleTextChange}
          keyboardType="number-pad"
          className="flex-1 text-4xl font-bold text-textPrimary font-inter"
          placeholder="0"
          placeholderTextColor="#555555"
          {...props}
        />
      </View>
      {error && <Text className="text-danger mt-1 text-xs">{error}</Text>}
    </View>
  );
}
