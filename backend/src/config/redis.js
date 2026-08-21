import Redis from 'ioredis';
import { config } from './env.js';
import { logger } from '../utils/logger.js';

let redisClient = null;
let isRedisAvailable = false;

export const getRedisClient = () => {
  if (redisClient) return redisClient;

  // In test mode without explicitly configured test redis, keep offline
  if (process.env.NODE_ENV === 'test' && !process.env.TEST_REDIS_URL) {
    isRedisAvailable = false;
    return null;
  }

  try {
    const redisUrl = config.redis.url || 'redis://127.0.0.1:6379';
    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 1,
      enableReadyCheck: false,
      retryStrategy: (times) => {
        if (times > 2) {
          return null; // Stop retrying
        }
        return 500;
      },
      lazyConnect: true,
    });

    redisClient.on('connect', () => {
      isRedisAvailable = true;
      logger.info('Connected to Redis server successfully');
    });

    redisClient.on('error', (err) => {
      isRedisAvailable = false;
    });

    redisClient.connect().catch((err) => {
      isRedisAvailable = false;
    });
  } catch (error) {
    isRedisAvailable = false;
  }

  return redisClient;
};

export const getRedisStatus = () => isRedisAvailable;

export const redis = getRedisClient();
