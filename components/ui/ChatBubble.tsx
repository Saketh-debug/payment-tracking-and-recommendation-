import React from 'react';
import { View } from 'react-native';
import { Text, cn } from './Text';

interface ChatBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
}

export function ChatBubble({ role, content, streaming }: ChatBubbleProps) {
  const isUser = role === 'user';

  return (
    <View className={cn("mb-4 w-full", isUser ? "items-end" : "items-start")}>
      <View 
        className={cn(
          "max-w-[80%] rounded-2xl p-4",
          isUser ? "bg-accent rounded-tr-sm" : "bg-surfaceElevated rounded-tl-sm border border-border"
        )}
      >
        <Text 
          className={cn(
            "text-base",
            isUser ? "text-background" : "text-textPrimary"
          )}
        >
          {content}
          {streaming && <Text className="opacity-50"> ▋</Text>}
        </Text>
      </View>
    </View>
  );
}
