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
import { Card } from '../../components/ui/Card';
import { formatRupees } from '../../utils/currency';
import { MaterialIcons } from '@expo/vector-icons';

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
      const errorMsg: ChatMessage = { id: generateUUID(), role: 'assistant', content: 'Sorry, I encountered an error connecting to your AI advisor. Please check the provider, model, and API key in settings.' };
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
        <View className="border-b border-border bg-background px-4 pb-4 pt-4">
          <View className="flex-row items-center justify-between">
            <View>
              <Text variant="heading" className="mb-1">Advisor</Text>
              <Text className="text-textSecondary">
                Ask about affordability, plan drift, tradeoffs, and what to cut next.
              </Text>
            </View>
            <View className="h-12 w-12 items-center justify-center rounded-[18px] bg-surface">
              <MaterialIcons name="psychology" size={22} color="#74A8FF" />
            </View>
          </View>
        </View>

        {messages.length === 0 ? (
          <View className="px-4 pt-4">
            <Card elevated className="mb-2">
              <View className="mb-4 flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <Text variant="title" className="mb-2">Plan-aware assistant</Text>
                  <Text className="text-textSecondary">
                    The advisor replies using your current balance, plan, recent transactions, and warning behavior.
                  </Text>
                </View>
                <View className="rounded-full bg-background px-3 py-1.5">
                  <Text className="text-info">{profile ? formatRupees(profile.currentBalance) : formatRupees(0)}</Text>
                </View>
              </View>
              <Text className="mb-2">Try asking for a decision, not just a report.</Text>
              <Text className="text-textSecondary">
                Examples: whether a purchase still fits, which category is drifting, or how to recover this week.
              </Text>
            </Card>
          </View>
        ) : null}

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
