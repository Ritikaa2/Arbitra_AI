import rateLimit from 'express-rate-limit';
import { errorResponse } from '../utils/response.js';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'Too many requests from this IP. Please try again after 15 minutes.',
      'RATE_LIMIT_EXCEEDED',
      429
    );
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit auth attempts
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'Too many authentication requests. Please try again later.',
      'AUTH_RATE_LIMIT_EXCEEDED',
      429
    );
  },
});

export const generationLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit AI generation calls
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'AI generation rate limit exceeded. Please wait a moment before trying again.',
      'GENERATION_RATE_LIMIT_EXCEEDED',
      429
    );
  },
});
