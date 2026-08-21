import { Worker } from 'bullmq';
import { redis, getRedisStatus } from '../config/redis.js';
import { imageEvaluationService } from '../services/imageEvaluation.service.js';
import { logger } from '../utils/logger.js';

export async function processEvaluationJob(jobData) {
  const { generationId, userId } = jobData;
  logger.info(`Worker evaluating generated image ${generationId}`);
  return await imageEvaluationService.evaluateGeneratedImage(generationId, userId);
}

export function startEvaluationWorker() {
  if (!getRedisStatus()) return null;

  try {
    const worker = new Worker(
      'imageEvaluationQueue',
      async (job) => {
        return await processEvaluationJob(job.data);
      },
      { connection: redis, concurrency: 3 }
    );

    return worker;
  } catch (err) {
    logger.warn(`Could not start Evaluation Worker: ${err.message}`);
    return null;
  }
}
