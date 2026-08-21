import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';
import { config } from './env.js';
import { logger } from '../utils/logger.js';
import { AppError } from '../utils/response.js';

let supabaseClient = null;

export const getSupabaseAdmin = () => {
  if (supabaseClient) return supabaseClient;

  const supabaseUrl = config.supabase.url;
  const serviceRoleKey = config.supabase.serviceRoleKey || config.supabase.anonKey;

  if (!supabaseUrl || !serviceRoleKey) {
    logger.warn('Supabase URL or Service Role Key is missing in environment variables. Database operations may be restricted.');
  }

  try {
    supabaseClient = createClient(
      supabaseUrl || 'https://placeholder.supabase.co',
      serviceRoleKey || 'placeholder-key',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
        realtime: {
          transport: WebSocket,
        },
      }
    );
    logger.info('Supabase Admin client initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize Supabase client:', error);
    throw new AppError('Database connection initialization failed', 'DATABASE_INIT_ERROR', 500);
  }

  return supabaseClient;
};

export const supabaseAdmin = getSupabaseAdmin();

/**
 * Storage Buckets Names
 */
export const STORAGE_BUCKETS = {
  ORIGINAL_PHOTOS: 'original-photos',
  GENERATED_PHOTOS: 'generated-photos',
  VOICE_RECORDINGS: 'voice-recordings',
  THUMBNAILS: 'thumbnails',
};

/**
 * Upload a file buffer directly to Supabase Storage
 */
export async function uploadToStorage(bucket, storagePath, fileBuffer, mimeType) {
  try {
    const client = getSupabaseAdmin();
    const { data, error } = await client.storage
      .from(bucket)
      .upload(storagePath, fileBuffer, {
        contentType: mimeType,
        upsert: true,
      });

    if (error) {
      logger.error(`Failed to upload to storage bucket '${bucket}':`, error);
      throw new AppError(`Storage upload failed: ${error.message}`, 'STORAGE_UPLOAD_ERROR', 500, true);
    }

    return data;
  } catch (err) {
    if (err instanceof AppError) throw err;
    logger.error(`Error uploading to bucket ${bucket}:`, err);
    throw new AppError(`Storage upload error: ${err.message}`, 'STORAGE_UPLOAD_ERROR', 500, true);
  }
}

/**
 * Generate a secure signed URL for accessing private storage assets
 */
export async function getSignedDownloadUrl(bucket, storagePath, expiresInSeconds = 3600) {
  try {
    const client = getSupabaseAdmin();
    const { data, error } = await client.storage
      .from(bucket)
      .createSignedUrl(storagePath, expiresInSeconds);

    if (error) {
      logger.error(`Failed to create signed URL for '${bucket}/${storagePath}':`, error);
      throw new AppError(`Failed to generate signed download URL: ${error.message}`, 'STORAGE_URL_ERROR', 500);
    }

    return data.signedUrl;
  } catch (err) {
    if (err instanceof AppError) throw err;
    logger.error(`Error creating signed URL for ${bucket}/${storagePath}:`, err);
    throw new AppError(`Failed to generate download URL: ${err.message}`, 'STORAGE_URL_ERROR', 500);
  }
}

/**
 * Delete a file from Supabase storage
 */
export async function deleteFromStorage(bucket, storagePath) {
  try {
    const client = getSupabaseAdmin();
    const { data, error } = await client.storage
      .from(bucket)
      .remove([storagePath]);

    if (error) {
      logger.error(`Failed to delete from storage '${bucket}/${storagePath}':`, error);
      throw new AppError(`Storage delete failed: ${error.message}`, 'STORAGE_DELETE_ERROR', 500);
    }

    return data;
  } catch (err) {
    if (err instanceof AppError) throw err;
    logger.error(`Error deleting storage file:`, err);
    throw new AppError(`Storage deletion error: ${err.message}`, 'STORAGE_DELETE_ERROR', 500);
  }
}

/**
 * Ensure all required private buckets exist on Supabase
 */
export async function ensureStorageBuckets() {
  try {
    const client = getSupabaseAdmin();
    const { data: existingBuckets, error } = await client.storage.listBuckets();
    if (error) {
      logger.warn('Could not list storage buckets. Make sure service-role key has storage permissions:', error.message);
      return;
    }

    const existingNames = new Set((existingBuckets || []).map((b) => b.name));
    for (const bucketName of Object.values(STORAGE_BUCKETS)) {
      if (!existingNames.has(bucketName)) {
        logger.info(`Creating storage bucket: ${bucketName}`);
        await client.storage.createBucket(bucketName, {
          public: false,
          fileSizeLimit: 15 * 1024 * 1024,
        });
      }
    }
  } catch (err) {
    logger.warn('Storage bucket check skipped or failed gracefully:', err.message);
  }
}
