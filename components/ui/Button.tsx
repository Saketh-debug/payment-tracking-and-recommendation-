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
  const baseClasses = "rounded-[20px] items-center justify-center flex-row gap-2";
  
  const variants = {
    primary: "bg-accent border border-accent",
    secondary: "bg-surfaceElevated border border-border",
    ghost: "bg-transparent border border-border/60",
  };

  const sizes = {
    sm: "px-3.5 py-3",
    md: "px-4 py-4",
    lg: "px-6 py-4.5",
  };

  const textColors = {
    primary: "text-background",
    secondary: "text-textPrimary",
    ghost: "text-textSecondary",
  };

  const renderedChildren =
    typeof children === 'string' || typeof children === 'number' ? (
      <Text className={cn("text-[15px] font-medium", textColors[variant])}>{children}</Text>
    ) : (
      children
    );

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
        <ActivityIndicator color={variant === 'primary' ? '#07111F' : '#3DDC97'} />
      ) : null}
      {renderedChildren}
    </TouchableOpacity>
  );
}
