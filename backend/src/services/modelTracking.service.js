import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

const isUUID = (str) => typeof str === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

/**
 * Service to track all AI model executions, latencies, tokens, costs, and confidence
 */
export const logModelRun = async ({
  sessionId = null,
  operation,
  modelName,
  modelVersion = '1.0',
  promptVersion = '1.0',
  inputTokens = 0,
  outputTokens = 0,
  estimatedCost = 0.0,
  latencyMs = 0,
  success = true,
  errorMessage = null,
  confidence = 1.0,
}) => {
  try {
    const validSessionId = isUUID(sessionId) ? sessionId : null;

    const { error } = await supabaseAdmin.from('model_runs').insert({
      session_id: validSessionId,
      operation,
      model_name: modelName,
      model_version: modelVersion,
      prompt_version: promptVersion,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      estimated_cost: estimatedCost,
      latency_ms: latencyMs,
      success,
      error_message: errorMessage,
      confidence,
    });

    if (error && error.code !== '42P01') {
      logger.warn('Model tracking notification:', error.message);
    }
  } catch (err) {}
};
