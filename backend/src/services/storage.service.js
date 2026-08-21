import {
  supabaseAdmin,
  STORAGE_BUCKETS,
  uploadToStorage,
  getSignedDownloadUrl,
  deleteFromStorage,
} from '../config/supabase.js';
import { AppError } from '../utils/response.js';
import { logger } from '../utils/logger.js';

export const storageService = {
  /**
   * Upload user photo to Supabase storage and create photo_assets record
   */
  uploadPhoto: async ({ userId, sessionId, buffer, mimeType, width, height, type = 'original' }) => {
    const timestamp = Date.now();
    const ext = mimeType.includes('png') ? 'png' : mimeType.includes('webp') ? 'webp' : 'jpg';
    const storagePath = `${userId}/${sessionId}/${type}_${timestamp}.${ext}`;

    const bucket = type === 'generated' ? STORAGE_BUCKETS.GENERATED_PHOTOS : STORAGE_BUCKETS.ORIGINAL_PHOTOS;

    await uploadToStorage(bucket, storagePath, buffer, mimeType);
    const signedUrl = await getSignedDownloadUrl(bucket, storagePath, 86400);

    const { data: photoAsset, error } = await supabaseAdmin
      .from('photo_assets')
      .insert({
        user_id: userId,
        session_id: sessionId,
        type,
        storage_path: storagePath,
        public_url: signedUrl,
        width,
        height,
        mime_type: mimeType,
        file_size: buffer.length,
      })
      .select()
      .single();

    if (error) {
      logger.error('Failed to create photo_assets record:', error);
      throw new AppError('Failed to record photo asset metadata', 'DB_ERROR', 500);
    }

    return photoAsset;
  },

  /**
   * Generate signed URL for a photo asset with strict user ownership validation
   */
  getPhotoDownloadUrl: async ({ photoId, userId }) => {
    const { data: photo, error } = await supabaseAdmin
      .from('photo_assets')
      .select('*')
      .eq('id', photoId)
      .single();

    if (error || !photo) {
      throw new AppError('Photo not found', 'PHOTO_NOT_FOUND', 404);
    }

    if (photo.user_id !== userId) {
      throw new AppError('You do not have permission to download this photo', 'FORBIDDEN', 403);
    }

    const bucket = photo.type === 'generated' ? STORAGE_BUCKETS.GENERATED_PHOTOS : STORAGE_BUCKETS.ORIGINAL_PHOTOS;
    const signedUrl = await getSignedDownloadUrl(bucket, photo.storage_path, 3600);

    return {
      id: photo.id,
      downloadUrl: signedUrl,
      fileName: photo.storage_path.split('/').pop(),
      mimeType: photo.mime_type,
      fileSize: photo.file_size,
    };
  },

  /**
   * Generate signed URL for a generated image variation with ownership validation
   */
  getGeneratedImageDownloadUrl: async ({ generationId, userId }) => {
    const { data: genImg, error } = await supabaseAdmin
      .from('generated_images')
      .select('*, coaching_sessions(user_id)')
      .eq('id', generationId)
      .single();

    if (error || !genImg) {
      throw new AppError('Generated image not found', 'GENERATION_NOT_FOUND', 404);
    }

    if (genImg.coaching_sessions?.user_id !== userId) {
      throw new AppError('You do not have permission to download this image', 'FORBIDDEN', 403);
    }

    const signedUrl = await getSignedDownloadUrl(
      STORAGE_BUCKETS.GENERATED_PHOTOS,
      genImg.storage_path,
      3600
    );

    return {
      id: genImg.id,
      downloadUrl: signedUrl,
      fileName: genImg.storage_path.split('/').pop(),
      mimeType: 'image/jpeg',
    };
  },
};
