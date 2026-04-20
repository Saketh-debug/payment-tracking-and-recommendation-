import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TextProps extends RNTextProps {
  variant?: 'heading' | 'body' | 'label' | 'muted' | 'amount';
  children: React.ReactNode;
}

export function Text({ variant = 'body', className, children, ...props }: TextProps) {
  const baseClasses = "text-textPrimary font-inter";
  
  const variants = {
    heading: "text-2xl font-bold",
    body: "text-base font-normal",
    label: "text-sm font-medium",
    muted: "text-sm font-normal text-textMuted",
    amount: "text-4xl font-bold",
  };

  return (
    <RNText className={cn(baseClasses, variants[variant], className)} {...props}>
      {children}
    </RNText>
  );
}
