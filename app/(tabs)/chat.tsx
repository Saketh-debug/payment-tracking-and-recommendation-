import React, { useState, useEffect, useRef } from 'react';
import { KeyboardAvoidingView, Platform, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../../components/ui/Text';
import { useFinanceStore } from '../../store/useFinanceStore';
import { ChatMessageList, ChatMessage } from '../../components/chat/ChatMessageList';
import { ChatInput } from '../../components/chat/ChatInput';
import { SuggestedPrompts } from '../../components/chat/SuggestedPrompts';
import { buildChatContext, askChatAdvisor } from '../../llm/chatAdvisor';
import { calculateBehavior } from '../../engine/behaviorTracker';
import { generateUUID } from '../../utils/uuid';
import * as SQLite from 'expo-sqlite';
import { getRecentChatMessages, saveChatMessage } from '../../db/queries';

export default function ChatScreen() {
  const { profile, activePlan, transactions } = useFinanceStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    async function load() {
      const db = await SQLite.openDatabaseAsync('finance.db');
      const hist = await getRecentChatMessages(db, 20);
      if (hist.length > 0) {
        setMessages(hist.map(h => ({ id: h.id, role: h.role, content: h.content })));
      }
    }
    load();
  }, []);

  const handleSend = async (text: string) => {
    if (!profile || !activePlan) return;

    const userMsg: ChatMessage = { id: generateUUID(), role: 'user', content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);

    // Save to DB
    const db = await SQLite.openDatabaseAsync('finance.db');
    await saveChatMessage(db, { ...userMsg, createdAt: new Date().toISOString() });

    setIsStreaming(true);
    setStreamingText('');

    const behavior = calculateBehavior(profile, activePlan, transactions);
    const contextStr = buildChatContext(profile, activePlan, transactions, behavior);

    try {
      let finalResponse = '';
      await askChatAdvisor(
        newMessages.map(m => ({ role: m.role, content: m.content })), 
        contextStr, 
        (chunk) => {
          finalResponse = chunk;
          setStreamingText(chunk);
        }
      );

      const assistantMsg: ChatMessage = { id: generateUUID(), role: 'assistant', content: finalResponse };
      setMessages(msgs => [...msgs, assistantMsg]);
      await saveChatMessage(db, { ...assistantMsg, createdAt: new Date().toISOString() });

    } catch (e: any) {
      const errorMsg: ChatMessage = { id: generateUUID(), role: 'assistant', content: 'Sorry, I encounted an error connecting to your AI advisor. Please check your API key in settings.' };
      setMessages(msgs => [...msgs, errorMsg]);
    } finally {
      setIsStreaming(false);
      setStreamingText('');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View className="p-4 border-b border-border bg-background z-10 flex-row justify-center">
          <Text variant="heading">Advisor</Text>
        </View>

        <ChatMessageList 
          messages={messages} 
          isStreaming={isStreaming} 
          streamingText={streamingText} 
          scrollViewRef={scrollViewRef} 
        />
        
        {messages.length === 0 && <SuggestedPrompts onSelect={handleSend} />}
        
        <ChatInput onSend={handleSend} disabled={isStreaming} />

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
