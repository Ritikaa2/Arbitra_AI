import { supabaseAdmin, STORAGE_BUCKETS, deleteFromStorage } from '../config/supabase.js';
import { imageGenProvider } from '../ai/providers/imageGenProvider.js';
import { imageEvaluator } from '../ai/evaluators/imageEvaluator.js';
import { emitToSession } from '../socket.js';
import { AppError } from '../utils/response.js';
import { logger } from '../utils/logger.js';

export const imageGenerationService = {
  /**
   * Trigger generation of 3 photo variations for a session
   */
  generateSessionVariants: async ({ sessionId, userId }) => {
    // 1. Fetch latest session, photo, and recommendations
    const { data: session, error: sessErr } = await supabaseAdmin
      .from('coaching_sessions')
      .select('*, photo_assets(*), scenarios(*), pose_recommendations(*)')
      .eq('id', sessionId)
      .single();

    if (sessErr || !session) {
      throw new AppError('Session not found', 'SESSION_NOT_FOUND', 404);
    }

    if (session.user_id !== userId) {
      throw new AppError('Unauthorized access to session', 'FORBIDDEN', 403);
    }

    const originalPhoto = (session.photo_assets || []).find((p) => p.type === 'original') || session.photo_assets?.[0];
    if (!originalPhoto) {
      throw new AppError('No photo uploaded for this session yet', 'PHOTO_MISSING', 400);
    }

    const scenarioName = session.scenarios?.name || 'Interview';
    const userGoal = session.goal_text || 'Confident professional portrait';
    const recommendations = session.pose_recommendations || [];

    emitToSession(sessionId, 'generation_started', { sessionId, totalVariants: 3 });
    await supabaseAdmin.from('coaching_sessions').update({ status: 'generating', current_step: 'generating_variants' }).eq('id', sessionId);

    // 2. Generate 3 variations with identity preservation
    const generatedVariants = await imageGenProvider.generateAllVariants({
      sourcePhotoUrl: originalPhoto.public_url,
      scenarioName,
      userGoal,
      recommendations,
      sessionId,
      userId,
      onProgress: (prog) => {
        emitToSession(sessionId, 'generation_progress', { sessionId, ...prog });
      },
    });

    // 3. Save records in generated_images
    const dbGeneratedImages = [];
    for (const variant of generatedVariants) {
      const { data: dbGen, error: insErr } = await supabaseAdmin
        .from('generated_images')
        .insert({
          session_id: sessionId,
          source_photo_id: originalPhoto.id,
          recommendation_id: recommendations[0]?.id || null,
          storage_path: variant.storagePath,
          image_url: variant.imageUrl,
          thumbnail_url: variant.thumbnailUrl,
          generation_prompt: variant.generationPrompt,
          generation_model: variant.generationModel,
          generation_model_version: variant.generationModelVersion,
          generation_status: 'completed',
          generation_time_ms: variant.generationTimeMs,
        })
        .select()
        .single();

      if (insErr) logger.error('Error inserting generated_images:', insErr);
      if (dbGen) {
        dbGeneratedImages.push({
          ...variant,
          dbId: dbGen.id,
        });
      }
    }

    emitToSession(sessionId, 'generation_completed', { sessionId, count: dbGeneratedImages.length });

    // 4. Automatically Evaluate & Rank All 3 Variants
    emitToSession(sessionId, 'evaluation_started', { sessionId });
    await supabaseAdmin.from('coaching_sessions').update({ status: 'evaluating', current_step: 'evaluating_variants' }).eq('id', sessionId);

    const { rankedVariants, bestVariant } = await imageEvaluator.evaluateAndRankVariants({
      variants: dbGeneratedImages,
      scenarioName,
      userGoal,
      sessionId,
    });

    for (const item of rankedVariants) {
      const ev = item.evaluation;
      await supabaseAdmin.from('generated_image_evaluations').insert({
        generated_image_id: item.dbId,
        overall_score: ev.overall_score,
        pose_score: ev.pose_score,
        posture_score: ev.posture_score,
        framing_score: ev.framing_score,
        lighting_score: ev.lighting_score,
        background_score: ev.background_score,
        outfit_score: ev.outfit_score,
        expression_score: ev.expression_score,
        identity_preservation_score: ev.identity_preservation_score,
        confidence: ev.confidence,
        improvements: ev.improvements,
        problems: ev.problems,
        raw_response: ev.raw_response,
        model_name: ev.model_name,
        model_version: ev.model_version,
      });

      await supabaseAdmin.from('recommended_variants').insert({
        session_id: sessionId,
        generated_image_id: item.dbId,
        rank: item.rank,
        score: ev.compositeScore,
        reason: item.rankingReason,
        selected: item.selected,
      });
    }

    emitToSession(sessionId, 'evaluation_completed', {
      sessionId,
      rankedVariants: rankedVariants.map((v) => ({
        id: v.dbId,
        rank: v.rank,
        score: v.evaluation.compositeScore,
        imageUrl: v.imageUrl,
        thumbnailUrl: v.thumbnailUrl,
        reason: v.rankingReason,
        selected: v.selected,
      })),
    });

    emitToSession(sessionId, 'best_variant_selected', {
      sessionId,
      bestVariantId: bestVariant.dbId,
      score: bestVariant.evaluation.compositeScore,
      imageUrl: bestVariant.imageUrl,
    });

    return {
      variants: rankedVariants,
      bestVariant,
    };
  },

  /**
   * Get all generated images for a session
   */
  getSessionGenerations: async (sessionId) => {
    const { data, error } = await supabaseAdmin
      .from('generated_images')
      .select('*, generated_image_evaluations(*), recommended_variants(*)')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) throw new AppError('Failed to fetch generated images', 'DB_ERROR', 500);
    return data || [];
  },

  /**
   * Get specific generation details
   */
  getGenerationById: async (generationId, userId) => {
    const { data, error } = await supabaseAdmin
      .from('generated_images')
      .select('*, coaching_sessions(user_id), generated_image_evaluations(*), recommended_variants(*)')
      .eq('id', generationId)
      .single();

    if (error || !data) throw new AppError('Generated image not found', 'NOT_FOUND', 404);
    if (data.coaching_sessions?.user_id !== userId) {
      throw new AppError('Unauthorized access to generation', 'FORBIDDEN', 403);
    }

    return data;
  },

  /**
   * Retry generation for a single variant
   */
  retryGeneration: async (generationId, userId) => {
    const gen = await imageGenerationService.getGenerationById(generationId, userId);
    const sessionId = gen.session_id;

    const newVariant = await imageGenProvider.generateVariant({
      variantIndex: 1,
      sourcePhotoUrl: gen.image_url,
      sessionId,
      userId,
    });

    // Update existing record
    const { data: updated, error } = await supabaseAdmin
      .from('generated_images')
      .update({
        storage_path: newVariant.storagePath,
        image_url: newVariant.imageUrl,
        thumbnail_url: newVariant.thumbnailUrl,
        generation_time_ms: newVariant.generationTimeMs,
        generation_status: 'completed',
      })
      .eq('id', generationId)
      .select()
      .single();

    if (error) throw new AppError('Failed to update generated image record', 'DB_ERROR', 500);
    return updated;
  },

  /**
   * Delete generation
   */
  deleteGeneration: async (generationId, userId) => {
    const gen = await imageGenerationService.getGenerationById(generationId, userId);

    if (gen.storage_path) {
      await deleteFromStorage(STORAGE_BUCKETS.GENERATED_PHOTOS, gen.storage_path).catch(() => {});
    }

    const { error } = await supabaseAdmin
      .from('generated_images')
      .delete()
      .eq('id', generationId);

    if (error) throw new AppError('Failed to delete generated image', 'DB_ERROR', 500);
    return { success: true, id: generationId };
  },
};
