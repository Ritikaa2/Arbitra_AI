import { Router } from 'express';
import { analysisController } from '../controllers/analysis.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/photos/:photoId/analyze', analysisController.analyzePhoto);
router.get('/photos/:photoId/analysis', analysisController.getPhotoAnalysis);
router.get('/sessions/:sessionId/analysis', analysisController.getSessionAnalysis);

export default router;
