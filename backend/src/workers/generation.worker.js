import { Worker } from 'bullmq';
import { redis, getRedisStatus } from '../config/redis.js';
import { imageGenerationService } from '../services/imageGeneration.service.js';
import { logger } from '../utils/logger.js';
import { emitToSession } from '../socket.js';

export async function processGenerationJob(jobData) {
  const { sessionId, userId } = jobData;
  logger.info(`Worker processing 3-variant image generation for session ${sessionId}`);

  try {
    const result = await imageGenerationService.generateSessionVariants({ sessionId, userId });
    return result;
  } catch (error) {
    logger.error(`Generation worker error for session ${sessionId}:`, error);
    emitToSession(sessionId, 'generation_failed', {
      sessionId,
      code: error.code || 'GENERATION_WORKER_ERROR',
      message: error.message,
    });
    throw error;
  }
}

export function startGenerationWorker() {
  if (!getRedisStatus()) return null;

  try {
    const worker = new Worker(
      'imageGenerationQueue',
      async (job) => {
        return await processGenerationJob(job.data);
      },
      { connection: redis, concurrency: 2 }
    );

    worker.on('completed', (job) => {
      logger.info(`Image generation job ${job.id} completed`);
    });

    worker.on('failed', (job, err) => {
      logger.error(`Image generation job ${job?.id} failed:`, err);
    });

    return worker;
  } catch (err) {
    logger.warn(`Could not start Generation Worker: ${err.message}`);
    return null;
  }
}
