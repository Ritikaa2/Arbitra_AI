import { visionProvider } from '../src/ai/providers/visionProvider.js';
import { validateAnalysisConfidence, LowConfidenceError } from '../src/ai/evaluators/confidenceGuard.js';
import { imageGenProvider } from '../src/ai/providers/imageGenProvider.js';
import { imageEvaluator } from '../src/ai/evaluators/imageEvaluator.js';
import sharp from 'sharp';

describe('AI Vision, Confidence Guard, Generation & Evaluation Pipeline', () => {
  let sampleImageBuffer;

  beforeAll(async () => {
    sampleImageBuffer = await sharp({
      create: {
        width: 600,
        height: 800,
        channels: 3,
        background: { r: 60, g: 80, b: 120 },
      },
    })
      .jpeg()
      .toBuffer();
  });

  it('visionProvider.analyzeImage - should return realistic 10-dimension pose analysis', async () => {
    const analysis = await visionProvider.analyzeImage({
      imageBuffer: sampleImageBuffer,
      userGoal: 'confident interview look',
      scenarioName: 'Interview',
    });

    expect(analysis).toHaveProperty('overall_pose_score');
    expect(analysis).toHaveProperty('posture_score');
    expect(analysis).toHaveProperty('head_angle_score');
    expect(analysis).toHaveProperty('shoulder_alignment_score');
    expect(analysis).toHaveProperty('eye_contact_score');
    expect(analysis).toHaveProperty('expression_score');
    expect(analysis).toHaveProperty('framing_score');
    expect(analysis).toHaveProperty('lighting_score');
    expect(analysis).toHaveProperty('landmarks');
    expect(analysis.confidence).toBeGreaterThan(0.6);
  }, 15000);

  it('validateAnalysisConfidence - should reject low confidence (< 0.60) analysis', () => {
    const lowConfAnalysis = {
      confidence: 0.54,
      overall_pose_score: 50,
      flags: {},
    };

    expect(() => validateAnalysisConfidence(lowConfAnalysis)).toThrow(LowConfidenceError);
  });

  it('validateAnalysisConfidence - should reject blurry images', () => {
    const blurryAnalysis = {
      confidence: 0.85,
      flags: { is_blurry: true },
    };

    expect(() => validateAnalysisConfidence(blurryAnalysis)).toThrow('blurry or out of focus');
  });

  it('validateAnalysisConfidence - should reject images with no face detected', () => {
    const noFaceAnalysis = {
      confidence: 0.85,
      flags: { face_detected: false },
    };

    expect(() => validateAnalysisConfidence(noFaceAnalysis)).toThrow('No clear face');
  });

  it('imageEvaluator.evaluateAndRankVariants - should rank 3 generated variants and pick the best', async () => {
    const mockVariants = [
      { variantIndex: 1, variantName: 'Straight Professional', imageBuffer: sampleImageBuffer, imageUrl: 'https://example.com/v1.jpg' },
      { variantIndex: 2, variantName: 'Slight Body Angle', imageBuffer: sampleImageBuffer, imageUrl: 'https://example.com/v2.jpg' },
      { variantIndex: 3, variantName: 'Natural Confident', imageBuffer: sampleImageBuffer, imageUrl: 'https://example.com/v3.jpg' },
    ];

    const { rankedVariants, bestVariant } = await imageEvaluator.evaluateAndRankVariants({
      variants: mockVariants,
      scenarioName: 'Interview',
      userGoal: 'confident look',
    });

    expect(rankedVariants).toHaveLength(3);
    expect(rankedVariants[0].rank).toBe(1);
    expect(rankedVariants[0].selected).toBe(true);
    expect(bestVariant).toBeDefined();
    expect(bestVariant.rank).toBe(1);
    expect(bestVariant.evaluation.identity_preservation_score).toBeGreaterThanOrEqual(90);
  }, 15000);
});
