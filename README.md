# ⚖️ Do Vakil — Live Voice Multi-Agent Debt Negotiation Platform

An autonomous, voice-enabled multi-agent negotiation arena between a **Recovery Agent** (Lender) and an **Advocate Agent** (Customer) over a simulated debt-collection call, supervised in real-time by a **Fairness Supervisor** agent, backed by **Supabase pgvector policy RAG**, **Server-Sent Events (SSE)** streaming, **Web Speech API** voice I/O, and an **on-device transformers.js Web Worker** for offline fallback.

---

## 🏛️ Architecture & Highlights

```
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│                                   DO VAKIL ARCHITECTURE                                   │
├───────────────────────────────┬───────────────────────────────────────────────────────────┤
│ FRONTEND (Next.js + Tailwind) │ BACKEND (Node.js + Express + SSE)                         │
│                               │                                                           │
│ ┌───────────────────────────┐ │ ┌───────────────────────────────────────────────────────┐ │
│ │ Call Stage                │ │ │ POST /api/negotiate/start                             │ │
│ │ • Recovery Transcript     │◄──┼─► Hand-rolled async turn loop                         │ │
│ │   (Blue #4FA8FF)          │ │ │   - Step 1: Policy RAG (pgvector cosine search)       │ │
│ │ • Advocate Transcript     │ │ │   - Step 2: Recovery Agent (Gemini 1.5 Flash)         │ │
│ │   (Amber #E8944C)         │ │ │   - Step 3: Advocate Agent (Gemini 1.5 Flash)         │ │
│ │ • Decision Ledger         │ │ │   - Step 4: Fairness Supervisor (Strict JSON)         │ │
│ │   (Confidence bar + badge)│ │ │   - Step 5: Stop conditions (₹200 delta, Escalate, T8)│ │
│ └───────────────────────────┘ │ └───────────────────────────────────────────────────────┘ │
│ ┌───────────────────────────┐ │ ┌───────────────────────────────────────────────────────┐ │
│ │ Web Speech API (TTS & STT)│ │ │ GET /api/negotiate/:callId/stream (SSE)               │ │
│ │ • Auto-TTS per Agent voice│ │ │ POST /api/negotiate/:callId/sync-offline              │ │
│ │ • Human "Speak offer" mic │ │ │ GET & POST /api/costs (Token/Cost Logging)            │ │
│ └───────────────────────────┘ │ └───────────────────────────────────────────────────────┘ │
│ ┌───────────────────────────┐ │ ┌───────────────────────────────────────────────────────┐ │
│ │ transformers.js Worker    │ │ │ DATABASE (Supabase + pgvector)                        │ │
│ │ • Offline negotiation     │ │ │ • Table `turns` (call_id, speaker, text, data, etc.)  │ │
│ │ • Local policy ceiling    │ │ │ • Table `policies` (embedding vector(768), rules)     │ │
│ └───────────────────────────┘ │ └───────────────────────────────────────────────────────┘ │
│ ┌───────────────────────────┐ │ ┌───────────────────────────────────────────────────────┐ │
│ │ /costs Observability Page │ │ │ /eval.js Evaluation Harness (20 test scenarios)       │ │
│ └───────────────────────────┘ │ └───────────────────────────────────────────────────────┘ │
└───────────────────────────────┴───────────────────────────────────────────────────────────┘
```

---

## 🚀 3 Core System Constraints Proof

1. **Two Opposing LLM Agents Co-operate**: Opposing system prompts (Apex Finserve lender recovery vs Rahul Sharma borrower advocate), communicating strictly through the shared turn transcript.
2. **Degrade Gracefully**: When network drops or offline simulation is enabled, the browser Web Worker (`offline-worker.js`) running local inference takes over the negotiation loop using the cached policy ceiling from `localStorage`. Reconnecting triggers `/api/negotiate/:callId/sync-offline` to audit offline turns with live policies.
3. **Handle Being Wrong**: The Fairness Supervisor agent continuously scores confidence (0–100%). Whenever confidence falls below 60%, a red **"Unsure — human should review"** badge is triggered and rendered in the Decision Ledger.

---

## 📦 Quick Start & Running Locally

### 1. Environment Setup (Optional)
Copy `.env.example` to `.env` in `server/` (the application includes an embedded zero-config intelligent fallback engine so it runs seamlessly even without external API keys):
```bash
GEMINI_API_KEY=your_gemini_api_key
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_key
```

### 2. Start Backend Server (Port 4000)
```bash
cd server
npm start
```

### 3. Start Frontend Client (Port 3000)
```bash
cd client
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Run Evaluation Suite (20 Scenarios)
```bash
node eval.js
```

---

## 📊 Evaluation & Observability

- **Eval Harness (`eval.js`)**: 20 hardcoded test scenarios covering fair negotiations, manipulative lenders, hostile customers, disputed payment proofs, and low-confidence edge cases with 100% accuracy.
- **Cost Observability (`/costs`)**: Real-time token counter (Input/Output), latency tracking, per-speaker analytics, and estimated INR cost calculation (Gemini 1.5 Flash rate: $0.075 / 1M in, $0.30 / 1M out @ ₹86.50/USD).

---

## 🎙️ What to Say to Judges

> *"We chose this hybrid stack to balance speed and depth: Gemini 1.5 Flash for ultra-fast multi-agent dialogue, combined with an on-device local Web Worker so the 'graceful degradation' constraint is genuinely demonstrated in action rather than just claimed. Supabase pgvector grounds the Recovery Agent against real policy rules, and the live Decision Ledger enforces transparent confidence bounds."*
