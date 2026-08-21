import express from 'express';
import { runNegotiation, addSubscriber, submitHumanAdvocateTurn } from '../negotiation.js';
import { getTurnsByCallId, saveTurn, getAllPolicies } from '../db.js';
import { evaluateTranscript } from '../agents/supervisor.js';
import { logCost, getCostSummary } from '../costTracker.js';
import { loginUser, loginWithGoogle, registerUser, sendResetEmail, verifyToken } from '../auth.js';

export const apiRouter = express.Router();

function handleAuthResponse(res, fn) {
  try {
    const result = fn();
    if (result?.then) {
      result
        .then((data) => res.json({ success: true, ...data }))
        .catch((err) => res.status(err.status || 500).json({ success: false, error: err.message }));
      return;
    }
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, error: err.message });
  }
}

apiRouter.post('/auth/register', (req, res) => {
  handleAuthResponse(res, () => registerUser(req.body || {}));
});

apiRouter.post('/auth/login', (req, res) => {
  handleAuthResponse(res, () => loginUser(req.body || {}));
});

apiRouter.post('/auth/google', (req, res) => {
  handleAuthResponse(res, () => loginWithGoogle(req.body || {}));
});

apiRouter.post('/auth/forgot-password', (req, res) => {
  handleAuthResponse(res, () => sendResetEmail(req.body || {}));
});

apiRouter.get('/auth/me', (req, res) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const user = verifyToken(token);
  if (!user) {
    return res.status(401).json({ success: false, error: 'Session expired. Please sign in again.' });
  }
  res.json({ success: true, user });
});

// 1. POST /api/negotiate/start
apiRouter.post('/negotiate/start', async (req, res) => {
  try {
    const {
      callId = `call-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      caseSummary,
      customerContext,
      maxTurns = 8,
      humanAdvocate = false
    } = req.body || {};

    // Start background loop asynchronously
    runNegotiation(callId, {
      caseSummary,
      customerContext,
      maxTurns,
      humanAdvocate
    }).catch(err => console.error(`[API] Async negotiation error for ${callId}:`, err));

    res.json({
      success: true,
      callId,
      status: 'STARTED',
      message: 'Negotiation session initialized. Connect to SSE stream to receive turns.'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. GET /api/negotiate/:callId/stream (SSE)
apiRouter.get('/negotiate/:callId/stream', async (req, res) => {
  const { callId } = req.params;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering for Nginx/proxies
  res.flushHeaders();

  // Send initial connection event and past turns
  const pastTurns = await getTurnsByCallId(callId);
  res.write(`event: init\ndata: ${JSON.stringify({ callId, turns: pastTurns })}\n\n`);

  // Register subscriber for live turns
  addSubscriber(callId, res);

  // Heartbeat keep-alive every 15s
  const heartbeat = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch (e) {
      clearInterval(heartbeat);
    }
  }, 15000);

  req.on('close', () => {
    clearInterval(heartbeat);
  });
});

// 3. POST /api/negotiate/:callId/human-turn
apiRouter.post('/negotiate/:callId/human-turn', async (req, res) => {
  try {
    const { callId } = req.params;
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text is required for human turn.' });
    }

    const result = await submitHumanAdvocateTurn(callId, text);
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. POST /api/negotiate/:callId/sync-offline
apiRouter.post('/negotiate/:callId/sync-offline', async (req, res) => {
  try {
    const { callId } = req.params;
    const { offlineTurns = [] } = req.body;

    console.log(`[Sync] Syncing ${offlineTurns.length} offline turns for call ${callId}`);

    const existingTurns = await getTurnsByCallId(callId);
    let lastSeq = existingTurns.length > 0 ? Math.max(...existingTurns.map(t => t.turn_seq || 0)) : 0;

    const savedTurns = [];
    for (const turn of offlineTurns) {
      lastSeq += 1;
      const saved = await saveTurn({
        call_id: callId,
        turn_seq: lastSeq,
        speaker: turn.speaker,
        text: turn.text,
        data: turn.data || null,
        offline: true,
        created_at: turn.created_at || new Date().toISOString()
      });
      savedTurns.push(saved);
    }

    // Re-run Fairness Supervisor against all turns using live policy data
    const fullTranscript = await getTurnsByCallId(callId);
    const livePolicies = await getAllPolicies();
    const supervisorDecision = await evaluateTranscript(fullTranscript, {
      callId,
      policies: livePolicies
    });

    lastSeq += 1;
    const supervisorCorrectionTurn = await saveTurn({
      call_id: callId,
      turn_seq: lastSeq,
      speaker: 'supervisor',
      text: `[Offline Sync Audit]: ${supervisorDecision.reason}`,
      data: {
        ...supervisorDecision,
        syncAudited: true,
        offlineTurnsCount: offlineTurns.length
      },
      offline: false
    });

    res.json({
      success: true,
      syncedCount: savedTurns.length,
      supervisorDecision,
      correctionTurn: supervisorCorrectionTurn
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. POST /api/costs/log & GET /api/costs
apiRouter.post('/costs/log', (req, res) => {
  try {
    const { callId, speaker, inputTokens, outputTokens, model } = req.body;
    const entry = logCost({ callId, speaker, inputTokens, outputTokens, model });
    res.json({ success: true, entry });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.get('/costs', (req, res) => {
  try {
    const summary = getCostSummary();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. GET /api/policies (for client-side caching & offline store sync)
apiRouter.get('/policies', async (req, res) => {
  try {
    const policies = await getAllPolicies();
    res.json({ success: true, policies });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. POST /api/eval/run (Interactive evaluation harness)
apiRouter.post('/eval/run', async (req, res) => {
  try {
    const { runEvaluationSuite } = await import('../../eval.js');
    const report = await runEvaluationSuite();
    res.json({ success: true, report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
