import { Router } from 'express';
import { voiceController, speakSchema } from '../controllers/voice.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { uploadAudio } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

// Standalone voice endpoints
router.post('/transcribe', authenticate, uploadAudio.single('audio'), voiceController.transcribeAudio);
router.post('/speak', authenticate, validate({ body: speakSchema }), voiceController.speakText);

// Session-specific voice endpoints
router.post('/sessions/:sessionId/voice', authenticate, uploadAudio.single('audio'), voiceController.uploadSessionVoice);
router.get('/sessions/:sessionId/voice', authenticate, voiceController.getSessionVoice);

export default router;
