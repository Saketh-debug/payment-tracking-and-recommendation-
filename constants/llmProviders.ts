export type LLMProvider = 'anthropic' | 'openai' | 'gemini' | 'groq';

export interface LLMConfig {
  id: LLMProvider;
  name: string;
  models: string[];
  secureStoreKey: string;
}

export const LLM_PROVIDERS: Record<LLMProvider, LLMConfig> = {
  anthropic: {
    id: 'anthropic',
    name: 'Anthropic Claude',
    models: ['claude-3-7-sonnet-20250219', 'claude-3-5-haiku-20241022'],
    secureStoreKey: 'llm_api_key_anthropic',
  },
  openai: {
    id: 'openai',
    name: 'OpenAI',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-3.5-turbo'],
    secureStoreKey: 'llm_api_key_openai',
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    models: ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-1.5-pro', 'gemini-1.5-flash'],
    secureStoreKey: 'llm_api_key_gemini',
  },
  groq: {
    id: 'groq',
    name: 'Groq',
    models: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768', 'gemma2-9b-it'],
    secureStoreKey: 'llm_api_key_groq',
  },
};
