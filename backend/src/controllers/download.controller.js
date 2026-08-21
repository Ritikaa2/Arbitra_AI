import { storageService } from '../services/storage.service.js';
import { successResponse } from '../utils/response.js';

export const downloadController = {
  downloadPhoto: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const result = await storageService.getPhotoDownloadUrl({ photoId: id, userId });
      return successResponse(res, result, 200);
    } catch (err) {
      next(err);
    }
  },

  downloadGeneration: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const result = await storageService.getGeneratedImageDownloadUrl({ generationId: id, userId });
      return successResponse(res, result, 200);
    } catch (err) {
      next(err);
    }
  },
};
