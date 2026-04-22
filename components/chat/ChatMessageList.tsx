import React from 'react';
import { View, ScrollView } from 'react-native';
import { ChatBubble as BubbleUI } from '../ui/ChatBubble';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ChatMessageListProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  streamingText: string;
  scrollViewRef: React.RefObject<ScrollView | null>;
}

export function ChatMessageList({ messages, isStreaming, streamingText, scrollViewRef }: ChatMessageListProps) {
  return (
    <ScrollView 
      ref={scrollViewRef}
      className="flex-1 px-4 pt-4"
      showsVerticalScrollIndicator={false}
      onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
    >
      {messages.map((msg, idx) => (
        <BubbleUI key={msg.id || idx} role={msg.role} content={msg.content} />
      ))}
      {isStreaming && (
        <BubbleUI role="assistant" content={streamingText} streaming />
      )}
      <View className="h-10" />
    </ScrollView>
  );
}
