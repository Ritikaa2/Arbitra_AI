import { imageEvaluationService } from '../services/imageEvaluation.service.js';
import { successResponse } from '../utils/response.js';

export const evaluationController = {
  evaluateGeneration: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const evaluation = await imageEvaluationService.evaluateGeneratedImage(id, userId);
      return successResponse(res, evaluation, 200);
    } catch (err) {
      next(err);
    }
  },

  getEvaluation: async (req, res, next) => {
    try {
      const { id } = req.params;
      const evaluation = await imageEvaluationService.getEvaluationByGenerationId(id);
      return successResponse(res, evaluation, 200);
    } catch (err) {
      next(err);
    }
  },
};
