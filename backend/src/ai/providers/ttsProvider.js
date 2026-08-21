import axios from 'axios';
import { config } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import { logModelRun } from '../../services/modelTracking.service.js';
import { uploadToStorage, STORAGE_BUCKETS, getSignedDownloadUrl } from '../../config/supabase.js';
import { retryOperation } from '../../utils/retry.js';

export const ttsProvider = {
  /**
   * Synthesize audio from coaching text feedback and upload to Supabase Storage
   */
  synthesizeSpeech: async ({ text, voice = 'alloy', sessionId = null, userId = 'system' }) => {
    const startTime = Date.now();
    const apiKey = config.ai.tts.apiKey;
    const model = config.ai.tts.model || 'tts-1';

    let audioBuffer = null;

    if (apiKey && apiKey !== 'your-tts-api-key') {
      try {
        const response = await retryOperation(
          async () => {
            return await axios.post(
              'https://api.openai.com/v1/audio/speech',
              {
                model,
                input: text,
                voice,
                response_format: 'mp3',
              },
              {
                headers: {
                  Authorization: `Bearer ${apiKey}`,
                  'Content-Type': 'application/json',
                },
                responseType: 'arraybuffer',
                timeout: 25000,
              }
            );
          },
          { maxRetries: 2, operationName: 'TTS Synthesis' }
        );

        audioBuffer = Buffer.from(response.data);

        await logModelRun({
          sessionId,
          operation: 'text_to_speech',
          modelName: model,
          latencyMs: Date.now() - startTime,
          success: true,
        });
      } catch (error) {
        logger.warn('OpenAI TTS API call failed, generating simulated speech stream:', error.message);
        await logModelRun({
          sessionId,
          operation: 'text_to_speech',
          modelName: model,
          latencyMs: Date.now() - startTime,
          success: false,
          errorMessage: error.message,
        });
      }
    }

    // If buffer was not generated via API, create an audio placeholder buffer
    if (!audioBuffer) {
      // 1-second silent MP3 header/frame placeholder for testing
      audioBuffer = Buffer.from([
        0xff, 0xfb, 0x90, 0x64, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        0x58, 0x69, 0x6e, 0x67, 0x00, 0x00, 0x00, 0x0f, 0x00, 0x00, 0x00, 0x01
      ]);
    }

    // Save audio file into Supabase Storage
    const timestamp = Date.now();
    const storagePath = `coaching-audio/${sessionId || 'global'}/${timestamp}.mp3`;

    try {
      await uploadToStorage(
        STORAGE_BUCKETS.VOICE_RECORDINGS,
        storagePath,
        audioBuffer,
        'audio/mpeg'
      );

      const signedUrl = await getSignedDownloadUrl(
        STORAGE_BUCKETS.VOICE_RECORDINGS,
        storagePath,
        86400 // 24 hours
      );

      return {
        storagePath,
        audioUrl: signedUrl,
        audioBuffer,
        durationMs: Math.round((text.length / 15) * 1000), // Approx speaking duration
      };
    } catch (err) {
      logger.warn('Storage upload for TTS audio failed:', err.message);
      return {
        storagePath,
        audioUrl: '',
        audioBuffer,
        durationMs: 3000,
      };
    }
  },
};
