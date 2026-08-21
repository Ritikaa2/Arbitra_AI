import { supabaseAdmin } from '../config/supabase.js';
import { visionProvider } from '../ai/providers/visionProvider.js';
import { AppError } from '../utils/response.js';

export const imageEvaluationService = {
  /**
   * Evaluate a generated image
   */
  evaluateGeneratedImage: async (generationId, userId) => {
    const { data: genImg, error: genErr } = await supabaseAdmin
      .from('generated_images')
      .select('*, coaching_sessions(*)')
      .eq('id', generationId)
      .single();

    if (genErr || !genImg) throw new AppError('Generated image not found', 'NOT_FOUND', 404);
    if (genImg.coaching_sessions?.user_id !== userId) {
      throw new AppError('Unauthorized access', 'FORBIDDEN', 403);
    }

    const evaluation = await visionProvider.evaluateGeneratedImage({
      imageUrl: genImg.image_url,
      scenarioName: 'Portrait',
      userGoal: genImg.coaching_sessions?.goal_text || '',
      sessionId: genImg.session_id,
    });

    const { data: savedEval, error: evalErr } = await supabaseAdmin
      .from('generated_image_evaluations')
      .insert({
        generated_image_id: generationId,
        overall_score: evaluation.overall_score,
        pose_score: evaluation.pose_score,
        posture_score: evaluation.posture_score,
        framing_score: evaluation.framing_score,
        lighting_score: evaluation.lighting_score,
        background_score: evaluation.background_score,
        outfit_score: evaluation.outfit_score,
        expression_score: evaluation.expression_score,
        identity_preservation_score: evaluation.identity_preservation_score,
        confidence: evaluation.confidence,
        improvements: evaluation.improvements,
        problems: evaluation.problems,
        raw_response: evaluation.raw_response,
        model_name: evaluation.model_name,
        model_version: evaluation.model_version,
      })
      .select()
      .single();

    if (evalErr) throw new AppError('Failed to save evaluation', 'DB_ERROR', 500);
    return savedEval;
  },

  /**
   * Get evaluation for a generated image
   */
  getEvaluationByGenerationId: async (generationId) => {
    const { data, error } = await supabaseAdmin
      .from('generated_image_evaluations')
      .select('*')
      .eq('generated_image_id', generationId)
      .maybeSingle();

    if (error) throw new AppError('Failed to fetch evaluation', 'DB_ERROR', 500);
    if (!data) throw new AppError('No evaluation found for this generation', 'NOT_FOUND', 404);

    return data;
  },
};
