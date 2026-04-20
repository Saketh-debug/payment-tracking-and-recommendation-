import React, { useEffect, useState } from 'react';
import { Text } from './Text';

interface LLMAdviceTextProps {
  text: string;
  isStreaming: boolean;
  onComplete?: () => void;
}

export function LLMAdviceText({ text, isStreaming, onComplete }: LLMAdviceTextProps) {
  const [displayedText, setDisplayedText] = useState('');

  // When text updates, we just set it since streaming happens externally
  // The 'text' prop receives chunks appended
  useEffect(() => {
    setDisplayedText(text);
  }, [text]);

  useEffect(() => {
    if (!isStreaming && text.length > 0 && onComplete) {
      onComplete();
    }
  }, [isStreaming, text, onComplete]);

  return (
    <Text className="text-textPrimary leading-6 mb-6">
      {displayedText}
      {isStreaming && <Text className="animate-pulse opacity-50"> ▋</Text>}
    </Text>
  );
}
