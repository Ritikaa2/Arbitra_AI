import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../utils/response.js';
import { logger } from '../utils/logger.js';

export const recommendationService = {
  /**
   * Generate recommendations for a session based on latest pose analysis
   */
  generateSessionRecommendations: async (sessionId, userId) => {
    // 1. Get latest pose analysis
    const { data: latestAnalysis, error: analysisErr } = await supabaseAdmin
      .from('pose_analyses')
      .select('*, coaching_sessions(*)')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false })
      .maybeSingle();

    if (analysisErr || !latestAnalysis) {
      throw new AppError('No pose analysis found for this session to generate recommendations', 'ANALYSIS_NOT_FOUND', 400);
    }

    if (latestAnalysis.coaching_sessions?.user_id !== userId) {
      throw new AppError('Unauthorized access to session', 'FORBIDDEN', 403);
    }

    const issues = latestAnalysis.detected_issues || [];
    const recommendations = issues.map((issue) => ({
      session_id: sessionId,
      pose_analysis_id: latestAnalysis.id,
      priority: issue.severity || 'medium',
      category: issue.category || 'posture',
      title: `Optimize ${issue.category.replace('_', ' ')}`,
      instruction: issue.suggestion || 'Improve posture and body positioning.',
      detailed_instruction: `${issue.issue}. ${issue.suggestion}`,
      reason: 'Enhances overall presence and confidence for your chosen scenario.',
      confidence: latestAnalysis.confidence || 0.9,
      target_landmarks: { target: 'adjusted' },
      status: 'pending',
    }));

    const savedRecs = [];
    for (const rec of recommendations) {
      const { data: inserted, error: insErr } = await supabaseAdmin
        .from('pose_recommendations')
        .insert(rec)
        .select()
        .single();
      if (!insErr && inserted) savedRecs.push(inserted);
    }

    await supabaseAdmin
      .from('coaching_sessions')
      .update({ status: 'recommendation_ready', current_step: 'recommendations_generated' })
      .eq('id', sessionId);

    return savedRecs;
  },

  /**
   * List recommendations for a session
   */
  getSessionRecommendations: async (sessionId) => {
    const { data, error } = await supabaseAdmin
      .from('pose_recommendations')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false });

    if (error) throw new AppError('Failed to fetch recommendations', 'DB_ERROR', 500);
    return data || [];
  },

  /**
   * Accept recommendation
   */
  acceptRecommendation: async (recommendationId, userId) => {
    const { data, error } = await supabaseAdmin
      .from('pose_recommendations')
      .update({ status: 'accepted' })
      .eq('id', recommendationId)
      .select()
      .single();

    if (error || !data) {
      throw new AppError('Recommendation not found', 'NOT_FOUND', 404);
    }

    return data;
  },

  /**
   * Reject recommendation
   */
  rejectRecommendation: async (recommendationId, userId) => {
    const { data, error } = await supabaseAdmin
      .from('pose_recommendations')
      .update({ status: 'rejected' })
      .eq('id', recommendationId)
      .select()
      .single();

    if (error || !data) {
      throw new AppError('Recommendation not found', 'NOT_FOUND', 404);
    }

    return data;
  },
};
