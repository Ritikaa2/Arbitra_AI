import { supabaseAdmin } from '../config/supabase.js';
import { successResponse, AppError } from '../utils/response.js';

export const historyController = {
  getHistory: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { limit = 20, offset = 0 } = req.query;

      const { data, count, error } = await supabaseAdmin
        .from('coaching_sessions')
        .select(`
          *,
          scenarios(id, name, icon),
          photo_assets(id, public_url, type),
          comparison_results(id, original_score, generated_score, improvement_score),
          recommended_variants(id, score, selected, generated_images(image_url, thumbnail_url))
        `, { count: 'exact' })
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (error) throw new AppError('Failed to fetch session history', 'DB_ERROR', 500);

      return successResponse(
        res,
        {
          total: count || 0,
          limit: Number(limit),
          offset: Number(offset),
          sessions: data || [],
        },
        200
      );
    } catch (err) {
      next(err);
    }
  },

  getHistorySessionById: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;

      const { data, error } = await supabaseAdmin
        .from('coaching_sessions')
        .select(`
          *,
          scenarios(*),
          photo_assets(*),
          pose_analyses(*),
          pose_recommendations(*),
          generated_images(*, generated_image_evaluations(*), recommended_variants(*)),
          comparison_results(*),
          session_attempts(*),
          coaching_feedback(*),
          voice_inputs(*)
        `)
        .eq('id', sessionId)
        .single();

      if (error || !data) throw new AppError('History session not found', 'NOT_FOUND', 404);
      if (data.user_id !== userId) throw new AppError('Unauthorized access to session history', 'FORBIDDEN', 403);

      return successResponse(res, data, 200);
    } catch (err) {
      next(err);
    }
  },
};
