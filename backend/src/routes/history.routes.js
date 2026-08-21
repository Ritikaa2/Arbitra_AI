import { Router } from 'express';
import { historyController } from '../controllers/history.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/', historyController.getHistory);
router.get('/:sessionId', historyController.getHistorySessionById);

export default router;
