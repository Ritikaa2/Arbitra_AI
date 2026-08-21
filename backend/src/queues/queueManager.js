import { Queue } from 'bullmq';
import { redis, getRedisStatus } from '../config/redis.js';
import { logger } from '../utils/logger.js';

const queues = {};

const createQueue = (queueName) => {
  if (!redis || !getRedisStatus()) return null;

  try {
    const q = new Queue(queueName, {
      connection: redis,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: 100,
        removeOnFail: 50,
      },
    });

    q.on('error', () => {});

    return q;
  } catch (err) {
    return null;
  }
};

export const photoAnalysisQueue = createQueue('photoAnalysisQueue');
export const imageGenerationQueue = createQueue('imageGenerationQueue');
export const imageEvaluationQueue = createQueue('imageEvaluationQueue');
export const cleanupQueue = createQueue('cleanupQueue');

queues.photoAnalysisQueue = photoAnalysisQueue;
queues.imageGenerationQueue = imageGenerationQueue;
queues.imageEvaluationQueue = imageEvaluationQueue;
queues.cleanupQueue = cleanupQueue;

/**
 * Dispatch job to queue or execute in-process if Redis is offline
 */
export async function addJob(queueName, jobName, data, fallbackRunner = null) {
  const queue = queues[queueName];
  const isRedisUp = getRedisStatus();

  if (queue && isRedisUp) {
    try {
      const job = await queue.add(jobName, data);
      logger.info(`Job [${jobName}] added to queue [${queueName}] with ID: ${job.id}`);
      return { jobId: job.id, queued: true };
    } catch (err) {
      logger.warn(`Failed to add job to queue ${queueName}: ${err.message}. Running fallback...`);
    }
  }

  // Resilient in-process async execution
  if (fallbackRunner) {
    logger.info(`Executing job [${jobName}] asynchronously in background worker runner`);
    setTimeout(() => {
      fallbackRunner(data).catch((err) => {
        logger.error(`Error in async fallback runner for ${jobName}:`, err);
      });
    }, 50);
  }

  return { jobId: `direct_${Date.now()}`, queued: false };
}
