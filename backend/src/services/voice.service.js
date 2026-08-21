import { sttProvider } from '../ai/providers/sttProvider.js';
import { ttsProvider } from '../ai/providers/ttsProvider.js';
import { supabaseAdmin, STORAGE_BUCKETS, uploadToStorage, getSignedDownloadUrl } from '../config/supabase.js';
import { AppError } from '../utils/response.js';
import { logger } from '../utils/logger.js';

export const voiceService = {
  /**
   * Process voice input for a coaching session
   */
  processSessionVoice: async ({ sessionId, userId, audioBuffer, mimeType, filename }) => {
    // 1. Upload raw audio recording to Supabase Storage
    const timestamp = Date.now();
    const ext = mimeType.includes('mp4') ? 'mp4' : mimeType.includes('webm') ? 'webm' : 'wav';
    const storagePath = `voice-inputs/${userId}/${sessionId}/${timestamp}.${ext}`;

    await uploadToStorage(STORAGE_BUCKETS.VOICE_RECORDINGS, storagePath, audioBuffer, mimeType);
    const audioUrl = await getSignedDownloadUrl(STORAGE_BUCKETS.VOICE_RECORDINGS, storagePath, 86400);

    // 2. Transcribe & extract goal (supporting Hindi-English code-mixed input)
    const sttResult = await sttProvider.transcribeAudio({
      audioBuffer,
      mimeType,
      filename,
      sessionId,
    });

    // 3. Save voice_inputs record
    const { data: voiceInput, error: voiceErr } = await supabaseAdmin
      .from('voice_inputs')
      .insert({
        session_id: sessionId,
        audio_url: audioUrl,
        transcript: sttResult.transcript,
        language: sttResult.language,
        confidence: sttResult.confidence,
        duration_ms: Math.round((audioBuffer.length / 32000) * 1000),
      })
      .select()
      .single();

    if (voiceErr) {
      logger.error('Failed to insert voice_inputs:', voiceErr);
    }

    // 4. Update session goal and detected language
    await supabaseAdmin
      .from('coaching_sessions')
      .update({
        goal_text: sttResult.goal,
        goal_source: 'voice',
        detected_language: sttResult.language,
        current_step: 'goal_captured',
      })
      .eq('id', sessionId);

    return {
      voiceInputId: voiceInput?.id,
      transcript: sttResult.transcript,
      language: sttResult.language,
      confidence: sttResult.confidence,
      goal: sttResult.goal,
      scenarioSuggestion: sttResult.scenario_suggestion,
      audioUrl,
    };
  },

  /**
   * Standalone STT transcription
   */
  transcribeStandalone: async ({ audioBuffer, mimeType, filename }) => {
    return await sttProvider.transcribeAudio({ audioBuffer, mimeType, filename });
  },

  /**
   * Standalone TTS synthesis
   */
  synthesizeSpeech: async ({ text, voice }) => {
    return await ttsProvider.synthesizeSpeech({ text, voice });
  },

  /**
   * Get voice inputs for a session
   */
  getSessionVoiceInputs: async (sessionId) => {
    const { data, error } = await supabaseAdmin
      .from('voice_inputs')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false });

    if (error) throw new AppError('Failed to fetch voice inputs', 'DB_ERROR', 500);
    return data || [];
  },
};
