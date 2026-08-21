import { Worker } from 'bullmq';
import { redis, getRedisStatus } from '../config/redis.js';
import { logger } from '../utils/logger.js';

export async function processCleanupJob(jobData) {
  logger.info('Running routine cleanup worker');
  return { cleaned: true };
}

export function startCleanupWorker() {
  if (!getRedisStatus()) return null;

  try {
    return new Worker(
      'cleanupQueue',
      async (job) => {
        return await processCleanupJob(job.data);
      },
      { connection: redis }
    );
  } catch (err) {
    logger.warn(`Could not start Cleanup Worker: ${err.message}`);
    return null;
  }
}
