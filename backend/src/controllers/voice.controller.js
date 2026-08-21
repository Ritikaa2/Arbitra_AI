import { voiceService } from '../services/voice.service.js';
import { successResponse, AppError } from '../utils/response.js';
import { z } from 'zod';

export const speakSchema = z.object({
  text: z.string().min(1, 'Text is required for TTS synthesis'),
  voice: z.string().optional(),
});

export const voiceController = {
  uploadSessionVoice: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;

      if (!req.file) {
        throw new AppError('Voice audio file is required in multipart form data (key: audio or file)', 'AUDIO_MISSING', 400);
      }

      const result = await voiceService.processSessionVoice({
        sessionId,
        userId,
        audioBuffer: req.file.buffer,
        mimeType: req.file.mimetype || 'audio/wav',
        filename: req.file.originalname || 'voice_recording.wav',
      });

      return successResponse(res, result, 201);
    } catch (err) {
      next(err);
    }
  },

  transcribeAudio: async (req, res, next) => {
    try {
      if (!req.file) {
        throw new AppError('Audio file is required for transcription', 'AUDIO_MISSING', 400);
      }

      const result = await voiceService.transcribeStandalone({
        audioBuffer: req.file.buffer,
        mimeType: req.file.mimetype,
        filename: req.file.originalname,
      });

      return successResponse(res, result, 200);
    } catch (err) {
      next(err);
    }
  },

  speakText: async (req, res, next) => {
    try {
      const { text, voice } = req.body;
      const result = await voiceService.synthesizeSpeech({ text, voice });
      return successResponse(res, result, 200);
    } catch (err) {
      next(err);
    }
  },

  getSessionVoice: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const inputs = await voiceService.getSessionVoiceInputs(sessionId);
      return successResponse(res, inputs, 200);
    } catch (err) {
      next(err);
    }
  },
};
