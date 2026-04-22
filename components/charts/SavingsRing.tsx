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
  const percent = goal > 0 ? Math.min(Math.max(actual / goal, 0), 1) : 0;
  const strokeDashoffset = circumference - percent * circumference;
  
  const isAhead = actual >= goal;
  const difference = Math.abs(actual - goal);
  const spendableBuffer = Math.max(0, actual - goal);

  return (
    <View className="rounded-[32px] border border-border bg-surface p-6">
      <View className="items-center">
        <Text variant="label" className="mb-2 text-textMuted">Protected Balance</Text>
        <Text variant="title" className="mb-1 text-center">
          {isAhead ? 'You still have room above your floor' : 'You are below the floor and need to tighten spending'}
        </Text>
        <Text className="mb-6 text-center text-textSecondary">
          {isAhead
            ? `${formatRupees(spendableBuffer)} is still available before you hit the protected balance.`
            : `You are ${formatRupees(difference)} below the goal floor right now.`}
        </Text>
      </View>

      <View className="items-center" style={{ width: '100%' }}>
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <Circle
              stroke="#263652"
              fill="transparent"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeWidth={strokeWidth}
            />
            <Circle
              stroke={isAhead ? "#3DDC97" : "#F6C453"}
              fill="transparent"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${size/2} ${size/2})`}
            />
          </Svg>
          
          <View className="absolute items-center justify-center">
            <Text variant="muted" className="mb-1 text-xs">Current retained</Text>
            <Text className="text-3xl font-bold">{formatRupees(actual)}</Text>
            <Text variant="muted" className="mt-1">{Math.round(percent * 100)}% of floor protected</Text>
          </View>
        </View>
      </View>

      <View className="mt-6 flex-row gap-3">
        <View className="flex-1 rounded-[22px] bg-background px-4 py-4">
          <Text variant="label" className="mb-1 text-textMuted">Target Floor</Text>
          <Text>{formatRupees(goal)}</Text>
        </View>
        <View className="flex-1 rounded-[22px] bg-background px-4 py-4">
          <Text variant="label" className="mb-1 text-textMuted">Spendable Buffer</Text>
          <Text>{formatRupees(spendableBuffer)}</Text>
        </View>
      </View>

      <View className="mt-4 rounded-[22px] border border-border bg-background px-4 py-4">
        <View className="flex-row items-center">
          <View className={`mr-3 h-2.5 w-2.5 rounded-full ${isAhead ? 'bg-accent' : 'bg-warning'}`} />
          <Text className={isAhead ? 'text-accent' : 'text-warning'}>
            {isAhead ? 'Healthy runway' : 'Needs correction'}
          </Text>
        </View>
        <Text className="mt-2 text-textSecondary">
          {isAhead
            ? 'You can keep spending, but the buffer is what matters now.'
            : 'New spends should be checked carefully until you rebuild the floor.'}
        </Text>
      </View>
    </View>
  );
}
