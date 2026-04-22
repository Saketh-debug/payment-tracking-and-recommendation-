import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { Text } from '../ui/Text';

const PROMPTS = [
  "How am I doing this month?",
  "Where am I overspending?",
  "Can I afford to spend ₹2,000 on shopping this week?",
  "What should I cut to hit my goal?"
];

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
}

export function SuggestedPrompts({ onSelect }: SuggestedPromptsProps) {
  return (
    <View className="border-t border-border bg-background px-4 py-3">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2" style={{ paddingRight: 32 }}>
          {PROMPTS.map((p, idx) => (
            <TouchableOpacity 
              key={idx} 
              onPress={() => onSelect(p)}
              className="rounded-full border border-border bg-surface px-4 py-3"
            >
              <Text className="text-[14px] text-textSecondary">{p}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
