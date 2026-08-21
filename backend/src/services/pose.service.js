import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../utils/response.js';

export const poseService = {
  /**
   * Get pose landmarks and score breakdown
   */
  getPoseDetails: async (poseAnalysisId) => {
    const { data, error } = await supabaseAdmin
      .from('pose_analyses')
      .select('*')
      .eq('id', poseAnalysisId)
      .single();

    if (error || !data) {
      throw new AppError('Pose analysis not found', 'POSE_NOT_FOUND', 404);
    }

    return data;
  },
};
