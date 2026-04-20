import React from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { formatRupees } from '../../utils/currency';
import { Category, CATEGORIES } from '../../constants/categories';

interface WeeklyBudgetStripProps {
  limits: Record<Category, number>;
  spent: Record<Category, number>;
}

export function WeeklyBudgetStrip({ limits, spent }: WeeklyBudgetStripProps) {
  const categories = Object.keys(limits) as Category[];

  return (
    <View className="mb-8">
      <Text variant="heading" className="mb-4">Weekly Budget</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4 px-4 overflow-visible">
        <View className="flex-row gap-4" style={{ paddingRight: 32 }}>
          {categories.map(cat => {
            const limit = limits[cat];
            const used = spent[cat] || 0;
            const remaining = Math.max(0, limit - used);
            const progress = limit > 0 ? used / limit : 0;
            const categoryInfo = CATEGORIES[cat];

            return (
              <Card key={cat} className="w-36">
                <View className="flex-row items-center border-b flex-1 h-32 border-border mb-2 p-1 pt-0 justify-between">
                  {/* Category text */}
                  <View className="flex-row items-center mb-0 justify-between" style={{marginTop: -90}}>
                    <View className="flex-row items-center">
                       <View className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: categoryInfo.color }} />
                       <Text variant="label" numberOfLines={1}>{cat}</Text>
                    </View>
                  </View>
                </View>

                <Text className="text-xl font-bold mt-1 mb-2">{formatRupees(remaining)}</Text>
                <Text variant="muted" className="text-xs mb-3">left this week</Text>
                
                <ProgressBar progress={progress} color={progress > 0.9 ? '#F87171' : progress > 0.7 ? '#FACC15' : categoryInfo.color} />
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
