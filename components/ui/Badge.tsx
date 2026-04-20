import React from 'react';
import { View } from 'react-native';
import { Text, cn } from './Text';
import { Priority } from '../../constants/priorities';

interface BadgeProps {
  priority: Priority;
  className?: string;
}

export function Badge({ priority, className }: BadgeProps) {
  const configs = {
    HIGH: { bg: 'bg-danger/20', text: 'text-danger', label: 'High Priority' },
    MEDIUM: { bg: 'bg-warning/20', text: 'text-warning', label: 'Medium Priority' },
    LOW: { bg: 'bg-info/20', text: 'text-info', label: 'Low Priority' },
  };

  const config = configs[priority];

  return (
    <View className={cn("px-2 py-1 rounded-sm flex-row items-center", config.bg, className)}>
      <Text className={cn("text-[10px] font-bold uppercase", config.text)}>
        {config.label}
      </Text>
    </View>
  );
}
