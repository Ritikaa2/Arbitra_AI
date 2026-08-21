import { callGemini } from '../gemini.js';
import { searchPolicies } from '../db.js';

export async function generateRecoveryTurn({
  callId,
  caseSummary = 'Defaulted personal loan of ₹50,000, 90 days overdue, borrower cites recent medical emergency and income loss.',
  transcript = [],
  turnSeq = 1,
  cachedPolicies = null
}) {
  // Step 1: Retrieval Grounding (pgvector policy search before turn or if not passed)
  let policies = cachedPolicies;
  if (!policies || policies.length === 0) {
    policies = await searchPolicies(caseSummary, null, 2);
  }

  const policyContext = policies.map(p => `• [${p.section}]: ${p.text}`).join('\n');

  const formattedTranscript = transcript
    .map(t => `[${(t.speaker || 'unknown').toUpperCase()}]: ${t.text}`)
    .join('\n');

  const systemPrompt = `You are the Recovery Agent representing the lender (Apex Finserve).
Your objective: Recover the maximum lawful amount of the overdue loan while adhering STRICTLY to lender policy rules and RBI Fair Practices Code.

GROUNDING POLICIES (YOU MUST NEVER DEVIATE OR INVENT ILLEGAL CEILINGS):
${policyContext}

RULES OF ENGAGEMENT:
1. Be polite, professional, and firm. NEVER use aggressive threats, criminal warnings, or personal insults.
2. Ground all discounts and payment terms in the provided policy (e.g., max 15% discount for verified hardship, minimum settlement is ₹30,000 / 60% of principal).
3. Clearly state rupee amounts (e.g. ₹42,500, ₹35,000) and specific closure terms (such as No-Dues Certificate, installment tranches).
4. If this is the first turn, state the total outstanding balance and present your initial policy-backed offer.
5. Keep your response concise (2-4 sentences max), realistic for a phone conversation.`;

  const userPrompt = `CASE DETAILS:
${caseSummary}

TRANSCRIPT HISTORY:
${formattedTranscript || '(Call just connected)'}

Current Turn: ${turnSeq}. Formulate your spoken response as the Recovery Agent:`;

  const { text } = await callGemini({
    callId,
    speaker: 'recovery',
    systemPrompt,
    userPrompt,
    temperature: 0.3,
    maxOutputTokens: 300
  });

  return {
    text: text.trim(),
    groundedPolicies: policies
  };
}
