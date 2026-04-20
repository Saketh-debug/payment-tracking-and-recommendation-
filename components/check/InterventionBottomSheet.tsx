import React, { useState, useRef, useEffect } from 'react';
import { View, KeyboardAvoidingView, Platform } from 'react-native';
import { Text } from '../../components/ui/Text';
import GorhomBottomSheet from '@gorhom/bottom-sheet';
import { InterventionResult } from '../../types';
import { LLMAdviceText } from './LLMAdviceText';
import { askInterventionAdvice } from '../../llm/interventionAdvisor';

interface InterventionBottomSheetProps {
  sheetRef: React.RefObject<GorhomBottomSheet>;
  result: InterventionResult | null;
  onLog: () => void;
  onCancel: () => void;
}

export function InterventionBottomSheet({ sheetRef, result, onLog, onCancel }: InterventionBottomSheetProps) {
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
    }
    return () => { active = false; };
  }, [result]);

  if (!result) return null;

  return (
    <View className="flex-1 justify-between">
      <View>
        <View 
          className={\`h-1 w-full rounded-full mb-4 \${
            result.severity === 'HARD' ? 'bg-danger' : 
            result.severity === 'SOFT' ? 'bg-warning' : 'bg-accent'
          }\`} 
        />
        <Text variant="heading" className="mb-4">
          {result.severity === 'HARD' ? 'Hold Up' : 'Heads Up'}
        </Text>
        
        <LLMAdviceText 
          text={adviceText} 
          isStreaming={isStreaming} 
        />

        <View className="flex-row gap-4 mb-4">
        <View className="flex-1 justify-center rounded-lg border border-border items-center p-3">
           <Text className="text-textSecondary" onPress={onLog}>Log it anyway</Text>
        </View>
        <View className="flex-[2] justify-center rounded-lg bg-accent items-center p-3">
           <Text className="text-background font-bold" onPress={onCancel}>Cancel spend</Text>
        </View>
      </View>
    </View>
  );
}
