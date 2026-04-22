import React from 'react';
import { View, ViewProps } from 'react-native';
import { cn } from './Text';

interface CardProps extends ViewProps {
  elevated?: boolean;
}

export function Card({ className, elevated = false, children, ...props }: CardProps) {
  return (
    <View 
      className={cn(
        "rounded-[28px] border border-border p-5",
        elevated ? "bg-surfaceElevated" : "bg-surface",
        className
      )}
      style={{
        shadowColor: '#020817',
        shadowOpacity: elevated ? 0.28 : 0.18,
        shadowRadius: elevated ? 24 : 16,
        shadowOffset: { width: 0, height: elevated ? 12 : 8 },
        elevation: elevated ? 10 : 6,
      }}
      {...props}
    >
      {children}
    </View>
  );
}
