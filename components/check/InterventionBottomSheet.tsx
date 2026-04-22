import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Text } from '../../components/ui/Text';
import { InterventionResult } from '../../types';
import { LLMAdviceText } from '../ui/LLMAdviceText';
import { askInterventionAdvice } from '../../llm/interventionAdvisor';
import { Button } from '../ui/Button';
import { formatRupees } from '../../utils/currency';

interface InterventionBottomSheetProps {
  result: InterventionResult | null;
  onLog: () => void;
  onCancel: () => void;
}

export function InterventionBottomSheet({ result, onLog, onCancel }: InterventionBottomSheetProps) {
  const [adviceText, setAdviceText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    let active = true;
    if (result && result.severity !== 'NONE' && result.llmPromptContext) {
      setAdviceText('');
      setIsStreaming(true);
      askInterventionAdvice(result.llmPromptContext, (chunk) => {
        if (active) setAdviceText(chunk);
      }).finally(() => {
        if (active) setIsStreaming(false);
      });
    } else if (result && active) {
      setAdviceText('This purchase presses against the current plan. Consider postponing it or trimming a lower-priority spend first.');
    }
    return () => { active = false; };
  }, [result]);

  if (!result) return null;

  return (
    <View className="flex-1 justify-between">
      <View>
        <View 
          className={`h-1 w-full rounded-full mb-4 ${
            result.severity === 'HARD' ? 'bg-danger' : 
            result.severity === 'SOFT' ? 'bg-warning' : 'bg-accent'
          }`} 
        />
        <Text variant="heading" className="mb-3">
          {result.severity === 'HARD' ? 'Hold Up' : 'Heads Up'}
        </Text>
        <Text className="mb-5 text-textSecondary">
          This purchase changes the plan enough that it deserves a second look before you commit.
        </Text>
        <View className="mb-4 flex-row gap-3">
          <View className="flex-1 rounded-2xl bg-background p-3">
            <Text variant="label" className="normal-case tracking-normal text-textMuted mb-1">Weekly remaining</Text>
            <Text>{formatRupees(result.weeklyBudgetRemainingAfter)}</Text>
          </View>
          <View className="flex-1 rounded-2xl bg-background p-3">
            <Text variant="label" className="normal-case tracking-normal text-textMuted mb-1">Monthly remaining</Text>
            <Text>{formatRupees(result.monthlyBudgetRemainingAfter)}</Text>
          </View>
        </View>
        
        <LLMAdviceText 
          text={adviceText} 
          isStreaming={isStreaming} 
        />

        <View className="flex-row gap-4 mb-4">
          <Button variant="secondary" className="flex-1" onPress={onLog}>
            Log anyway
          </Button>
          <Button className="flex-[1.4]" onPress={onCancel}>
            Cancel spend
          </Button>
        </View>
      </View>
    </View>
  );
}
