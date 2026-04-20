# Adaptive Personal Finance Planner — Implementation Plan

A local-only Android app built with React Native (Expo) that advises users on spending decisions before they happen, combining deterministic financial math with an LLM for conversational guidance. All data stays on-device in SQLite. Currency: Indian Rupees (₹).

## Key Deviation from Original Plan

> [!IMPORTANT]
> The user requested **multi-LLM support** instead of Claude-only. The LLM client layer will support:
> - **Anthropic** (Claude models — claude-sonnet-4, claude-haiku-4, etc.)
> - **OpenAI** (GPT-4o, GPT-4o-mini, GPT-3.5-turbo)
> - **Google Gemini** (gemini-1.5-pro, gemini-1.5-flash, gemini-2.0-flash)
> - **Groq** (llama-3.3-70b, mixtral-8x7b, gemma2-9b)
>
> Each provider's API key is stored separately in Expo SecureStore. The user selects their preferred provider + model in Settings. The app defaults gracefully if no key is set.

---

## Proposed Changes

### Phase 1: Project Setup & Design System

#### [MODIFY] Project directory: `c:\Users\Saketh\Documents\Projects\payments app`

Initialize Expo project with SDK 52, install all required packages, configure NativeWind + Tailwind, set up Expo Router file structure.

**Packages to install:**
```
expo-router expo-sqlite expo-secure-store @react-native-async-storage/async-storage
zustand @tanstack/react-query victory-native react-native-reanimated
react-native-gesture-handler @gorhom/bottom-sheet expo-haptics
expo-notifications nativewind tailwindcss react-native-safe-area-context
@expo/vector-icons expo-font react-native-svg
```

#### [NEW] `constants/theme.ts` — Full design token system
#### [NEW] `constants/categories.ts` — Category definitions + icons
#### [NEW] `constants/priorities.ts` — Priority mappings
#### [NEW] `constants/llmProviders.ts` — LLM provider configs (endpoints, models, key names)
#### [NEW] `components/ui/` — All 9 UI primitives (Text, Card, Button, ProgressBar, CategoryChip, AmountInput, BottomSheet, Badge, ChatBubble)

---

### Phase 2: Database Layer

#### [NEW] `db/schema.ts` — All CREATE TABLE statements
#### [NEW] `db/queries.ts` — Typed query functions for every read/write

Tables: `user_profile`, `plans`, `transactions`, `chat_messages`

---

### Phase 3: Engine Layer (Pure Functions)

#### [NEW] `engine/planBuilder.ts` — Builds spending plan from UserProfile
#### [NEW] `engine/projectionEngine.ts` — Projects savings trajectory
#### [NEW] `engine/interventionSystem.ts` — Computes warning severity
#### [NEW] `engine/replanEngine.ts` — Rebuilds plan after each transaction
#### [NEW] `engine/behaviorTracker.ts` — Computes discipline scores + behavior insights

All monetary values in **paise** (integer arithmetic only). Display layer converts to ₹.

---

### Phase 4: State Management

#### [NEW] `store/useFinanceStore.ts` — Zustand store connecting engines to SQLite

Actions: `completeOnboarding`, `logTransaction`, `updateBalance`, `checkIntervention`

---

### Phase 5: Onboarding Flow (5 steps)

#### [NEW] `app/onboarding/step1-balance.tsx` — Enter current bank balance
#### [NEW] `app/onboarding/step2-goal.tsx` — Savings goal amount
#### [NEW] `app/onboarding/step3-horizon.tsx` — Time horizon slider (3–24 months)
#### [NEW] `app/onboarding/step4-discretionary.tsx` — Weekly discretionary budget
#### [NEW] `app/onboarding/step5-confirm.tsx` — Review generated plan → confirm

---

### Phase 6: Check a Spend Screen (Core Feature)

#### [NEW] `app/(tabs)/check.tsx` — Main action screen
#### [NEW] `components/check/InterventionBottomSheet.tsx`
#### [NEW] `components/check/LLMAdviceText.tsx` — Streaming text display

Flow: Amount input → Category picker → Check → Intervention bottom sheet → Log or Cancel

---

### Phase 7: LLM Integration (Multi-Provider)

