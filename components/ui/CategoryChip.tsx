import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Text, cn } from './Text';
import { Category } from '../../constants/priorities';
import { CATEGORIES } from '../../constants/categories';

interface CategoryChipProps {
  category: Category;
  isSelected?: boolean;
  onPress?: () => void;
  className?: string;
}

export function CategoryChip({ category, isSelected = false, onPress, className }: CategoryChipProps) {
  const info = CATEGORIES[category];

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      className={cn(
        "flex-col items-center justify-center p-3 rounded-xl border border-border w-[30%]",
        isSelected ? "bg-surfaceElevated border-accent" : "bg-surface",
        className
      )}
    >
      <View className="mb-2">
        <MaterialIcons 
          name={info.icon} 
          size={24} 
          color={isSelected ? '#4ADE80' : '#F5F5F5'} 
        />
      </View>
      <Text variant="label" className={cn(isSelected ? "text-accent" : "text-textPrimary")}>
        {info.name}
      </Text>
      <View 
        className="w-2 h-2 rounded-full absolute top-2 right-2" 
        style={{ backgroundColor: info.color }} 
      />
    </TouchableOpacity>
  );
}
