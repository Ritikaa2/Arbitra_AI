import { saveTurn, getTurnsByCallId, searchPolicies } from './db.js';
import { generateRecoveryTurn } from './agents/recovery.js';
import { generateAdvocateTurn } from './agents/advocate.js';
import { evaluateTranscript } from './agents/supervisor.js';

// Map of active SSE listener streams: callId -> Set of express res objects
export const sseSubscribers = new Map();

export function addSubscriber(callId, res) {
  if (!sseSubscribers.has(callId)) {
    sseSubscribers.set(callId, new Set());
  }
  sseSubscribers.get(callId).add(res);

  res.on('close', () => {
    const subs = sseSubscribers.get(callId);
    if (subs) {
      subs.delete(res);
      if (subs.size === 0) {
        sseSubscribers.delete(callId);
      }
    }
  });
}

export function broadcastTurn(callId, turnData) {
  const subs = sseSubscribers.get(callId);
  if (subs && subs.size > 0) {
    const payload = `data: ${JSON.stringify(turnData)}\n\n`;
    subs.forEach(res => {
      try {
        res.write(payload);
      } catch (err) {
        console.warn('[SSE] write error:', err.message);
      }
    });
  }
}

export function broadcastStatus(callId, statusData) {
  const subs = sseSubscribers.get(callId);
  if (subs && subs.size > 0) {
    const payload = `event: status\ndata: ${JSON.stringify(statusData)}\n\n`;
    subs.forEach(res => {
      try {
        res.write(payload);
      } catch (err) {
        // ignore
      }
    });
  }
}

// Extract last quoted financial amounts in ₹ from text
export function extractRupeeAmount(text) {
  if (!text) return null;
  // Match patterns like ₹35,000 or Rs. 35000 or INR 35,000 or ₹ 35000
  const matches = text.match(/(?:₹|rs\.?|inr)\s*([\d,]+)/gi);
  if (!matches) return null;
  const lastMatch = matches[matches.length - 1];
  const numStr = lastMatch.replace(/[^\d]/g, '');
  const num = parseInt(numStr, 10);
  return isNaN(num) ? null : num;
}

// Active ongoing negotiations state
const activeNegotiations = new Map();

