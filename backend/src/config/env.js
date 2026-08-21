import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend directory or project root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  supabase: {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  },

  redis: {
    url: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  },

  ai: {
    confidenceThreshold: parseFloat(process.env.AI_CONFIDENCE_THRESHOLD || '0.60'),
    maxGenerationVariants: parseInt(process.env.MAX_GENERATION_VARIANTS || '3', 10),

    vision: {
      apiKey: process.env.VISION_API_KEY || process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY || '',
      model: process.env.VISION_MODEL || 'gpt-4o',
    },

    stt: {
      apiKey: process.env.STT_API_KEY || process.env.OPENAI_API_KEY || process.env.GROQ_API_KEY || '',
      model: process.env.STT_MODEL || 'whisper-1',
    },

    tts: {
      apiKey: process.env.TTS_API_KEY || process.env.OPENAI_API_KEY || process.env.ELEVENLABS_API_KEY || '',
      model: process.env.TTS_MODEL || 'tts-1',
    },

    imageGen: {
      apiKey: process.env.IMAGE_GENERATION_API_KEY || process.env.OPENAI_API_KEY || '',
      model: process.env.IMAGE_GENERATION_MODEL || 'dall-e-3',
      fallbackApiKey: process.env.FALLBACK_IMAGE_API_KEY || '',
      fallbackModel: process.env.FALLBACK_IMAGE_MODEL || 'dall-e-2',
    },
  },

  uploads: {
    maxSizeMb: parseInt(process.env.MAX_UPLOAD_SIZE_MB || '10', 10),
    allowedImageMimes: ['image/jpeg', 'image/png', 'image/webp'],
    allowedAudioMimes: [
      'audio/wav',
      'audio/wave',
      'audio/x-wav',
      'audio/mpeg',
      'audio/mp3',
      'audio/webm',
      'audio/ogg',
      'audio/mp4',
      'audio/m4a',
      'audio/x-m4a'
    ],
  },
};