#### [NEW] `llm/client.ts` — Unified LLM client with provider routing
```typescript
// Provider routing logic
type LLMProvider = 'anthropic' | 'openai' | 'gemini' | 'groq'

interface LLMConfig {
  provider: LLMProvider
  model: string
  apiKey: string
}

// Each provider has its own adapter function
// Streaming supported for Anthropic, OpenAI, Gemini, Groq
async function callLLM(messages, systemPrompt, config, maxTokens): Promise<string>
async function streamLLM(messages, systemPrompt, config, onChunk): Promise<void>
```

#### [NEW] `llm/interventionAdvisor.ts` — Finance intervention advice
#### [NEW] `llm/chatAdvisor.ts` — Conversational chat with context injection
#### [MODIFY] `app/settings.tsx` — API key entry UI for all 4 providers

**Settings screen LLM section:**
- Provider selector (Anthropic / OpenAI / Gemini / Groq)
- Model selector (populated based on selected provider)
- API key input (masked, stored in SecureStore per provider)
- Test connection button

---

### Phase 8: Dashboard

#### [NEW] `app/(tabs)/index.tsx` — Full dashboard
#### [NEW] `components/charts/SavingsRing.tsx` — Circular progress ring
#### [NEW] `components/charts/TrajectoryChart.tsx` — Dual-line savings chart
#### [NEW] `components/charts/CategoryBar.tsx` — Horizontal category bars
#### [NEW] `components/dashboard/WeeklyBudgetStrip.tsx`
#### [NEW] `components/dashboard/BehaviorBanner.tsx`
#### [NEW] `components/dashboard/RecentTransactions.tsx`

---

### Phase 9: Analytics Screen

#### [NEW] `app/(tabs)/analytics.tsx`
- Spending by category (bar chart)
- Savings trajectory (large chart)
- Behavior pattern text cards
- Plan history (collapsible)

---

### Phase 10: Chat Screen

#### [NEW] `app/(tabs)/chat.tsx`
#### [NEW] `components/chat/ChatMessageList.tsx`
#### [NEW] `components/chat/ChatInput.tsx`
#### [NEW] `components/chat/SuggestedPrompts.tsx`

---

### Phase 11: Polish

- Expo Notifications (daily budget nudges)
- Expo Haptics (warning feedback)
- Empty states, error boundaries
- Animations (Reanimated)

---

## Utility Files

#### [NEW] `utils/currency.ts` — `formatRupees(paise: number): string`
#### [NEW] `utils/dates.ts` — Week/month helpers
#### [NEW] `utils/uuid.ts` — UUID generation
#### [NEW] `hooks/useProjections.ts`
#### [NEW] `hooks/useCategoryBudgets.ts`
#### [NEW] `hooks/useBehaviorSummary.ts`

---

## LLM Provider Details

| Provider | Endpoint | Models Supported | Streaming |
|---|---|---|---|
| Anthropic | `api.anthropic.com/v1/messages` | claude-sonnet-4, claude-haiku-4 | SSE ✅ |
| OpenAI | `api.openai.com/v1/chat/completions` | gpt-4o, gpt-4o-mini, gpt-3.5-turbo | SSE ✅ |
| Google Gemini | `generativelanguage.googleapis.com` | gemini-1.5-pro, gemini-1.5-flash, gemini-2.0-flash | SSE ✅ |
| Groq | `api.groq.com/openai/v1/chat/completions` | llama-3.3-70b, mixtral-8x7b, gemma2-9b | SSE ✅ |

SecureStore keys: `llm_api_key_anthropic`, `llm_api_key_openai`, `llm_api_key_gemini`, `llm_api_key_groq`  
ActiveProvider + Model stored in AsyncStorage: `llm_active_provider`, `llm_active_model`

---

## Verification Plan

### Automated Tests
- Engine functions have inline test comments verifying paise arithmetic
- Build: `npx expo export` to validate no TypeScript errors

### Manual Verification
- Onboarding flow → plan generated correctly
- Check screen → intervention fires at correct thresholds (70%, 90%)
- LLM response appears with streaming animation
- Each LLM provider connects with correct API key
- Balance updates after transaction log
- Replan triggered after every transaction
- Chat loads last 20 messages from SQLite on mount
