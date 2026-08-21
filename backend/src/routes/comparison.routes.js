import { Router } from 'express';
import { comparisonController } from '../controllers/comparison.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/sessions/:sessionId/compare', comparisonController.computeComparison);
router.get('/sessions/:sessionId/comparison', comparisonController.getSessionComparison);

export default router;
