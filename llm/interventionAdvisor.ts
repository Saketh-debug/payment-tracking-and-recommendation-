import { LLMContext } from '../types';
import { ChatMessage, streamLLM } from './client';
import { formatRupees } from '../utils/currency';

const SYSTEM_PROMPT = \`You are a personal finance advisor embedded in a spending intervention app.
The user is about to make a purchase. You have been given exact financial data.
Your job is to give a SHORT, direct, honest assessment in 2–4 sentences.
Do not repeat the numbers back verbatim — interpret them.
Be direct but not harsh. Use rupee amounts (₹) in your response.
Never say "I" — speak as "your finances" or just state facts.
End with one concrete suggestion if the warning is HARD severity.
Response must be plain text, no markdown, no bullet points.\`;

function buildInterventionPrompt(ctx: LLMContext): string {
  const overrides = (ctx.overrideRateThisMonth * 100).toFixed(0);
  const recent = ctx.recentTransactions.map(t => \`\${formatRupees(t.amount)} on \${t.category} \${t.daysAgo}d ago\`).join(', ');

  return \`Proposed spend: \${formatRupees(ctx.proposedAmount)} on \${ctx.category}\${ctx.customCategoryText ? \` (\${ctx.customCategoryText})\` : ''}.
Category priority: \${ctx.priority}.
Category budget used this month: \${ctx.categorySpentPercent.toFixed(0)}% of monthly limit.
Weekly discretionary remaining: \${formatRupees(ctx.weeklyDiscretionaryRemaining)}.
Savings goal: \${formatRupees(ctx.savingsGoal)} in \${ctx.timeHorizonMonths} months.
If this purchase proceeds: projected savings = \${formatRupees(ctx.projectedSavingsIfProceeds)}.
If cancelled: projected savings = \${formatRupees(ctx.projectedSavingsIfCancels)}.
Ideal savings at this point: \${formatRupees(ctx.idealSavings)}.
User has ignored \${overrides}% of warnings this month.
Recent spending: \${recent}.
Severity: \${ctx.severity}.
Give your assessment.\`;
}

export async function askInterventionAdvice(ctx: LLMContext, onChunk: (text: string) => void) {
  const userPrompt = buildInterventionPrompt(ctx);
  const messages: ChatMessage[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userPrompt }
  ];

  await streamLLM(messages, onChunk, 800);
}
