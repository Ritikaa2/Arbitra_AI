import { visionService } from '../services/vision.service.js';
import { successResponse } from '../utils/response.js';

export const analysisController = {
  analyzePhoto: async (req, res, next) => {
    try {
      const { photoId } = req.params;
      const { sessionId } = req.query;
      const userId = req.user.id;

      const analysis = await visionService.analyzePhoto({
        photoId,
        sessionId,
        userId,
      });

      return successResponse(res, analysis, 200);
    } catch (err) {
      next(err);
    }
  },

  getPhotoAnalysis: async (req, res, next) => {
    try {
      const { photoId } = req.params;
      const userId = req.user.id;
      const analysis = await visionService.getPhotoAnalysis(photoId, userId);
      return successResponse(res, analysis, 200);
    } catch (err) {
      next(err);
    }
  },

  getSessionAnalysis: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;
      const analyses = await visionService.getSessionAnalysis(sessionId, userId);
      return successResponse(res, analyses, 200);
    } catch (err) {
      next(err);
    }
  },
};
