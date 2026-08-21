import { Worker } from 'bullmq';
import { redis, getRedisStatus } from '../config/redis.js';
import { visionService } from '../services/vision.service.js';
import { logger } from '../utils/logger.js';
import { emitToSession } from '../socket.js';

export async function processAnalysisJob(jobData) {
  const { photoId, sessionId, userId } = jobData;
  logger.info(`Worker processing photo analysis for photo ${photoId}, session ${sessionId}`);

  try {
    emitToSession(sessionId, 'analysis_started', { sessionId, photoId });
    const analysis = await visionService.analyzePhoto({ photoId, sessionId, userId });
    emitToSession(sessionId, 'analysis_completed', { sessionId, photoId, analysis });
    return analysis;
  } catch (error) {
    logger.error(`Analysis worker error for photo ${photoId}:`, error);
    emitToSession(sessionId, 'error', {
      sessionId,
      code: error.code || 'ANALYSIS_WORKER_ERROR',
      message: error.message,
    });
    throw error;
  }
}

export function startAnalysisWorker() {
  if (!getRedisStatus()) return null;

  try {
    const worker = new Worker(
      'photoAnalysisQueue',
      async (job) => {
        return await processAnalysisJob(job.data);
      },
      { connection: redis, concurrency: 3 }
    );

    worker.on('completed', (job) => {
      logger.info(`Photo analysis job ${job.id} completed successfully`);
    });

    worker.on('failed', (job, err) => {
      logger.error(`Photo analysis job ${job?.id} failed:`, err);
    });

    return worker;
  } catch (err) {
    logger.warn(`Could not start Analysis Worker: ${err.message}`);
    return null;
  }
}
