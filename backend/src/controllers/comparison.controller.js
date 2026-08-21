import { comparisonService } from '../services/comparison.service.js';
import { successResponse } from '../utils/response.js';

export const comparisonController = {
  computeComparison: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;
      const comparison = await comparisonService.computeSessionComparison(sessionId, userId);
      return successResponse(res, comparison, 200);
    } catch (err) {
      next(err);
    }
  },

  getSessionComparison: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const comparison = await comparisonService.getSessionComparison(sessionId);
      return successResponse(res, comparison, 200);
    } catch (err) {
      next(err);
    }
  },
};
