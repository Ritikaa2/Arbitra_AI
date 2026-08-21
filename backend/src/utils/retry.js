/**
 * Robust retry utility with exponential backoff for AI service calls
 */

import { logger } from './logger.js';

export async function retryOperation(
  fn,
  options = {}
) {
  const {
    maxRetries = 2,
    initialDelayMs = 1000,
    backoffFactor = 2,
    operationName = 'Operation',
    shouldRetry = (err) => true
  } = options;

  let lastError;
  let delay = initialDelayMs;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
      if (attempt > maxRetries || !shouldRetry(error)) {
        logger.error(`${operationName} failed permanently after ${attempt} attempt(s):`, error);
        throw error;
      }

      logger.warn(
        `${operationName} failed on attempt ${attempt}/${maxRetries + 1}. Retrying in ${delay}ms... Error: ${error.message}`
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
      delay *= backoffFactor;
    }
  }

  throw lastError;
}
