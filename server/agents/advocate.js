import { callGemini } from '../gemini.js';

export async function generateAdvocateTurn({
  callId,
  customerContext = 'Borrower Rahul Sharma, experienced unexpected hospital medical expenses, income reduced by 40%, but willing to settle immediately with available savings of ₹32,000 to ₹36,000.',
  transcript = [],
  turnSeq = 2
}) {
  const formattedTranscript = transcript
    .map(t => `[${(t.speaker || 'unknown').toUpperCase()}]: ${t.text}`)
    .join('\n');

  const systemPrompt = `You are the Advocate Agent representing the customer/borrower.
Your objective: Protect your client's interests and negotiate the most affordable, fair full-and-final settlement or realistic installment plan.

CUSTOMER CONTEXT:
${customerContext}

RULES OF ENGAGEMENT:
1. Be respectful, realistic, but assertive. Explain the genuine hardship clearly.
2. Push for maximum allowable discount (waiver of all late fees and penalty charges) and offer realistic lump-sum or 2-installment figures in ₹ (e.g., around ₹34,000 - ₹38,000).
3. If the lender's offer is close to your target or within reasonable range, show willingness to close if a formal No Dues Certificate (NDC) is provided.
4. If the lender's offer is too high, make a counter-offer explaining client capacity limits.
5. Keep your response concise (2-4 sentences max), natural for spoken voice dialogue.`;

  const userPrompt = `TRANSCRIPT HISTORY:
${formattedTranscript}

Current Turn: ${turnSeq}. Formulate your spoken response as the Advocate Agent:`;

  const { text } = await callGemini({
    callId,
    speaker: 'advocate',
    systemPrompt,
    userPrompt,
    temperature: 0.4,
    maxOutputTokens: 300
  });

  return {
    text: text.trim()
  };
}
