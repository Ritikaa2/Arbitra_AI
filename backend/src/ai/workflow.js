import { visionProvider } from './providers/visionProvider.js';
import { sttProvider } from './providers/sttProvider.js';
import { ttsProvider } from './providers/ttsProvider.js';
import { imageGenProvider } from './providers/imageGenProvider.js';
import { imageEvaluator } from './evaluators/imageEvaluator.js';
import { validateAnalysisConfidence } from './evaluators/confidenceGuard.js';
import { emitToSession, emitToUser } from '../socket.js';
import { logger } from '../utils/logger.js';
import { supabaseAdmin, STORAGE_BUCKETS, getSignedDownloadUrl } from '../config/supabase.js';
import { AppError } from '../utils/response.js';

/**
 * Master AI Workflow Orchestrator
 */
export const aiWorkflow = {
  /**
   * Complete Pipeline Execution for an uploaded photo and goal
   */
  executeFullSessionPipeline: async ({
    sessionId,
    photoAsset,
    photoBuffer,
    userGoal = '',
    scenarioName = 'Interview',
    scenarioPrompt = '',
    userId,
  }) => {
    logger.info(`Starting Full AI Pipeline for session ${sessionId}`);

    try {
      // Step 1: AI Vision & Pose Analysis
      emitToSession(sessionId, 'analysis_started', { sessionId, status: 'analyzing' });
      await supabaseAdmin.from('coaching_sessions').update({ status: 'analyzing', current_step: 'vision_analysis' }).eq('id', sessionId);

      const visionAnalysis = await visionProvider.analyzeImage({
        imageBuffer: photoBuffer,
        imageUrl: photoAsset.public_url,
        mimeType: photoAsset.mime_type || 'image/jpeg',
        userGoal,
        scenarioName,
        scenarioPrompt,
        sessionId,
      });

      // Strict Confidence Guard (< 0.60 rejects)
      validateAnalysisConfidence(visionAnalysis);

      // Save Pose Analysis into PostgreSQL
      const { data: savedPoseAnalysis, error: poseErr } = await supabaseAdmin
        .from('pose_analyses')
        .insert({
          photo_id: photoAsset.id,
          session_id: sessionId,
          overall_pose_score: visionAnalysis.overall_pose_score,
          posture_score: visionAnalysis.posture_score,
          head_angle_score: visionAnalysis.head_angle_score,
          shoulder_alignment_score: visionAnalysis.shoulder_alignment_score,
          eye_contact_score: visionAnalysis.eye_contact_score,
          expression_score: visionAnalysis.expression_score,
          framing_score: visionAnalysis.framing_score,
          lighting_score: visionAnalysis.lighting_score,
          background_score: visionAnalysis.background_score,
          outfit_score: visionAnalysis.outfit_score,
          confidence: visionAnalysis.confidence,
          landmarks: visionAnalysis.landmarks,
          detected_issues: visionAnalysis.detected_issues,
          strengths: visionAnalysis.strengths,
          raw_model_response: visionAnalysis.raw_model_response,
          model_name: visionAnalysis.model_name,
          model_version: visionAnalysis.model_version,
        })
        .select()
        .single();

      if (poseErr) throw poseErr;

      emitToSession(sessionId, 'analysis_completed', {
        sessionId,
        analysis: visionAnalysis,
        poseAnalysisId: savedPoseAnalysis.id,
      });

      // Step 2: Personalized Pose Recommendations & Audio Coaching Script
      const primaryFeedback = visionAnalysis.summary || 'Focus on straightening shoulders and raising chin slightly.';
      const recommendations = (visionAnalysis.detected_issues || []).map((issue, idx) => ({
        priority: issue.severity || 'medium',
        category: issue.category || 'posture',
        title: `Improve ${issue.category.replace('_', ' ')}`,
        instruction: issue.suggestion || 'Adjust posture naturally.',
        detailed_instruction: `${issue.issue}. ${issue.suggestion}`,
        reason: `Optimizes posture perception for ${scenarioName}.`,
        confidence: visionAnalysis.confidence,
        target_landmarks: { adjusted: true },
      }));

      const savedRecommendations = [];
      for (const rec of recommendations) {
        const { data: savedRec } = await supabaseAdmin
          .from('pose_recommendations')
          .insert({
            session_id: sessionId,
            pose_analysis_id: savedPoseAnalysis.id,
            priority: rec.priority,
            category: rec.category,
            title: rec.title,
            instruction: rec.instruction,
            detailed_instruction: rec.detailed_instruction,
            reason: rec.reason,
            confidence: rec.confidence,
            target_landmarks: rec.target_landmarks,
          })
          .select()
          .single();
        if (savedRec) savedRecommendations.push(savedRec);
      }

      // Generate Voice TTS Audio Feedback
      const ttsResult = await ttsProvider.synthesizeSpeech({
        text: `Here is your coaching feedback: ${primaryFeedback}`,
        sessionId,
        userId,
      });

      if (savedRecommendations.length > 0) {
        await supabaseAdmin.from('coaching_feedback').insert({
          session_id: sessionId,
          recommendation_id: savedRecommendations[0]?.id || null,
          feedback_text: primaryFeedback,
          voice_feedback_url: ttsResult.audioUrl,
          priority: 'high',
        });
      }

      await supabaseAdmin.from('coaching_sessions').update({
        status: 'recommendation_ready',
        current_step: 'coaching_ready',
        overall_score: visionAnalysis.overall_pose_score,
      }).eq('id', sessionId);

      emitToSession(sessionId, 'recommendation_ready', {
        sessionId,
        feedback: primaryFeedback,
        audioUrl: ttsResult.audioUrl,
        recommendations: savedRecommendations,
      });

      // Step 3: Generate 3 Improved Photo Variations with Identity Preservation
      emitToSession(sessionId, 'generation_started', { sessionId, totalVariants: 3 });
      await supabaseAdmin.from('coaching_sessions').update({ status: 'generating', current_step: 'generating_variants' }).eq('id', sessionId);

      const generatedVariants = await imageGenProvider.generateAllVariants({
        sourcePhotoBuffer: photoBuffer,
        sourcePhotoUrl: photoAsset.public_url,
        scenarioName,
        userGoal,
        recommendations,
        sessionId,
        userId,
        onProgress: (prog) => {
          emitToSession(sessionId, 'generation_progress', { sessionId, ...prog });
        },
      });

      emitToSession(sessionId, 'generation_completed', { sessionId, variantsCount: generatedVariants.length });

      // Save generated image records in database
      const dbGeneratedImages = [];
      for (const variant of generatedVariants) {
        const { data: dbGenImg } = await supabaseAdmin
          .from('generated_images')
          .insert({
            session_id: sessionId,
            source_photo_id: photoAsset.id,
            recommendation_id: savedRecommendations[0]?.id || null,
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

        if (dbGenImg) {
          dbGeneratedImages.push({
            ...variant,
            dbId: dbGenImg.id,
          });
        }
      }

      // Step 4: Re-evaluate All 3 Generated Photos using Vision AI
      emitToSession(sessionId, 'evaluation_started', { sessionId });
      await supabaseAdmin.from('coaching_sessions').update({ status: 'evaluating', current_step: 'evaluating_variants' }).eq('id', sessionId);

      const { rankedVariants, bestVariant } = await imageEvaluator.evaluateAndRankVariants({
        variants: dbGeneratedImages,
        scenarioName,
        userGoal,
        sessionId,
      });

      // Save evaluations and ranking into PostgreSQL
      for (const item of rankedVariants) {
        const evalData = item.evaluation;
        await supabaseAdmin.from('generated_image_evaluations').insert({
          generated_image_id: item.dbId,
          overall_score: evalData.overall_score,
          pose_score: evalData.pose_score,
          posture_score: evalData.posture_score,
          framing_score: evalData.framing_score,
          lighting_score: evalData.lighting_score,
          background_score: evalData.background_score,
          outfit_score: evalData.outfit_score,
          expression_score: evalData.expression_score,
          identity_preservation_score: evalData.identity_preservation_score,
          confidence: evalData.confidence,
          improvements: evalData.improvements,
          problems: evalData.problems,
          raw_response: evalData.raw_response,
          model_name: evalData.model_name,
          model_version: evalData.model_version,
        });

        await supabaseAdmin.from('recommended_variants').insert({
          session_id: sessionId,
          generated_image_id: item.dbId,
          rank: item.rank,
          score: evalData.compositeScore,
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

      // Step 5: Before / After Comparison Computation
      const originalScore = visionAnalysis.overall_pose_score || 60;
      const generatedScore = bestVariant.evaluation.compositeScore || 85;
      const improvementScore = Math.max(0, generatedScore - originalScore);

      const improvementSummary = {
        posture: `+${Math.max(0, (bestVariant.evaluation.posture_score || 85) - (visionAnalysis.posture_score || 60))}`,
        framing: `+${Math.max(0, (bestVariant.evaluation.framing_score || 85) - (visionAnalysis.framing_score || 70))}`,
        lighting: `+${Math.max(0, (bestVariant.evaluation.lighting_score || 85) - (visionAnalysis.lighting_score || 68))}`,
        background: `+${Math.max(0, (bestVariant.evaluation.background_score || 85) - (visionAnalysis.background_score || 65))}`,
        outfit: `+${Math.max(0, (bestVariant.evaluation.outfit_score || 85) - (visionAnalysis.outfit_score || 75))}`,
        expression: `+${Math.max(0, (bestVariant.evaluation.expression_score || 88) - (visionAnalysis.expression_score || 65))}`,
      };

      const { data: comparisonResult } = await supabaseAdmin
        .from('comparison_results')
        .insert({
          session_id: sessionId,
          original_photo_id: photoAsset.id,
          generated_photo_id: bestVariant.dbId,
          original_score: originalScore,
          generated_score: generatedScore,
          improvement_score: improvementScore,
          improvement_summary: improvementSummary,
        })
        .select()
        .single();

      // Record Attempt (e.g. Attempt 1)
      const { count: attemptCount } = await supabaseAdmin
        .from('session_attempts')
        .select('*', { count: 'exact', head: true })
        .eq('session_id', sessionId);

      await supabaseAdmin.from('session_attempts').insert({
        session_id: sessionId,
        attempt_number: (attemptCount || 0) + 1,
        photo_id: photoAsset.id,
        overall_score: generatedScore,
      });

      // Update coaching session status to completed
      await supabaseAdmin
        .from('coaching_sessions')
        .update({
          status: 'completed',
          current_step: 'completed',
          overall_score: generatedScore,
          completed_at: new Date().toISOString(),
        })
        .eq('id', sessionId);

      emitToSession(sessionId, 'session_completed', {
        sessionId,
        originalScore,
        generatedScore,
        improvementScore,
        improvementSummary,
        bestVariantUrl: bestVariant.imageUrl,
        comparisonId: comparisonResult?.id,
      });

      return {
        success: true,
        sessionId,
        originalScore,
        bestScore: generatedScore,
        improvementScore,
        bestVariant,
        rankedVariants,
        comparison: comparisonResult,
      };
    } catch (error) {
      logger.error(`Pipeline failed for session ${sessionId}:`, error);

      await supabaseAdmin
        .from('coaching_sessions')
        .update({ status: 'failed', current_step: 'failed' })
        .eq('id', sessionId);

      emitToSession(sessionId, 'error', {
        sessionId,
        code: error.code || 'PIPELINE_ERROR',
        message: error.message || 'Workflow execution failed',
      });

      throw error;
    }
  },
};
