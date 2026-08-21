/**
 * Standard API Response Formatter for VocalPersona AI
 */

export const successResponse = (res, data = {}, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
    ...(typeof data === 'object' && !Array.isArray(data) ? data : {}),
  });
};

export const errorResponse = (
  res,
  message = 'An unexpected error occurred',
  code = 'INTERNAL_SERVER_ERROR',
  statusCode = 500,
  retryable = false,
  details = null
) => {
  const errorMsg = typeof message === 'string' ? message : (message?.message || 'An error occurred');

  return res.status(statusCode).json({
    success: false,
    message: errorMsg,
    error: errorMsg, // String so frontend React components rendering `{error}` never crash!
    code,
    retryable,
    errorObj: {
      code,
      message: errorMsg,
      retryable,
    },
    ...(details && process.env.NODE_ENV !== 'production' ? { details } : {}),
  });
};

export class AppError extends Error {
  constructor(message, code = 'INTERNAL_ERROR', statusCode = 500, retryable = false, details = null) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.retryable = retryable;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}
