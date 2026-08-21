/**
 * Structured Logger for VocalPersona AI
 */

const getTimestamp = () => new Date().toISOString();

export const logger = {
  info: (message, meta = {}) => {
    console.log(`[${getTimestamp()}] [INFO] ${message}`, Object.keys(meta).length ? JSON.stringify(meta) : '');
  },
  warn: (message, meta = {}) => {
    console.warn(`[${getTimestamp()}] [WARN] \x1b[33m${message}\x1b[0m`, Object.keys(meta).length ? JSON.stringify(meta) : '');
  },
  error: (message, error = null, meta = {}) => {
    console.error(
      `[${getTimestamp()}] [ERROR] \x1b[31m${message}\x1b[0m`,
      error ? (error.stack || error.message || error) : '',
      Object.keys(meta).length ? JSON.stringify(meta) : ''
    );
  },
  debug: (message, meta = {}) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(`[${getTimestamp()}] [DEBUG] \x1b[36m${message}\x1b[0m`, Object.keys(meta).length ? JSON.stringify(meta) : '');
    }
  }
};
