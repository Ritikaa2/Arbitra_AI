import { Router } from 'express';
import authRoutes from './auth.routes.js';
import scenarioRoutes from './scenario.routes.js';
import sessionRoutes from './session.routes.js';
import voiceRoutes from './voice.routes.js';
import photoRoutes from './photo.routes.js';
import analysisRoutes from './analysis.routes.js';
import recommendationRoutes from './recommendation.routes.js';
import generationRoutes from './generation.routes.js';
import evaluationRoutes from './evaluation.routes.js';
import comparisonRoutes from './comparison.routes.js';
import downloadRoutes from './download.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import historyRoutes from './history.routes.js';
import goalRoutes from './goal.routes.js';
import { dashboardController } from '../controllers/dashboard.controller.js';
import { optionalAuthenticate } from '../middleware/auth.middleware.js';

const router = Router();

// Health Check
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'VocalPersona AI Backend',
    version: '1.0.0',
  });
});

// Domain Routes
router.use('/auth', authRoutes);
router.use('/scenarios', scenarioRoutes);
router.use('/sessions', sessionRoutes);
router.use('/voice', voiceRoutes);
router.use('/photos', photoRoutes);
router.use('/goals', goalRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/history', historyRoutes);

// Direct nested / resource routes
router.use('/', voiceRoutes);
router.use('/', photoRoutes);
router.use('/', analysisRoutes);
router.use('/', recommendationRoutes);
router.use('/', generationRoutes);
router.use('/', evaluationRoutes);
router.use('/', comparisonRoutes);
router.use('/', downloadRoutes);

// Direct User Progress Alias
router.get('/user/progress', optionalAuthenticate, dashboardController.getUserProgress);

export default router;
