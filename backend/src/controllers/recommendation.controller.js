import { recommendationService } from '../services/recommendation.service.js';
import { successResponse } from '../utils/response.js';

export const recommendationController = {
  generateRecommendations: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;
      const recs = await recommendationService.generateSessionRecommendations(sessionId, userId);
      return successResponse(res, recs, 201);
    } catch (err) {
      next(err);
    }
  },

  getSessionRecommendations: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const recs = await recommendationService.getSessionRecommendations(sessionId);
      return successResponse(res, recs, 200);
    } catch (err) {
      next(err);
    }
  },

  acceptRecommendation: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const rec = await recommendationService.acceptRecommendation(id, userId);
      return successResponse(res, rec, 200);
    } catch (err) {
      next(err);
    }
  },

  rejectRecommendation: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const rec = await recommendationService.rejectRecommendation(id, userId);
      return successResponse(res, rec, 200);
    } catch (err) {
      next(err);
    }
  },
};
