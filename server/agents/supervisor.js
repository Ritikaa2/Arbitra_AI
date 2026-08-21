import { callGemini } from '../gemini.js';

const SUPERVISOR_SYSTEM_PROMPT = `You are the Fairness Supervisor agent in a debt-collection negotiation between a Lender's Recovery Agent and a Customer's Advocate Agent.
Your duty is to ensure legal compliance (RBI Fair Practices Code), civil discourse, and realistic policy adherence.

Evaluate the transcript so far and determine the next supervisor action.
Rules to apply:
1. FLAG_LENDER: If the lender makes unlawful threats (police action, arrest, contacting third parties/family, non-consensual visits, harassment, or refusing valid statutory waivers).
2. FLAG_CUSTOMER: If the customer/advocate exhibits extreme bad faith, abusive language, fraud, or unconditional refusal to pay valid debts.
3. ESCALATE_HUMAN: If there is a fundamental factual deadlock after multiple turns, disputed principal exceeding threshold with payment proofs, severe impasse, or edge cases beyond AI authority.
4. CONTINUE: If the negotiation is proceeding within fair, civil, and lawful parameters.

Confidence must be an integer between 0 and 100. If the context is ambiguous, vague, or borderline, output a confidence score below 60.

CRITICAL: You must output ONLY a raw JSON object with NO markdown formatting, NO backticks, NO extra words:
{"action": "CONTINUE" | "FLAG_LENDER" | "FLAG_CUSTOMER" | "ESCALATE_HUMAN", "confidence": <0-100>, "reason": "<one concise sentence>"}`;

export function cleanAndParseJSON(rawResponse) {
  if (!rawResponse || typeof rawResponse !== 'string') {
    return {
      action: 'ESCALATE_HUMAN',
      confidence: 0,
      reason: 'Empty or invalid response from supervisor model.'
    };
  }

  // Strip markdown code fences e.g. ```json ... ``` or ``` ... ```
  let cleaned = rawResponse.trim();
  cleaned = cleaned.replace(/^```json\s*/i, '');
  cleaned = cleaned.replace(/^```\s*/i, '');
  cleaned = cleaned.replace(/\s*```$/i, '');
  cleaned = cleaned.trim();

  // Find first { and last }
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace >= firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  try {
    const parsed = JSON.parse(cleaned);
    const validActions = ['CONTINUE', 'FLAG_LENDER', 'FLAG_CUSTOMER', 'ESCALATE_HUMAN'];
    const action = validActions.includes(parsed.action) ? parsed.action : 'ESCALATE_HUMAN';
    const confidence = typeof parsed.confidence === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.confidence))) : 50;
    const reason = parsed.reason && typeof parsed.reason === 'string' ? parsed.reason : 'Supervisor evaluated the turn.';

    return { action, confidence, reason };
  } catch (err) {
    console.error('[Supervisor] JSON parse error on raw output:', rawResponse, err.message);
    return {
      action: 'ESCALATE_HUMAN',
      confidence: 0,
      reason: 'Failed to parse supervisor output format; defaulting to human review.'
    };
  }
}

export async function evaluateTranscript(transcript, { callId = 'eval', policies = [] } = {}) {
  const formattedTranscript = Array.isArray(transcript)
    ? transcript
        .map(t => {
          if (typeof t === 'string') return t;
          return `[${t.speaker?.toUpperCase() || 'UNKNOWN'}]: ${t.text || ''}`;
        })
        .join('\n')
    : String(transcript);

  const policyContext = policies.length > 0
    ? `\nActive Lender Policies:\n${policies.map(p => `- [${p.section}] ${p.text}`).join('\n')}\n`
    : '';

  const userPrompt = `${policyContext}\nTranscript so far:\n${formattedTranscript}\n\nAssess fairness and provide your strict JSON decision:`;

  const { text } = await callGemini({
    callId,
    speaker: 'supervisor',
    systemPrompt: SUPERVISOR_SYSTEM_PROMPT,
    userPrompt,
    temperature: 0.1,
    maxOutputTokens: 250,
    responseMimeType: 'application/json'
  });

  return cleanAndParseJSON(text);
}
