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
        "mb-3 w-[48.5%] rounded-[24px] border p-4",
        isSelected ? "bg-surfaceElevated border-accent" : "bg-surface border-border",
        className
      )}
    >
      <View className="mb-4 flex-row items-start justify-between">
        <View
          className="h-12 w-12 items-center justify-center rounded-[18px]"
          style={{ backgroundColor: isSelected ? `${info.color}22` : '#122036' }}
        >
          <MaterialIcons 
            name={info.icon} 
            size={22} 
            color={isSelected ? info.color : '#F3F7FB'} 
          />
        </View>
        <View 
          className={cn(
            "h-6 w-6 items-center justify-center rounded-full border",
            isSelected ? "border-accent bg-accent/15" : "border-border bg-background"
          )}
        >
          {isSelected ? <MaterialIcons name="check" size={14} color="#3DDC97" /> : null}
        </View>
      </View>
      <Text className={cn("mb-1 text-[16px] font-semibold", isSelected ? "text-accent" : "text-textPrimary")}>
        {info.name}
      </Text>
      <Text variant="muted" className="text-xs">
        Track this spend against its budget lane.
      </Text>
    </TouchableOpacity>
  );
}
