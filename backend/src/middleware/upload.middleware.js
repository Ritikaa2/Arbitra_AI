import multer from 'multer';
import sharp from 'sharp';
import { config } from '../config/env.js';
import { AppError } from '../utils/response.js';
import { logger } from '../utils/logger.js';

// Memory storage for processing & direct Supabase upload
const storage = multer.memoryStorage();

// Image file filter
const imageFileFilter = (req, file, cb) => {
  if (config.uploads.allowedImageMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        `Invalid file type '${file.mimetype}'. Supported formats: JPEG, PNG, WebP.`,
        'INVALID_FILE_TYPE',
        400
      ),
      false
    );
  }
};

// Audio file filter
const audioFileFilter = (req, file, cb) => {
  if (config.uploads.allowedAudioMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        `Invalid audio format '${file.mimetype}'. Supported formats: WAV, MP3, WebM, OGG, M4A.`,
        'INVALID_AUDIO_TYPE',
        400
      ),
      false
    );
  }
};

// Multer upload instances
export const uploadImage = multer({
  storage,
  limits: {
    fileSize: config.uploads.maxSizeMb * 1024 * 1024,
  },
  fileFilter: imageFileFilter,
});

export const uploadAudio = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB for voice recordings
  },
  fileFilter: audioFileFilter,
});

/**
 * Validates that an image buffer is intact, readable, and extracts dimensions
 */
export async function validateImageBuffer(buffer) {
  try {
    if (!buffer || buffer.length === 0) {
      throw new AppError('Empty image payload received', 'EMPTY_IMAGE', 400);
    }

    const metadata = await sharp(buffer).metadata();

    if (!metadata.width || !metadata.height) {
      throw new AppError('Unable to extract image dimensions. Image may be corrupted.', 'CORRUPTED_IMAGE', 400);
    }

    if (metadata.width < 100 || metadata.height < 100) {
      throw new AppError('Image resolution is too low. Minimum dimension required is 100x100 pixels.', 'IMAGE_TOO_SMALL', 400);
    }

    return {
      width: metadata.width,
      height: metadata.height,
      format: metadata.format,
      channels: metadata.channels,
      sizeBytes: buffer.length,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    logger.warn('Corrupted or unreadable image upload:', error.message);
    throw new AppError('Uploaded file is corrupted or not a valid image', 'CORRUPTED_IMAGE', 400);
  }
}

/**
 * Generates an optimized thumbnail buffer from an image
 */
export async function generateThumbnail(buffer, width = 300, height = 300) {
  try {
    return await sharp(buffer)
      .resize(width, height, { fit: 'cover', position: 'center' })
      .webp({ quality: 80 })
      .toBuffer();
  } catch (err) {
    logger.warn('Thumbnail generation failed, continuing with original:', err.message);
    return buffer;
  }
}
