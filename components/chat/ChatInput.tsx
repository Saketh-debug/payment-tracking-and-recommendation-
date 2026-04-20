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
    <View className="px-4 py-3 border-t border-border bg-surfaceElevated flex-row items-center">
      <TextInput
        className="flex-1 bg-surface py-3 px-4 rounded-full text-textPrimary"
        placeholder="Ask anything..."
        placeholderTextColor="#555555"
        value={text}
        onChangeText={setText}
        onSubmitEditing={handleSend}
        editable={!disabled}
      />
      <TouchableOpacity 
        onPress={handleSend} 
        disabled={disabled || !text.trim()}
        className={\`ml-3 w-12 h-12 rounded-full items-center justify-center \${
          (!disabled && text.trim()) ? 'bg-accent' : 'bg-surface'
        }\`}
      >
        <MaterialIcons name="send" size={24} color={(!disabled && text.trim()) ? '#0F0F0F' : '#555555'} />
      </TouchableOpacity>
    </View>
  );
}
