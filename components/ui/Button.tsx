import React from 'react';
import { TouchableOpacity, TouchableOpacityProps, ActivityIndicator } from 'react-native';
import { Text, cn } from './Text';

interface ButtonProps extends TouchableOpacityProps {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  children: React.ReactNode;
}

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  className, 
  isLoading, 
  children, 
  disabled,
  ...props 
}: ButtonProps) {
  const baseClasses = "rounded-lg items-center justify-center flex-row gap-2";
  
  const variants = {
    primary: "bg-accent",
    secondary: "bg-transparent border border-border",
    ghost: "bg-transparent",
  };

  const sizes = {
    sm: "px-3 py-2",
    md: "px-4 py-3",
    lg: "px-6 py-4",
  };

  const textColors = {
    primary: "text-background",
    secondary: "text-textPrimary",
    ghost: "text-accent",
  };

  return (
    <TouchableOpacity 
      activeOpacity={0.8}
      className={cn(
        baseClasses, 
        variants[variant], 
        sizes[size], 
        (disabled || isLoading) && "opacity-50",
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator color={variant === 'primary' ? '#0F0F0F' : '#4ADE80'} />
      ) : null}
      <Text className={cn("font-medium", textColors[variant])}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}
