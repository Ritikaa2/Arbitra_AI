import { ZodError } from 'zod';
import multer from 'multer';
import { errorResponse, AppError } from '../utils/response.js';
import { logger } from '../utils/logger.js';

export const notFoundHandler = (req, res, next) => {
  return errorResponse(
    res,
    `Resource not found: [${req.method}] ${req.originalUrl}`,
    'NOT_FOUND',
    404
  );
};

export const errorHandler = (err, req, res, next) => {
  logger.error(`Error on [${req.method}] ${req.originalUrl}:`, err);

  // AppError (Custom operational error)
  if (err instanceof AppError) {
    return errorResponse(
      res,
      err.message,
      err.code,
      err.statusCode,
      err.retryable,
      err.details
    );
  }

  // Zod Validation Error
  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
    return errorResponse(
      res,
      `Validation failed: ${formattedErrors}`,
      'VALIDATION_ERROR',
      400,
      false,
      err.errors
    );
  }

  // Multer Upload Error
  if (err instanceof multer.MulterError) {
    let code = 'UPLOAD_ERROR';
    let message = err.message;
    if (err.code === 'LIMIT_FILE_SIZE') {
      code = 'FILE_TOO_LARGE';
      message = 'Uploaded file exceeds the maximum allowed size limit';
    }
    return errorResponse(res, message, code, 400, false);
  }

  // JSON Body Parse Syntax Error
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return errorResponse(res, 'Invalid JSON body format in request', 'BAD_REQUEST', 400, false);
  }

  // Generic Unhandled Error
  const isProd = process.env.NODE_ENV === 'production';
  return errorResponse(
    res,
    isProd ? 'An internal server error occurred' : err.message || 'Internal server error',
    'INTERNAL_SERVER_ERROR',
    500,
    false,
    isProd ? null : err.stack
  );
};
