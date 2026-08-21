import { supabaseAdmin } from '../config/supabase.js';
import { visionProvider } from '../ai/providers/visionProvider.js';
import { validateAnalysisConfidence } from '../ai/evaluators/confidenceGuard.js';
import { AppError } from '../utils/response.js';
import { logger } from '../utils/logger.js';

export const visionService = {
  /**
   * Trigger AI vision & pose analysis for a specific uploaded photo
   */
  analyzePhoto: async ({ photoId, sessionId, userId }) => {
    // 1. Fetch photo asset
    const { data: photo, error: photoErr } = await supabaseAdmin
      .from('photo_assets')
      .select('*, coaching_sessions(*)')
      .eq('id', photoId)
      .single();

    if (photoErr || !photo) {
      throw new AppError('Photo asset not found', 'PHOTO_NOT_FOUND', 404);
    }

    if (photo.user_id !== userId) {
      throw new AppError('Unauthorized access to photo asset', 'FORBIDDEN', 403);
    }

    const session = photo.coaching_sessions;
    const userGoal = session?.goal_text || 'Confident professional look';

    // 2. Fetch scenario information if available
    let scenarioName = 'Interview';
    let scenarioPrompt = '';
    if (session?.scenario_id) {
      const { data: scenario } = await supabaseAdmin
        .from('scenarios')
        .select('*')
        .eq('id', session.scenario_id)
        .single();
      if (scenario) {
        scenarioName = scenario.name;
        scenarioPrompt = scenario.system_prompt;
      }
    }

    // 3. Execute vision analysis
    const analysis = await visionProvider.analyzeImage({
      imageUrl: photo.public_url,
      mimeType: photo.mime_type,
      userGoal,
      scenarioName,
      scenarioPrompt,
      sessionId: session?.id,
    });

    // 4. Validate confidence
    validateAnalysisConfidence(analysis);

    // 5. Store in pose_analyses table
    const { data: poseAnalysis, error: insertErr } = await supabaseAdmin
      .from('pose_analyses')
      .insert({
        photo_id: photo.id,
        session_id: session?.id || sessionId,
        overall_pose_score: analysis.overall_pose_score,
        posture_score: analysis.posture_score,
        head_angle_score: analysis.head_angle_score,
        shoulder_alignment_score: analysis.shoulder_alignment_score,
        eye_contact_score: analysis.eye_contact_score,
        expression_score: analysis.expression_score,
        framing_score: analysis.framing_score,
        lighting_score: analysis.lighting_score,
        background_score: analysis.background_score,
        outfit_score: analysis.outfit_score,
        confidence: analysis.confidence,
        landmarks: analysis.landmarks,
        detected_issues: analysis.detected_issues,
        strengths: analysis.strengths,
        raw_model_response: analysis.raw_model_response,
        model_name: analysis.model_name,
        model_version: analysis.model_version,
      })
      .select()
      .single();

    if (insertErr) {
      logger.error('Failed to store pose analysis:', insertErr);
      throw new AppError('Failed to record pose analysis in database', 'DB_ERROR', 500);
    }

    // Update session score
    if (session?.id) {
      await supabaseAdmin
        .from('coaching_sessions')
        .update({
          overall_score: analysis.overall_pose_score,
          status: 'analyzing',
          current_step: 'analysis_ready',
        })
        .eq('id', session.id);
    }

    return poseAnalysis;
  },

  /**
   * Retrieve analysis by photo ID
   */
  getPhotoAnalysis: async (photoId, userId) => {
    const { data, error } = await supabaseAdmin
      .from('pose_analyses')
      .select('*, photo_assets(user_id)')
      .eq('photo_id', photoId)
      .order('created_at', { ascending: false })
      .maybeSingle();

    if (error) throw new AppError('Failed to fetch pose analysis', 'DB_ERROR', 500);
    if (!data) throw new AppError('No pose analysis found for this photo', 'ANALYSIS_NOT_FOUND', 404);

    if (data.photo_assets?.user_id !== userId) {
      throw new AppError('Unauthorized access to analysis', 'FORBIDDEN', 403);
    }

    return data;
  },

  /**
   * Retrieve all analyses for a session
   */
  getSessionAnalysis: async (sessionId, userId) => {
    const { data, error } = await supabaseAdmin
      .from('pose_analyses')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false });

    if (error) throw new AppError('Failed to fetch session analyses', 'DB_ERROR', 500);
    return data || [];
  },
};
