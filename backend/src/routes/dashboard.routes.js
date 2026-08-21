import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/stats', dashboardController.getStats);
router.get('/recent-sessions', dashboardController.getRecentSessions);
router.get('/improvement', dashboardController.getImprovement);
router.get('/progress', dashboardController.getUserProgress);

export default router;
