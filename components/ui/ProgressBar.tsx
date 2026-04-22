import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { Text, cn } from './Text';

interface ProgressBarProps {
  progress: number; // 0 to 1
  color?: string;
  label?: string;
  className?: string;
}

export function ProgressBar({ progress, color = '#4ADE80', label, className }: ProgressBarProps) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withSpring(Math.max(0, Math.min(progress, 1)) * 100, {
      damping: 20,
      stiffness: 90,
    });
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: `${width.value}%`,
      backgroundColor: color,
    };
  });

  return (
    <View className={cn("w-full mb-2", className)}>
      {label && (
        <View className="flex-row justify-between mb-1">
          <Text variant="label" className="normal-case tracking-normal">{label}</Text>
          <Text variant="muted">{Math.round(progress * 100)}%</Text>
        </View>
      )}
      <View className="h-2.5 w-full bg-background rounded-full overflow-hidden">
        <Animated.View className="h-full" style={animatedStyle} />
      </View>
    </View>
  );
}
