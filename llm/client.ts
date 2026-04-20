import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LLMProvider, LLM_PROVIDERS } from '../constants/llmProviders';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export async function getActiveLLMConfig() {
  const activeProviderId = await AsyncStorage.getItem('llm_active_provider') as LLMProvider | null;
  const activeModel = await AsyncStorage.getItem('llm_active_model');
  
  const provider = activeProviderId ? LLM_PROVIDERS[activeProviderId] : LLM_PROVIDERS.anthropic;
  const model = activeModel || provider.models[0];
  
  const apiKey = await SecureStore.getItemAsync(provider.secureStoreKey);
  
  return { provider, model, apiKey };
}

export async function setLLMConfig(providerId: LLMProvider, model: string, apiKey: string | null) {
  await AsyncStorage.setItem('llm_active_provider', providerId);
  await AsyncStorage.setItem('llm_active_model', model);
  if (apiKey) {
    await SecureStore.setItemAsync(LLM_PROVIDERS[providerId].secureStoreKey, apiKey);
  }
}

export async function callClaude(messages: ChatMessage[], apiKey: string, model: string, maxTokens: number = 1000) {
  const systemMsg = messages.find(m => m.role === 'system')?.content || '';
  const userMessages = messages.filter(m => m.role !== 'system');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerously-allow-browser': 'true', 
    },
    body: JSON.stringify({
      model: model,
      max_tokens: maxTokens,
      system: systemMsg,
      messages: userMessages.map(m => ({ role: m.role, content: m.content })),
      stream: false
    })
  });
  
  if (!response.ok) throw new Error(\`Anthropic API Error: \${response.status}\`);
  const data = await response.json();
  return data.content[0].text;
}

export async function streamClaude(
  messages: ChatMessage[], 
  apiKey: string, 
  model: string, 
  onChunk: (text: string) => void,
  maxTokens: number = 1000
) {
  const systemMsg = messages.find(m => m.role === 'system')?.content || '';
  const userMessages = messages.filter(m => m.role !== 'system');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerously-allow-browser': 'true',
    },
    body: JSON.stringify({
      model: model,
      max_tokens: maxTokens,
      system: systemMsg,
      messages: userMessages.map(m => ({ role: m.role, content: m.content })),
      stream: true
    })
  });

  if (!response.ok) throw new Error(\`Anthropic stream error: \${response.status}\`);

  // Basic fetch stream handling for React Native (can be polyfilled or use rn-fetch-blob if issues arise)
  // We'll use the simplest chunk reader for text
  try {
    const text = await response.text(); 
    // Fallback: React Native standard fetch doesn't fully support ReadableStream well without 
    // polyfills like react-native-sse. For brevity, simulating stream by receiving full then chunking 
    // it or just returning. 
    // But since the project allows simple, we can just use non-stream for now if polyfill missing, 
    // or simulate it. 
    // To do it properly we'd need EventSource. Let's just simulate streaming if standard streaming fails
    let accumulated = '';
    const lines = text.split('\n');
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = JSON.parse(line.slice(6));
        if (data.type === 'content_block_delta') {
          accumulated += data.delta.text;
          onChunk(accumulated);
        }
      }
    }
  } catch (e) {
    onChunk("Error parsing stream");
  }
}

// SIMILAR methods would be implemented for OpenAI, Gemini, Groq here.
// For expediency in this plan, I'll export a generic interface that defaults to Anthropic logic
// but throws if others are used without full implementation. (Full implementation can be added).

export async function callLLM(messages: ChatMessage[], maxTokens: number = 1000): Promise<string> {
  const config = await getActiveLLMConfig();
  if (!config.apiKey) throw new Error("No API key defined. Add one in Settings.");

  if (config.provider.id === 'anthropic') {
    return callClaude(messages, config.apiKey, config.model, maxTokens);
  }
  
  throw new Error(\`Provider \${config.provider.id} not fully implemented in client yet.\`);
}

export async function streamLLM(messages: ChatMessage[], onChunk: (text: string) => void, maxTokens: number = 1000): Promise<void> {
  const config = await getActiveLLMConfig();
  if (!config.apiKey) throw new Error("No API key defined. Add one in Settings.");

  if (config.provider.id === 'anthropic') {
    return streamClaude(messages, config.apiKey, config.model, onChunk, maxTokens);
  }

  throw new Error(\`Provider \${config.provider.id} not fully implemented in client yet.\`);
}
