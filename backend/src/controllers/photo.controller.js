import { storageService } from '../services/storage.service.js';
import { supabaseAdmin, STORAGE_BUCKETS, deleteFromStorage } from '../config/supabase.js';
import { validateImageBuffer } from '../middleware/upload.middleware.js';
import { successResponse, AppError } from '../utils/response.js';
import { z } from 'zod';

export const capturePhotoSchema = z.object({
  imageBase64: z.string().min(1, 'Base64 image data is required'),
  mimeType: z.string().optional().default('image/jpeg'),
});

export const photoController = {
  uploadPhoto: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;

      if (!req.file) {
        throw new AppError('Photo file is required in multipart form data (key: photo or file)', 'FILE_MISSING', 400);
      }

      // Validate image integrity & get dimensions
      const metadata = await validateImageBuffer(req.file.buffer);

      const photoAsset = await storageService.uploadPhoto({
        userId,
        sessionId,
        buffer: req.file.buffer,
        mimeType: req.file.mimetype,
        width: metadata.width,
        height: metadata.height,
        type: 'original',
      });

      return successResponse(res, photoAsset, 201);
    } catch (err) {
      next(err);
    }
  },

  capturePhoto: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;
      const { imageBase64, mimeType = 'image/jpeg' } = req.body;

      // Strip data URL prefix if included
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
      const buffer = Buffer.from(cleanBase64, 'base64');

      const metadata = await validateImageBuffer(buffer);

      const photoAsset = await storageService.uploadPhoto({
        userId,
        sessionId,
        buffer,
        mimeType,
        width: metadata.width,
        height: metadata.height,
        type: 'original',
      });

      return successResponse(res, photoAsset, 201);
    } catch (err) {
      next(err);
    }
  },

  getSessionPhotos: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const { data, error } = await supabaseAdmin
        .from('photo_assets')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false });

      if (error) throw new AppError('Failed to retrieve session photos', 'DB_ERROR', 500);
      return successResponse(res, data || [], 200);
    } catch (err) {
      next(err);
    }
  },

  deletePhoto: async (req, res, next) => {
    try {
      const { photoId } = req.params;
      const userId = req.user.id;

      const { data: photo, error: fetchErr } = await supabaseAdmin
        .from('photo_assets')
        .select('*')
        .eq('id', photoId)
        .single();

      if (fetchErr || !photo) throw new AppError('Photo not found', 'NOT_FOUND', 404);
      if (photo.user_id !== userId) throw new AppError('Unauthorized photo deletion', 'FORBIDDEN', 403);

      // Remove from storage bucket
      const bucket = photo.type === 'generated' ? STORAGE_BUCKETS.GENERATED_PHOTOS : STORAGE_BUCKETS.ORIGINAL_PHOTOS;
      if (photo.storage_path) {
        await deleteFromStorage(bucket, photo.storage_path).catch(() => {});
      }

      const { error: delErr } = await supabaseAdmin
        .from('photo_assets')
        .delete()
        .eq('id', photoId);

      if (delErr) throw new AppError('Failed to delete photo record', 'DB_ERROR', 500);

      return successResponse(res, { message: 'Photo deleted successfully', photoId }, 200);
    } catch (err) {
      next(err);
    }
  },
};
