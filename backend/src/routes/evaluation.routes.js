import { Router } from 'express';
import { evaluationController } from '../controllers/evaluation.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/generations/:id/evaluate', evaluationController.evaluateGeneration);
router.get('/generations/:id/evaluation', evaluationController.getEvaluation);

export default router;
