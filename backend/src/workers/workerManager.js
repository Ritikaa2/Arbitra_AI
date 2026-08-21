import { startAnalysisWorker } from './analysis.worker.js';
import { startGenerationWorker } from './generation.worker.js';
import { startEvaluationWorker } from './evaluation.worker.js';
import { startCleanupWorker } from './cleanup.worker.js';
import { logger } from '../utils/logger.js';

let workers = [];

export function initializeWorkers() {
  logger.info('Initializing BullMQ Background Workers...');

  const analysisWorker = startAnalysisWorker();
  const generationWorker = startGenerationWorker();
  const evaluationWorker = startEvaluationWorker();
  const cleanupWorker = startCleanupWorker();

  workers = [analysisWorker, generationWorker, evaluationWorker, cleanupWorker].filter(Boolean);

  if (workers.length > 0) {
    logger.info(`Successfully started ${workers.length} BullMQ workers`);
  } else {
    logger.info('Redis not connected; direct asynchronous processing runner active.');
  }

  return workers;
}

export async function shutdownWorkers() {
  logger.info('Shutting down background workers...');
  for (const worker of workers) {
    if (worker) await worker.close();
  }
}
