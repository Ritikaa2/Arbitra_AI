import { Server } from 'socket.io';
import { logger } from './utils/logger.js';
import { config } from './config/env.js';

let io = null;

export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: [config.frontendUrl, 'http://localhost:3000', 'http://localhost:5173', '*'],
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    logger.info(`Socket client connected: ${socket.id}`);

    // Join session-specific room
    socket.on('join_session', (sessionId) => {
      if (sessionId) {
        socket.join(`session_${sessionId}`);
        logger.info(`Socket ${socket.id} joined room session_${sessionId}`);
        socket.emit('joined_session', { sessionId, status: 'connected' });
      }
    });

    // Leave session room
    socket.on('leave_session', (sessionId) => {
      if (sessionId) {
        socket.leave(`session_${sessionId}`);
        logger.info(`Socket ${socket.id} left room session_${sessionId}`);
      }
    });

    // Join user-specific room
    socket.on('join_user', (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
        logger.info(`Socket ${socket.id} joined user_${userId}`);
      }
    });

    socket.on('disconnect', (reason) => {
      logger.info(`Socket ${socket.id} disconnected: ${reason}`);
    });
  });

  return io;
};

export const getIO = () => {
  return io;
};

/**
 * Emit event to all clients in a session room
 */
export const emitToSession = (sessionId, eventName, data) => {
  if (io && sessionId) {
    io.to(`session_${sessionId}`).emit(eventName, data);
    logger.debug(`Socket emitted '${eventName}' to session_${sessionId}`);
  }
};

/**
 * Emit event to a specific user
 */
export const emitToUser = (userId, eventName, data) => {
  if (io && userId) {
    io.to(`user_${userId}`).emit(eventName, data);
    logger.debug(`Socket emitted '${eventName}' to user_${userId}`);
  }
};
