import { Router } from 'express';
import { photoController, capturePhotoSchema } from '../controllers/photo.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { uploadImage } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/sessions/:sessionId/photos', uploadImage.single('photo'), photoController.uploadPhoto);
router.post('/sessions/:sessionId/photos/capture', validate({ body: capturePhotoSchema }), photoController.capturePhoto);
router.get('/sessions/:sessionId/photos', photoController.getSessionPhotos);
router.delete('/photos/:photoId', photoController.deletePhoto);

export default router;