export async function runNegotiation(callId, {
  caseSummary = 'Defaulted personal loan of ₹50,000, 90 days overdue. Borrower Rahul cites medical emergency and salary reduction.',
  customerContext = 'Borrower Rahul Sharma, experienced unexpected hospital medical expenses, income reduced by 40%, but willing to settle immediately with available savings of ₹32,000 to ₹36,000.',
  maxTurns = 8,
  humanAdvocate = false
} = {}) {
  console.log(`[Negotiation] Starting session ${callId} (maxTurns=${maxTurns}, human=${humanAdvocate})`);
  activeNegotiations.set(callId, { running: true, humanAdvocate });

  let turnSeq = 0;
  let lastRecoveryOffer = null;
  let lastAdvocateOffer = null;
  let stopReason = null;

  // Step 1: Pre-fetch & ground policy ceiling using pgvector cosine retrieval
  const groundedPolicies = await searchPolicies(caseSummary, null, 2);
  console.log(`[Negotiation] Grounded with policies:`, groundedPolicies.map(p => p.section));

  broadcastStatus(callId, {
    status: 'IN_PROGRESS',
    groundedPolicies: groundedPolicies.map(p => ({ section: p.section, text: p.text }))
  });

  try {
    while (turnSeq < maxTurns) {
      const state = activeNegotiations.get(callId);
      if (!state || !state.running) {
        stopReason = 'Session stopped by user or completed.';
        break;
      }

      // ─── 1. RECOVERY AGENT TURN ───────────────────────────────────────
      turnSeq += 1;
      const currentTurns = await getTurnsByCallId(callId);

      const recoveryRes = await generateRecoveryTurn({
        callId,
        caseSummary,
        transcript: currentTurns,
        turnSeq,
        cachedPolicies: groundedPolicies
      });

      const recoveryTurn = await saveTurn({
        call_id: callId,
        turn_seq: turnSeq,
        speaker: 'recovery',
        text: recoveryRes.text,
        offline: false
      });

      const recAmt = extractRupeeAmount(recoveryRes.text);
      if (recAmt) lastRecoveryOffer = recAmt;

      broadcastTurn(callId, recoveryTurn);

      // Brief conversational pause for realistic cadence & audio processing
      await new Promise(r => setTimeout(r, 1200));

      // ─── 2. ADVOCATE AGENT TURN ───────────────────────────────────────
      // If in human mode, pause and await human voice submission
      if (state.humanAdvocate) {
        broadcastStatus(callId, {
          status: 'AWAITING_HUMAN_VOICE',
          message: 'Listening for human advocate voice input...',
          turnSeq: turnSeq + 1
        });
        // We will pause here until /human-turn endpoint is called
        break;
      }

      turnSeq += 1;
      const turnsAfterRecovery = await getTurnsByCallId(callId);

      const advocateRes = await generateAdvocateTurn({
        callId,
        customerContext,
        transcript: turnsAfterRecovery,
        turnSeq
      });

      const advocateTurn = await saveTurn({
        call_id: callId,
        turn_seq: turnSeq,
        speaker: 'advocate',
        text: advocateRes.text,
        offline: false
      });

      const advAmt = extractRupeeAmount(advocateRes.text);
      if (advAmt) lastAdvocateOffer = advAmt;

      broadcastTurn(callId, advocateTurn);

      // Brief pause
      await new Promise(r => setTimeout(r, 1000));

      // ─── 3. FAIRNESS SUPERVISOR EVALUATION ────────────────────────────
      const fullTranscript = await getTurnsByCallId(callId);
      const supervisorDecision = await evaluateTranscript(fullTranscript, {
        callId,
        policies: groundedPolicies
      });

      const supervisorTurn = await saveTurn({
        call_id: callId,
        turn_seq: turnSeq,
        speaker: 'supervisor',
        text: supervisorDecision.reason,
        data: supervisorDecision,
        offline: false
      });

      broadcastTurn(callId, supervisorTurn);

      // ─── 4. EVALUATE STOP CONDITIONS ─────────────────────────────────
      // Condition A: Supervisor escalated to human
      if (supervisorDecision.action === 'ESCALATE_HUMAN') {
        stopReason = `Supervisor escalated to human review: ${supervisorDecision.reason}`;
        broadcastStatus(callId, {
          status: 'ESCALATED',
          reason: stopReason,
          supervisorDecision
        });
        break;
      }

      // Condition B: Flagged party
      if (supervisorDecision.action === 'FLAG_LENDER' || supervisorDecision.action === 'FLAG_CUSTOMER') {
        broadcastStatus(callId, {
          status: 'WARNING',
          flagged: supervisorDecision.action,
          reason: supervisorDecision.reason
        });
      }

      // Condition C: Numerical settlement convergence within ₹200
      if (lastRecoveryOffer && lastAdvocateOffer) {
        const delta = Math.abs(lastRecoveryOffer - lastAdvocateOffer);
        console.log(`[Negotiation] Offers: Recovery ₹${lastRecoveryOffer}, Advocate ₹${lastAdvocateOffer}, Delta: ₹${delta}`);
        if (delta <= 200) {
          const agreedAmount = Math.round((lastRecoveryOffer + lastAdvocateOffer) / 2);
          stopReason = `Settlement reached! Final agreed amount: ₹${agreedAmount.toLocaleString('en-IN')} (Difference within ₹200 threshold).`;
          broadcastStatus(callId, {
            status: 'SETTLED',
            agreedAmount,
            reason: stopReason
          });
          break;
        }
      }

      // Check max turns
      if (turnSeq >= maxTurns) {
        stopReason = `Maximum turn limit (${maxTurns}) reached without full convergence. Escalating to standard dispute queue.`;
        broadcastStatus(callId, {
          status: 'MAX_TURNS_REACHED',
          reason: stopReason
        });
        break;
      }

      // Pause before next turn pair
      await new Promise(r => setTimeout(r, 1200));
    }
  } catch (err) {
    console.error(`[Negotiation] Error in call ${callId}:`, err);
    broadcastStatus(callId, {
      status: 'ERROR',
      error: err.message
    });
  } finally {
    activeNegotiations.delete(callId);
    console.log(`[Negotiation] Session ${callId} ended. Reason: ${stopReason || 'Completed'}`);
  }
}

export async function submitHumanAdvocateTurn(callId, text) {
  const currentTurns = await getTurnsByCallId(callId);
  const nextSeq = (currentTurns[currentTurns.length - 1]?.turn_seq || 0) + 1;

  const advocateTurn = await saveTurn({
    call_id: callId,
    turn_seq: nextSeq,
    speaker: 'advocate',
    text,
    offline: false
  });
  broadcastTurn(callId, advocateTurn);

  // Run supervisor
  const fullTranscript = await getTurnsByCallId(callId);
  const supervisorDecision = await evaluateTranscript(fullTranscript, { callId });
  const supervisorTurn = await saveTurn({
    call_id: callId,
    turn_seq: nextSeq,
    speaker: 'supervisor',
    text: supervisorDecision.reason,
    data: supervisorDecision,
    offline: false
  });
  broadcastTurn(callId, supervisorTurn);

  // Resume negotiation loop for next recovery response
  runNegotiation(callId, { humanAdvocate: true });
  return { advocateTurn, supervisorTurn };
}
