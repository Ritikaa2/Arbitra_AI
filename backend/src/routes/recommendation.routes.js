import { Router } from 'express';
import { recommendationController } from '../controllers/recommendation.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/sessions/:sessionId/recommendations', recommendationController.generateRecommendations);
router.get('/sessions/:sessionId/recommendations', recommendationController.getSessionRecommendations);
router.post('/recommendations/:id/accept', recommendationController.acceptRecommendation);
router.post('/recommendations/:id/reject', recommendationController.rejectRecommendation);

export default router;
