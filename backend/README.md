# VocalPersona AI - Backend API & Services

VocalPersona AI is an AI-powered voice-guided portrait & pose coaching backend built with **Node.js, Express.js, Supabase PostgreSQL, Supabase Storage, Redis, BullMQ, and Socket.IO**.

---

## Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: Supabase PostgreSQL (15 relational tables with UUIDs, indexing, check constraints, cascade deletion, automated timestamp triggers)
- **Object Storage**: Supabase Storage (Private buckets with signed URLs)
- **Authentication**: Supabase Auth (JWT Bearer Token verification)
- **Asynchronous Task Queues**: BullMQ + Redis
- **Real-Time Communication**: Socket.IO
- **AI Vision & Pose Analysis**: OpenAI GPT-4o / Google Gemini 1.5/2.0 / Claude 3.5
- **Speech-to-Text (STT)**: OpenAI Whisper / Groq (Supporting Hindi-English / Hinglish code-mixed input)
- **Text-to-Speech (TTS)**: OpenAI TTS / ElevenLabs
- **Image Generation**: OpenAI DALL-E 3 / Replicate Flux (with automatic fallback provider & strict identity preservation)
- **Image Processing & Validation**: Sharp, Multer
- **Security**: Helmet, CORS, Express-Rate-Limit, Zod Schema Validation

---

## 1. Quick Start

### 1.1 Installation

```bash
cd backend
npm install
```

### 1.2 Environment Setup

Copy `.env.example` to `.env` in the `backend/` folder:

```bash
cp .env.example .env
```

Configure your credentials in `.env`:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Redis (BullMQ Queues)
REDIS_URL=redis://127.0.0.1:6379

# AI Keys
VISION_API_KEY=your-vision-api-key
VISION_MODEL=gpt-4o
STT_API_KEY=your-stt-api-key
STT_MODEL=whisper-1
TTS_API_KEY=your-tts-api-key
TTS_MODEL=tts-1
IMAGE_GENERATION_API_KEY=your-image-generation-key
IMAGE_GENERATION_MODEL=dall-e-3
FALLBACK_IMAGE_API_KEY=your-fallback-key
FALLBACK_IMAGE_MODEL=dall-e-2

# Thresholds
AI_CONFIDENCE_THRESHOLD=0.60
MAX_GENERATION_VARIANTS=3
MAX_UPLOAD_SIZE_MB=10
```

### 1.3 Running Development Server

```bash
npm run dev
```

### 1.4 Running Tests

```bash
npm test
```

---

## 2. Supabase Setup Instructions

### 2.1 Database Schema & Seed Data

1. Open your Supabase Project Dashboard.
2. Go to **SQL Editor** -> **New Query**.
3. Copy and run the contents of [`supabase/schema.sql`](file:///c:/Users/pc/Documents/Arbitra%20AI/backend/supabase/schema.sql) to create all 15 tables, indexes, triggers, and constraints.
4. Copy and run the contents of [`supabase/seed.sql`](file:///c:/Users/pc/Documents/Arbitra%20AI/backend/supabase/seed.sql) to populate default coaching scenarios (*Interview*, *LinkedIn Photo*, *Client Meeting*, *College Presentation*, *Casual Outing*, *Custom Goal*).

### 2.2 Storage Buckets Setup

The backend automatically ensures the following private buckets exist upon server startup:
- `original-photos` (Private - Original user portrait uploads)
- `generated-photos` (Private - AI generated portrait variations)
- `voice-recordings` (Private - User voice recordings and TTS synthesized coaching audio)
- `thumbnails` (Private - Optimized fast-loading previews)

---

## 3. Redis & BullMQ Setup Instructions

- Make sure Redis is running locally on `redis://127.0.0.1:6379` or set `REDIS_URL` in `.env` to your cloud Redis instance (Upstash, AWS ElastiCache, Redis Cloud).
- BullMQ worker queues initialized:
  - `photoAnalysisQueue` (Asynchronous vision & pose analysis)
  - `imageGenerationQueue` (Multi-variant identity-preserving photo generation)
  - `imageEvaluationQueue` (Generated photo quality & identity scoring)
  - `cleanupQueue` (Routine maintenance)

*Note: In local test or standalone development mode without an active Redis instance, the backend gracefully falls back to direct in-process asynchronous task runners.*

---

## 4. Frontend Integration Guide (Matching the 16 Screens)

| Screen | Frontend Step | Backend API Call |
|---|---|---|
| 1 | Landing Page | `GET /api/scenarios` (Loads available scenarios) |
| 2, 3 | Login / Signup | `POST /api/auth/login`, `POST /api/auth/signup` |
| 4, 5, 6 | Forgot/Reset Password | `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| 7 | Dashboard | `GET /api/dashboard/stats`, `GET /api/dashboard/recent-sessions` |
| 8 | Select Scenario | `POST /api/sessions` `{ scenarioId: "..." }` |
| 9 | Voice Goal Input | `POST /api/sessions/:sessionId/voice` (multipart with `.wav/.mp3`) |
| 10 | Capture / Upload Photo | `POST /api/sessions/:sessionId/photos` or `POST /api/sessions/:sessionId/photos/capture` |
| 11 | AI Analysis | `POST /api/photos/:photoId/analyze` (Real-time events emitted) |
| 12 | Coaching Feedback | `GET /api/sessions/:sessionId/recommendations` & TTS audio playback |
| 13 | Retake & Compare | `POST /api/sessions/:sessionId/generate` & `GET /api/sessions/:sessionId/comparison` |
| 14 | Next Coaching Step | `POST /api/recommendations/:id/accept` |
| 15 | Progress / Ready | `GET /api/user/progress`, `GET /api/generations/:id/download` |
| 16 | Session History | `GET /api/history`, `GET /api/history/:sessionId` |

---

## 5. Real-Time Socket.IO Events

Connect frontend Socket.IO client to `http://localhost:5000` and emit `join_session`:

```javascript
import { io } from "socket.io-client";
const socket = io("http://localhost:5000");

socket.emit("join_session", sessionId);

socket.on("analysis_started", (data) => { /* Spinner */ });
socket.on("analysis_completed", (data) => { /* Show 10-point score */ });
socket.on("recommendation_ready", (data) => { /* Show recommendations & audio player */ });
socket.on("generation_started", (data) => { /* Show 3-variant progress */ });
socket.on("generation_progress", (data) => { /* e.g. 2 of 3 generated */ });
socket.on("generation_completed", (data) => { /* Variants ready */ });
socket.on("evaluation_started", (data) => { /* Vision re-evaluating variants */ });
socket.on("evaluation_completed", (data) => { /* Ranks ready */ });
socket.on("best_variant_selected", (data) => { /* Highlight best variant */ });
socket.on("session_completed", (data) => { /* Show before/after comparison */ });
socket.on("error", (err) => { /* Show error message */ });
```

---

## 6. Standard API Response Formats

### Success Response:
```json
{
  "success": true,
  "data": {
    "sessionId": "b8a96489-0be0-42cf-bb9a-cb76766d6a2f",
    "status": "completed"
  }
}
```

### Error Response:
```json
{
  "success": false,
  "error": {
    "code": "LOW_CONFIDENCE",
    "message": "I couldn't confidently analyze this image. Please upload a clearer photo.",
    "retryable": false
  }
}
```
