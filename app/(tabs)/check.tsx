import React, { useState, useRef } from 'react';
import { View, KeyboardAvoidingView, Platform, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { AmountInput } from '../../components/ui/AmountInput';
import { CategoryChip } from '../../components/ui/CategoryChip';
import { Button } from '../../components/ui/Button';
import { Text } from '../../components/ui/Text';
import { CATEGORIES } from '../../constants/categories';
import { Category } from '../../constants/priorities';
import { useFinanceStore } from '../../store/useFinanceStore';
import GorhomBottomSheet from '@gorhom/bottom-sheet';
import { InterventionBottomSheet } from '../../components/check/InterventionBottomSheet';
import { InterventionResult } from '../../types';
import * as Haptics from 'expo-haptics';
import { Card } from '../../components/ui/Card';
import { CATEGORY_PRIORITIES } from '../../constants/priorities';
import { Badge } from '../../components/ui/Badge';
import { formatRupees } from '../../utils/currency';
import { getTotalWeeklyBudget } from '../../engine/planMath';
import { MaterialIcons } from '@expo/vector-icons';

export default function CheckScreen() {
  const [amount, setAmount] = useState(0);
  const [category, setCategory] = useState<Category | null>(null);
  const [customText, setCustomText] = useState('');
  const [note, setNote] = useState('');
  
  const [result, setResult] = useState<InterventionResult | null>(null);
  const [success, setSuccess] = useState(false);
  const sheetRef = useRef<GorhomBottomSheet>(null);
  const { checkIntervention, logTransaction, profile, activePlan } = useFinanceStore();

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

  const weeklyPlanTotal = activePlan ? getTotalWeeklyBudget(activePlan) : 0;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
          <View className="mb-6">
            <Text variant="heading" className="mb-3">Check Before You Spend</Text>
            <Text className="text-textSecondary">
              Use this before you pay. The app compares the amount against your weekly lane, the goal floor, and recent behavior.
            </Text>
          </View>

          <Card elevated className="mb-6">
            <View className="mb-4 flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className="mr-3 h-11 w-11 items-center justify-center rounded-[18px] bg-background">
                  <MaterialIcons name="account-balance-wallet" size={20} color="#3DDC97" />
                </View>
                <View>
                  <Text>Live budget context</Text>
                  <Text variant="muted">The numbers below update as you log spends.</Text>
                </View>
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1 rounded-[22px] bg-background px-4 py-4">
                <Text variant="label" className="mb-1 text-textMuted">Current Balance</Text>
                <Text>{profile ? formatRupees(profile.currentBalance) : formatRupees(0)}</Text>
              </View>
              <View className="flex-1 rounded-[22px] bg-background px-4 py-4">
                <Text variant="label" className="mb-1 text-textMuted">Weekly Plan</Text>
                <Text>{formatRupees(weeklyPlanTotal)}</Text>
              </View>
            </View>
          </Card>

          <AmountInput
            value={amount}
            onChangeValue={setAmount}
            className="mb-6"
          />

          <View className="mb-3 flex-row items-center justify-between">
            <Text variant="title">Pick a category</Text>
            <Text variant="muted">Choose the lane this spend belongs to.</Text>
          </View>

          <View className="mb-3 flex-row flex-wrap justify-between">
            {(Object.keys(CATEGORIES) as Category[]).map(cat => (
              <CategoryChip
                key={cat}
                category={cat}
                isSelected={category === cat}
                onPress={() => setCategory(cat)}
              />
            ))}
          </View>

          {category ? (
            <Card className="mb-6">
              <View className="mb-3 flex-row items-center justify-between">
                <View>
                  <Text variant="label" className="mb-1 text-textMuted">Selected Category</Text>
                  <Text className="text-[18px] font-semibold">{category}</Text>
                </View>
                <Badge priority={CATEGORY_PRIORITIES[category]} />
              </View>
              <Text className="text-textSecondary">
                {CATEGORY_PRIORITIES[category]} priority spends use a different threshold in the warning system.
              </Text>
            </Card>
          ) : null}

          <Card className="mb-8">
            <Text variant="label" className="mb-3 text-textMuted">Spend Details</Text>
            {category === 'Other' && (
              <TextInput
                className="mb-4 rounded-[22px] border border-border bg-background p-4 text-textPrimary"
                placeholder="What is this for?"
                placeholderTextColor="#6C7C93"
                value={customText}
                onChangeText={setCustomText}
              />
            )}

            <TextInput
              className="rounded-[22px] border border-border bg-background p-4 text-textPrimary"
              placeholder="Add note (optional)"
              placeholderTextColor="#6C7C93"
              value={note}
              onChangeText={setNote}
              multiline
            />
          </Card>

          {success ? (
            <Card elevated className="border-accent">
              <Text className="mb-2 text-accent">This spend fits the plan.</Text>
              <Text className="mb-5 text-textSecondary">
                You’re clear to log it now. The remaining runway and projections will refresh immediately.
              </Text>
              <View className="flex-row gap-3">
                <Button variant="secondary" className="flex-1" onPress={reset}>
                  Change details
                </Button>
                <Button className="flex-1" onPress={handleLog}>
                  Log it
                </Button>
              </View>
            </Card>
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
          result={result} 
          onLog={handleLog} 
          onCancel={reset} 
        />
      </BottomSheet>
    </SafeAreaView>
  );
}
