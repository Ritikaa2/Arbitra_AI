import { config } from '../../config/env.js';
import { AppError } from '../../utils/response.js';
import { logger } from '../../utils/logger.js';

export class LowConfidenceError extends AppError {
  constructor(message, confidence, flags = {}) {
    super(message, 'LOW_CONFIDENCE', 422, false, { confidence, flags });
    this.confidence = confidence;
    this.flags = flags;
  }
}

/**
 * Validates vision analysis confidence and flags
 */
export function validateAnalysisConfidence(analysisResult) {
  const threshold = config.ai.confidenceThreshold || 0.60;
  const confidence = typeof analysisResult.confidence === 'number' ? analysisResult.confidence : 0.8;
  const flags = analysisResult.flags || {};

  // Check specific visual degradation flags
  if (flags.is_blurry) {
    logger.warn(`Photo flagged as blurry with confidence ${confidence}`);
    throw new LowConfidenceError(
      'The uploaded photo appears blurry or out of focus. Please upload a sharper, clear portrait.',
      confidence,
      flags
    );
  }

  if (flags.face_detected === false) {
    logger.warn(`No face detected in photo with confidence ${confidence}`);
    throw new LowConfidenceError(
      'No clear face was detected in the photo. Please ensure your face is clearly visible and facing the camera.',
      confidence,
      flags
    );
  }

  if (flags.multiple_people_detected) {
    logger.warn(`Multiple people detected in photo with confidence ${confidence}`);
    throw new LowConfidenceError(
      'Multiple individuals were detected in this image. Please upload a single-person portrait for accurate pose coaching.',
      confidence,
      flags
    );
  }

  if (flags.extreme_crop) {
    logger.warn(`Extreme crop detected with confidence ${confidence}`);
    throw new LowConfidenceError(
      'The subject is cropped too closely or cut off. Please frame from at least chest-level to top of head.',
      confidence,
      flags
    );
  }

  if (flags.poor_lighting) {
    logger.warn(`Poor lighting detected with confidence ${confidence}`);
    throw new LowConfidenceError(
      'The photo has severe underexposure, glare, or harsh backlighting. Please capture in a well-lit area.',
      confidence,
      flags
    );
  }

  if (confidence < threshold) {
    logger.warn(`Overall vision confidence ${confidence} below threshold ${threshold}`);
    throw new LowConfidenceError(
      "I couldn't confidently analyze this image. Please upload a clearer photo.",
      confidence,
      flags
    );
  }

  return true;
}
