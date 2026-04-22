import React from 'react';
import { Text as RNText, TextProps as RNTextProps, TextStyle } from 'react-native';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TextProps extends RNTextProps {
  variant?: 'heading' | 'body' | 'label' | 'muted' | 'amount' | 'title';
  children: React.ReactNode;
}

export function Text({ variant = 'body', className, children, style, ...props }: TextProps) {
  const baseClasses = "text-textPrimary";
  
  const variants = {
    heading: "text-[30px] leading-9",
    body: "text-[15px] leading-6",
    label: "text-[11px] uppercase tracking-[1.6px]",
    muted: "text-[13px] leading-5 text-textMuted",
    amount: "text-[42px] leading-[46px]",
    title: "text-[20px] leading-7",
  };

  const fontStyles: Record<NonNullable<TextProps['variant']>, TextStyle> = {
    heading: { fontFamily: 'Inter_700Bold' },
    body: { fontFamily: 'Inter_400Regular' },
    label: { fontFamily: 'Inter_500Medium' },
    muted: { fontFamily: 'Inter_400Regular' },
    amount: { fontFamily: 'Inter_700Bold' },
    title: { fontFamily: 'Inter_700Bold' },
  };

  return (
    <RNText
      className={cn(baseClasses, variants[variant], className)}
      style={[fontStyles[variant], style]}
      {...props}
    >
      {children}
    </RNText>
  );
}
