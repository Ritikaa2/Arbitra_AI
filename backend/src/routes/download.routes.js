import { Router } from 'express';
import { downloadController } from '../controllers/download.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/photos/:id/download', downloadController.downloadPhoto);
router.get('/generations/:id/download', downloadController.downloadGeneration);

export default router;
