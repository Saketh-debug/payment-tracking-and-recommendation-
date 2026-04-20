import { BehaviorSummary, Plan, Transaction, UserProfile } from '../types';
import { formatRupees } from '../utils/currency';
import { ChatMessage as LLMMessage, streamLLM } from './client';

const SYSTEM_PROMPT = \`You are a personal finance coach embedded in a spending tracking app.
You have access to the user's full financial context which is provided at the start of every message.
Answer questions about their spending, goals, budget, and behavior honestly.
Use ₹ for amounts. Be concise — this is a mobile chat interface.
You can reference their recent transactions and plan status.
Do not make up numbers — only use what is provided in the context.
If asked something outside finance, redirect gently.
Plain text only, no markdown.\`;

export function buildChatContext(
  profile: UserProfile,
  plan: Plan,
  recentTx: Transaction[],
  behavior: BehaviorSummary
): string {
  const recent = recentTx.slice(0, 5).map(t => \`\${formatRupees(t.amount)} on \${t.category}\`).join(', ');

  return \`[Financial context as of \${new Date().toLocaleDateString('en-IN')}]
Balance: \${formatRupees(profile.currentBalance)}
Savings goal: \${formatRupees(profile.savingsGoal)} in \${profile.timeHorizonMonths} months
Ideal savings to date: \${formatRupees(behavior.idealProjectedSavings)}
Actual projected savings: \${formatRupees(behavior.actualProjectedSavings)}
Discipline score: \${behavior.disciplineScore}/100
Last 5 transactions: \${recent || 'None'}
[End context]\`;
}

export async function askChatAdvisor(
  history: { role: 'user' | 'assistant', content: string }[],
  contextString: string,
  onChunk: (text: string) => void
) {
  // Inject context into the latest user message
  const messages: LLMMessage[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.map(m => ({ ...m }))
  ];

  if (messages.length > 1) {
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.role === 'user') {
      lastMsg.content = \`\${contextString}\n\nUser Question: \${lastMsg.content}\`;
    }
  }

  await streamLLM(messages, onChunk, 1500);
}
