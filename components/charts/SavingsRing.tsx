import React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Text } from '../ui/Text';
import { formatRupees } from '../../utils/currency';

interface SavingsRingProps {
  actual: number;
  goal: number;
  size?: number;
}

export function SavingsRing({ actual, goal, size = 200 }: SavingsRingProps) {
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percent = Math.min(Math.max(actual / goal, 0), 1);
  const strokeDashoffset = circumference - percent * circumference;
  
  const isAhead = percent >= 0; // simplistic for ring

  return (
    <View className="items-center justify-center p-4 bg-surface rounded-[24px] border border-border">
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} viewBox={\`0 0 \${size} \${size}\`}>
          {/* Background circle */}
          <Circle
            stroke="#2A2A2A"
            fill="transparent"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <Circle
            stroke={isAhead ? "#4ADE80" : "#F87171"}
            fill="transparent"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform={\`rotate(-90 \${size/2} \${size/2})\`}
          />
        </Svg>
        
        <View className="absolute items-center justify-center">
          <Text variant="muted" className="mb-1">Saved</Text>
          <Text className="text-3xl font-bold">{formatRupees(actual)}</Text>
          <Text variant="muted" className="mt-1">of {formatRupees(goal)}</Text>
        </View>
      </View>
      
      {/* Status text */}
      <View className="mt-6 flex-row items-center">
        <View className={\`w-2 h-2 rounded-full mr-2 \${isAhead ? 'bg-accent' : 'bg-danger'}\`} />
        <Text className={isAhead ? 'text-accent' : 'text-danger'}>
          {isAhead ? 'On track for your goal' : 'Falling behind goal'}
        </Text>
      </View>
    </View>
  );
}
