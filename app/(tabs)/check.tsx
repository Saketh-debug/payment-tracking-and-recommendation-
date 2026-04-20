import React, { useState, useRef } from 'react';
import { View, KeyboardAvoidingView, Platform, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { AmountInput } from '../../components/ui/AmountInput';
import { CategoryChip } from '../../components/ui/CategoryChip';
import { Button } from '../../components/ui/Button';
import { Text } from '../../components/ui/Text';
import { Category, CATEGORIES } from '../../constants/categories';
import { useFinanceStore } from '../../store/useFinanceStore';
import GorhomBottomSheet from '@gorhom/bottom-sheet';
import { InterventionBottomSheet } from '../../components/check/InterventionBottomSheet';
import { InterventionResult } from '../../types';
import * as Haptics from 'expo-haptics';

export default function CheckScreen() {
  const [amount, setAmount] = useState(0);
  const [category, setCategory] = useState<Category | null>(null);
  const [customText, setCustomText] = useState('');
  const [note, setNote] = useState('');
  
  const [result, setResult] = useState<InterventionResult | null>(null);
  const [success, setSuccess] = useState(false);
  const sheetRef = useRef<GorhomBottomSheet>(null);
  const { checkIntervention, logTransaction } = useFinanceStore();

  const handleCheck = async () => {
    if (amount <= 0 || !category) return;
    
    try {
      const res = await checkIntervention(amount, category, customText);
      setResult(res);
      
      if (res.severity === 'NONE') {
        setSuccess(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        sheetRef.current?.expand();
        if (res.severity === 'HARD') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        }
      }
    } catch (e) {
      console.error(e);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleLog = async () => {
    if (amount <= 0 || !category) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logTransaction(amount, category, customText, note, result?.severity !== 'NONE');
    reset();
  };

  const reset = () => {
    setAmount(0);
    setCategory(null);
    setCustomText('');
    setNote('');
    setResult(null);
    setSuccess(false);
    sheetRef.current?.close();
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1 p-4">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          <Text variant="heading" className="mb-8">Check a Spend</Text>
          
          <AmountInput
            value={amount}
            onChangeValue={setAmount}
            className="mb-8"
          />

          <View className="flex-row flex-wrap gap-2 justify-between mb-8">
            {(Object.keys(CATEGORIES) as Category[]).map(cat => (
              <CategoryChip
                key={cat}
                category={cat}
                isSelected={category === cat}
                onPress={() => setCategory(cat)}
              />
            ))}
          </View>

          {category === 'Other' && (
             <TextInput
               className="bg-surfaceElevated p-4 rounded-xl text-textPrimary mb-8"
               placeholder="What is this for?"
               placeholderTextColor="#555555"
               value={customText}
               onChangeText={setCustomText}
             />
          )}

          <TextInput
            className="bg-surface p-4 rounded-xl text-textPrimary mb-8 border border-border"
            placeholder="Add note (optional)"
            placeholderTextColor="#555555"
            value={note}
            onChangeText={setNote}
          />
          
          <View className="flex-1" />

          {success ? (
            <View className="bg-surfaceElevated p-4 rounded-xl border border-accent items-center">
              <Text className="text-accent font-bold mb-4">This fits your plan perfectly!</Text>
              <Button className="w-full" onPress={handleLog}>
                Log it
              </Button>
            </View>
          ) : (
            <Button
              className="w-full"
              disabled={amount <= 0 || !category}
              onPress={handleCheck}
            >
              Check this spend
            </Button>
          )}

        </ScrollView>
      </KeyboardAvoidingView>

      <BottomSheet ref={sheetRef} snapPoints={['40%']}>
        <InterventionBottomSheet 
          sheetRef={sheetRef} 
          result={result} 
          onLog={handleLog} 
          onCancel={reset} 
        />
      </BottomSheet>
    </SafeAreaView>
  );
}
