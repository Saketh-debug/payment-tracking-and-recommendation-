import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [text, setText] = useState('');

  const handleSend = () => {
    if (text.trim() && !disabled) {
      onSend(text.trim());
      setText('');
    }
  };

  return (
    <View className="border-t border-border bg-surface px-4 py-3">
      <View className="flex-row items-center rounded-[28px] border border-border bg-background px-3 py-2">
      <TextInput
        className="flex-1 px-3 py-3 text-textPrimary"
        placeholder="Ask about affordability, drift, or tradeoffs..."
        placeholderTextColor="#6C7C93"
        value={text}
        onChangeText={setText}
        onSubmitEditing={handleSend}
        editable={!disabled}
      />
      <TouchableOpacity 
        onPress={handleSend} 
        disabled={disabled || !text.trim()}
        className={`ml-2 h-12 w-12 rounded-full items-center justify-center border ${
          (!disabled && text.trim()) ? 'bg-accent' : 'bg-surface'
        }`}
        style={{ borderColor: (!disabled && text.trim()) ? '#3DDC97' : '#263652' }}
      >
        <MaterialIcons name="send" size={24} color={(!disabled && text.trim()) ? '#07111F' : '#6C7C93'} />
      </TouchableOpacity>
      </View>
    </View>
  );
}
