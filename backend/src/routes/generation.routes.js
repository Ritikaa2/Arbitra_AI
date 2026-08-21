import { Router } from 'express';
import { generationController } from '../controllers/generation.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { generationLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/sessions/:sessionId/generate', generationLimiter, generationController.generateVariants);
router.get('/sessions/:sessionId/generations', generationController.getSessionGenerations);
router.get('/generations/:id', generationController.getGenerationById);
router.post('/generations/:id/retry', generationLimiter, generationController.retryGeneration);
router.delete('/generations/:id', generationController.deleteGeneration);

export default router;
