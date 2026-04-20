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
        "rounded-xl p-4 border border-border",
        elevated ? "bg-surfaceElevated" : "bg-surface",
        className
      )}
      {...props}
    >
      {children}
    </View>
  );
}
