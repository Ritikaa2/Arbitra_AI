/**
 * Image Generation Prompts with Strict Identity Preservation
 */

export const VARIANT_DEFINITIONS = [
  {
    variantIndex: 1,
    name: 'Straight Professional Pose',
    poseDescription: 'Facing the camera directly with balanced, symmetrical shoulders, open chest, head held high with level chin, direct warm eye contact, and clean upright posture.',
    expressionStyle: 'Focused, poised, approachable professional gaze with a subtle confident half-smile.',
  },
  {
    variantIndex: 2,
    name: 'Slight Body Angle',
    poseDescription: 'Body turned at an elegant 10 to 15-degree angle to the side, while keeping the head and eyes engaging directly with the camera lens, creating visual depth and defined jawline structure.',
    expressionStyle: 'Dynamic, trustworthy, charismatic executive presence.',
  },
  {
    variantIndex: 3,
    name: 'Natural Confident Pose',
    poseDescription: 'Relaxed yet upright posture, shoulders naturally lowered without tension, slight 5-degree head tilt, natural open shoulders, and seamless framing.',
    expressionStyle: 'Genuinely engaging, authentic, relaxed warmth with radiating confidence.',
  },
];

export const buildImageGenerationPrompt = ({
  variantIndex = 1,
  subjectDescription = 'A professional person',
  scenarioName = 'Interview',
  userGoal = 'Confident professional appearance',
  recommendations = [],
}) => {
  const variant = VARIANT_DEFINITIONS[variantIndex - 1] || VARIANT_DEFINITIONS[0];
  const recSummary = recommendations.map((r) => r.instruction).join('. ');

  return `
Studio portrait photography of the exact same subject.
STRICT IDENTITY PRESERVATION MANDATE:
- Maintain identical facial features, eye shape, nose structure, mouth, facial hair (if any), skin tone, ethnicity, bone structure, and hairstyle.
- Do NOT alter the person's identity, age, or fundamental facial geometry.

MODIFIED ATTRIBUTES (POSE & COACHING CORRECTIONS):
- Pose Variation: ${variant.name} - ${variant.poseDescription}
- Expression: ${variant.expressionStyle}
- Scenario & Environment: Professional ${scenarioName} setting. Goal: "${userGoal}".
- Specific Coaching Enhancements Applied: ${recSummary || 'Improved posture, straightened shoulders, direct eye contact'}
- Lighting & Quality: Crisp studio key lighting with gentle fill, 85mm portrait lens depth of field, sharp focus, natural skin texture, balanced color temperature, ultra-high resolution photography.
`.trim();
};
