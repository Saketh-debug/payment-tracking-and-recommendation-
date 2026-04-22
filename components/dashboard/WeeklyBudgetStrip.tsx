import React from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { formatRupees } from '../../utils/currency';
import { CATEGORIES } from '../../constants/categories';
import { Category } from '../../constants/priorities';

interface WeeklyBudgetStripProps {
  limits: Record<Category, number>;
  spent: Record<Category, number>;
}

export function WeeklyBudgetStrip({ limits, spent }: WeeklyBudgetStripProps) {
  const categories = Object.keys(limits) as Category[];

  return (
    <View className="mb-8">
      <View className="mb-4 flex-row items-center justify-between">
        <Text variant="title">Weekly Budget</Text>
        <Text variant="muted">Tap categories from Check to stay inside these lanes.</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4 px-4 overflow-visible">
        <View className="flex-row gap-4" style={{ paddingRight: 32 }}>
          {categories.map(cat => {
            const limit = limits[cat];
            const used = spent[cat] || 0;
            const remaining = Math.max(0, limit - used);
            const progress = limit > 0 ? used / limit : 0;
            const categoryInfo = CATEGORIES[cat];

            return (
              <Card key={cat} className="w-52">
                <View className="mb-5 flex-row items-center justify-between">
                  <View>
                    <View className="mb-3 h-11 w-11 items-center justify-center rounded-[18px]" style={{ backgroundColor: `${categoryInfo.color}22` }}>
                      <View className="h-3 w-3 rounded-full" style={{ backgroundColor: categoryInfo.color }} />
                    </View>
                    <Text className="text-[17px] font-semibold">{cat}</Text>
                  </View>
                  <View className="rounded-full bg-background px-3 py-1">
                    <Text variant="muted" className="text-[11px]">{Math.round(progress * 100)}% used</Text>
                  </View>
                </View>

                <Text className="mb-1 text-[26px] font-bold">{formatRupees(remaining)}</Text>
                <Text variant="muted" className="mb-4 text-xs">Remaining from {formatRupees(limit)}</Text>
                <View className="mb-4 rounded-[20px] bg-background px-4 py-3">
                  <View className="mb-1 flex-row justify-between">
                    <Text variant="muted">Spent</Text>
                    <Text>{formatRupees(used)}</Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text variant="muted">Limit</Text>
                    <Text>{formatRupees(limit)}</Text>
                  </View>
                </View>
                
                <ProgressBar progress={progress} color={progress > 0.9 ? '#FF7B7B' : progress > 0.7 ? '#F6C453' : categoryInfo.color} />
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
