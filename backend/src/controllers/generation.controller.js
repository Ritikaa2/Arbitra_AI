import { imageGenerationService } from '../services/imageGeneration.service.js';
import { addJob } from '../queues/queueManager.js';
import { successResponse } from '../utils/response.js';

export const generationController = {
  generateVariants: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;
      const { sync = false } = req.query;

      if (sync === 'true') {
        // Synchronous generation for testing or direct response
        const result = await imageGenerationService.generateSessionVariants({ sessionId, userId });
        return successResponse(res, result, 201);
      }

      // Queue background job
      const jobInfo = await addJob(
        'imageGenerationQueue',
        `generate_variants_${sessionId}`,
        { sessionId, userId },
        async (data) => {
          await imageGenerationService.generateSessionVariants(data);
        }
      );

      return successResponse(
        res,
        {
          sessionId,
          status: 'queued',
          message: 'Generating 3 improved portrait variations with identity preservation.',
          jobId: jobInfo.jobId,
        },
        202
      );
    } catch (err) {
      next(err);
    }
  },

  getSessionGenerations: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const generations = await imageGenerationService.getSessionGenerations(sessionId);
      return successResponse(res, generations, 200);
    } catch (err) {
      next(err);
    }
  },

  getGenerationById: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const generation = await imageGenerationService.getGenerationById(id, userId);
      return successResponse(res, generation, 200);
    } catch (err) {
      next(err);
    }
  },

  retryGeneration: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updated = await imageGenerationService.retryGeneration(id, userId);
      return successResponse(res, updated, 200);
    } catch (err) {
      next(err);
    }
  },

  deleteGeneration: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const result = await imageGenerationService.deleteGeneration(id, userId);
      return successResponse(res, result, 200);
    } catch (err) {
      next(err);
    }
  },
};
