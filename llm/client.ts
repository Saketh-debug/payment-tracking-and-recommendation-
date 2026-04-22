import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LLMProvider, LLM_PROVIDERS } from '../constants/llmProviders';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

function getSafeModel(providerId: LLMProvider, model: string | null) {
  const provider = LLM_PROVIDERS[providerId];
  return model && provider.models.includes(model) ? model : provider.models[0];
}

export async function getActiveLLMConfig() {
  const activeProviderId = await AsyncStorage.getItem('llm_active_provider') as LLMProvider | null;
  const activeModel = await AsyncStorage.getItem('llm_active_model');
  
  const provider = activeProviderId ? LLM_PROVIDERS[activeProviderId] : LLM_PROVIDERS.anthropic;
  const model = getSafeModel(provider.id, activeModel);
  
  const apiKey = await SecureStore.getItemAsync(provider.secureStoreKey);
  
  return { provider, model, apiKey };
}

export async function setLLMConfig(providerId: LLMProvider, model: string, apiKey: string | null) {
  await AsyncStorage.setItem('llm_active_provider', providerId);
  await AsyncStorage.setItem('llm_active_model', getSafeModel(providerId, model));

  const key = apiKey?.trim() || '';
  if (key) {
    await SecureStore.setItemAsync(LLM_PROVIDERS[providerId].secureStoreKey, key);
  } else {
    await SecureStore.deleteItemAsync(LLM_PROVIDERS[providerId].secureStoreKey);
  }
}

function extractTextContent(content: unknown): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';

  return content
    .map((part) => {
      if (typeof part === 'string') return part;
      if (part && typeof part === 'object' && 'text' in part) {
        return String((part as { text?: string }).text || '');
      }
      return '';
    })
    .join('')
    .trim();
}

async function callClaude(
  messages: ChatMessage[],
  apiKey: string,
  model: string,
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
      model,
      max_tokens: maxTokens,
      system: systemMsg,
      messages: userMessages.map(m => ({ role: m.role, content: m.content })),
      stream: false,
    })
  });
  
  if (!response.ok) throw new Error(`Anthropic API Error: ${response.status}`);
  const data = await response.json();
  return data.content[0].text;
}

async function callOpenAICompatible(
  url: string,
  messages: ChatMessage[],
  apiKey: string,
  model: string,
  maxTokens: number,
  headers: Record<string, string> = {}
) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...headers,
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      messages: messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
      stream: false,
    }),
  });

  if (!response.ok) throw new Error(`LLM API Error: ${response.status}`);
  const data = await response.json();
  return extractTextContent(data.choices?.[0]?.message?.content);
}

async function callGemini(messages: ChatMessage[], apiKey: string, model: string) {
  const systemInstruction = messages.find((message) => message.role === 'system')?.content || '';
  const contents = messages
    .filter((message) => message.role !== 'system')
    .map((message) => ({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: message.content }],
    }));

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        systemInstruction: systemInstruction
          ? {
              parts: [{ text: systemInstruction }],
            }
          : undefined,
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1000,
        },
      }),
    }
  );

  if (!response.ok) throw new Error(`Gemini API Error: ${response.status}`);
  const data = await response.json();
  return extractTextContent(data.candidates?.[0]?.content?.parts);
}

async function callWithConfig(
  providerId: LLMProvider,
  model: string,
  apiKey: string,
  messages: ChatMessage[],
  maxTokens: number
) {
  if (providerId === 'anthropic') {
    return callClaude(messages, apiKey, model, maxTokens);
  }

  if (providerId === 'openai') {
    return callOpenAICompatible(
      'https://api.openai.com/v1/chat/completions',
      messages,
      apiKey,
      model,
      maxTokens
    );
  }

  if (providerId === 'groq') {
    return callOpenAICompatible(
      'https://api.groq.com/openai/v1/chat/completions',
      messages,
      apiKey,
      model,
      maxTokens
    );
  }

  return callGemini(messages, apiKey, model);
}

async function simulateStreaming(text: string, onChunk: (text: string) => void) {
  if (!text) {
    onChunk('');
    return;
  }

  const chunkCount = Math.min(24, Math.max(6, Math.ceil(text.length / 45)));
  const chunkSize = Math.max(1, Math.ceil(text.length / chunkCount));

  for (let index = 1; index <= chunkCount; index++) {
    onChunk(text.slice(0, Math.min(text.length, index * chunkSize)));
    await new Promise((resolve) => setTimeout(resolve, 18));
  }
}

export async function callLLM(messages: ChatMessage[], maxTokens: number = 1000): Promise<string> {
  const config = await getActiveLLMConfig();
  if (!config.apiKey) throw new Error("No API key defined. Add one in Settings.");

  return callWithConfig(config.provider.id, config.model, config.apiKey, messages, maxTokens);
}

export async function streamLLM(messages: ChatMessage[], onChunk: (text: string) => void, maxTokens: number = 1000): Promise<void> {
  const config = await getActiveLLMConfig();
  if (!config.apiKey) throw new Error("No API key defined. Add one in Settings.");

  const responseText = await callWithConfig(
    config.provider.id,
    config.model,
    config.apiKey,
    messages,
    maxTokens
  );

  await simulateStreaming(responseText, onChunk);
}

export async function testLLMConnection(
  providerId: LLMProvider,
  model: string,
  apiKey: string
) {
  const cleanedKey = apiKey.trim();
  if (!cleanedKey) {
    throw new Error('Enter an API key first.');
  }

  return callWithConfig(providerId, getSafeModel(providerId, model), cleanedKey, [
    { role: 'system', content: 'You are a connection test assistant.' },
    { role: 'user', content: 'Reply with exactly the word connected.' },
  ], 40);
}
