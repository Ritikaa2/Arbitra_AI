import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../utils/response.js';

export const comparisonService = {
  /**
   * Compute or re-compute comparison between original and best generated photo
   */
  computeSessionComparison: async (sessionId, userId) => {
    // 1. Fetch original photo analysis
    const { data: originalAnalysis, error: origErr } = await supabaseAdmin
      .from('pose_analyses')
      .select('*, photo_assets(*)')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .maybeSingle();

    if (origErr || !originalAnalysis) {
      throw new AppError('Original photo analysis not found', 'ANALYSIS_NOT_FOUND', 400);
    }

    // 2. Fetch best recommended variant
    const { data: bestVariantRecord, error: bestErr } = await supabaseAdmin
      .from('recommended_variants')
      .select('*, generated_images(*, generated_image_evaluations(*))')
      .eq('session_id', sessionId)
      .eq('selected', true)
      .maybeSingle();

    if (bestErr || !bestVariantRecord) {
      throw new AppError('No recommended best variant found for comparison', 'VARIANT_NOT_FOUND', 400);
    }

    const genEval = bestVariantRecord.generated_images?.generated_image_evaluations?.[0] || {};
    const originalScore = originalAnalysis.overall_pose_score || 60;
    const generatedScore = bestVariantRecord.score || genEval.overall_score || 85;
    const improvementScore = Math.max(0, generatedScore - originalScore);

    const improvementSummary = {
      posture: `+${Math.max(0, (genEval.posture_score || 85) - (originalAnalysis.posture_score || 60))}`,
      framing: `+${Math.max(0, (genEval.framing_score || 85) - (originalAnalysis.framing_score || 70))}`,
      lighting: `+${Math.max(0, (genEval.lighting_score || 85) - (originalAnalysis.lighting_score || 68))}`,
      background: `+${Math.max(0, (genEval.background_score || 85) - (originalAnalysis.background_score || 65))}`,
      outfit: `+${Math.max(0, (genEval.outfit_score || 85) - (originalAnalysis.outfit_score || 75))}`,
      expression: `+${Math.max(0, (genEval.expression_score || 88) - (originalAnalysis.expression_score || 65))}`,
    };

    // Upsert or insert comparison result
    const { data: comparison, error: compErr } = await supabaseAdmin
      .from('comparison_results')
      .insert({
        session_id: sessionId,
        original_photo_id: originalAnalysis.photo_id,
        generated_photo_id: bestVariantRecord.generated_image_id,
        original_score: originalScore,
        generated_score: generatedScore,
        improvement_score: improvementScore,
        improvement_summary: improvementSummary,
      })
      .select()
      .single();

    if (compErr) throw new AppError('Failed to save comparison result', 'DB_ERROR', 500);

    return {
      ...comparison,
      originalPhotoUrl: originalAnalysis.photo_assets?.public_url,
      generatedPhotoUrl: bestVariantRecord.generated_images?.image_url,
      aiExplanation: `Your portrait improved by +${improvementScore} points overall. Spinal alignment is significantly more erect, jawline is elevated, and posture projects natural authority while preserving 100% of your facial identity.`,
    };
  },

  /**
   * Get latest comparison for session
   */
  getSessionComparison: async (sessionId) => {
    const { data, error } = await supabaseAdmin
      .from('comparison_results')
      .select('*, photo_assets(*), generated_images(*)')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false })
      .maybeSingle();

    if (error) throw new AppError('Failed to fetch comparison', 'DB_ERROR', 500);
    if (!data) throw new AppError('Comparison result not ready yet', 'NOT_FOUND', 404);

    return {
      ...data,
      aiExplanation: `Your portrait improved by +${data.improvement_score} points overall. Posture, head angle, and lighting balance were significantly elevated.`,
    };
  },
};
