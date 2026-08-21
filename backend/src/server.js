import http from 'http';
import app from './app.js';
import { config } from './config/env.js';
import { initializeSocket } from './socket.js';
import { ensureStorageBuckets } from './config/supabase.js';
import { initializeWorkers, shutdownWorkers } from './workers/workerManager.js';
import { logger } from './utils/logger.js';

const server = http.createServer(app);

// Attach Socket.IO
const io = initializeSocket(server);

const PORT = config.port || 5000;

async function startServer() {
  try {
    // 1. Verify and ensure Supabase Storage Buckets
    logger.info('Verifying Supabase Storage buckets...');
    await ensureStorageBuckets();

    // 2. Initialize BullMQ background workers
    initializeWorkers();

    // 3. Start HTTP server
    server.listen(PORT, () => {
      logger.info(`=======================================================`);
      logger.info(`  🚀 VocalPersona AI Backend is RUNNING on port ${PORT}`);
      logger.info(`  🌐 Environment: ${config.nodeEnv}`);
      logger.info(`  🔗 Health Check: http://localhost:${PORT}/api/health`);
      logger.info(`  ⚡ Socket.IO real-time engine active`);
      logger.info(`=======================================================`);
    });
  } catch (error) {
    logger.error('Failed to start VocalPersona AI server:', error);
    process.exit(1);
  }
}

// Graceful Shutdown
const handleShutdown = async (signal) => {
  logger.info(`Received ${signal}. Gracefully shutting down VocalPersona AI backend...`);
  try {
    await shutdownWorkers();
    server.close(() => {
      logger.info('HTTP server closed cleanly.');
      process.exit(0);
    });
  } catch (err) {
    logger.error('Error during shutdown:', err);
    process.exit(1);
  }
};

process.on('SIGINT', () => handleShutdown('SIGINT'));
process.on('SIGTERM', () => handleShutdown('SIGTERM'));

startServer();

export { server, app, io };
