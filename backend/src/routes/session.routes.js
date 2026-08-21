import { Router } from 'express';
import { sessionController } from '../controllers/session.controller.js';
import { optionalAuthenticate } from '../middleware/auth.middleware.js';
import { uploadImage } from '../middleware/upload.middleware.js';

const router = Router();

router.use(optionalAuthenticate);

// Overview Stats (Before :id routes)
router.get('/stats/overview', sessionController.getStatsOverview);

// Session CRUD
router.get('/', sessionController.getAllSessions);
router.post('/', sessionController.createSession);
router.get('/:id', sessionController.getSessionById);
router.delete('/:id', sessionController.deleteSession);
router.post('/:id/complete', sessionController.completeSession);

// Session Attempt (Capture/Upload photo analysis)
router.post('/:sessionId/attempt', uploadImage.single('photo'), sessionController.submitAttempt);

// Favorite toggle
router.patch('/:sessionId/favorite', sessionController.toggleFavorite);

export default router;
