import { visionProvider } from '../providers/visionProvider.js';
import { logger } from '../../utils/logger.js';

export const imageEvaluator = {
  /**
   * Evaluate a list of generated variants in parallel, rank them, and pick the best variant
   */
  evaluateAndRankVariants: async ({ variants, scenarioName = 'Interview', userGoal = '', sessionId = null }) => {
    // Parallel evaluation of all variants
    const evaluatedVariants = await Promise.all(
      variants.map(async (variant) => {
        logger.info(`Evaluating generated variant ${variant.variantIndex} (${variant.variantName})`);

        const evaluation = await visionProvider.evaluateGeneratedImage({
          imageBuffer: variant.imageBuffer,
          imageUrl: variant.imageUrl,
          scenarioName,
          userGoal,
          variantInfo: {
            variantIndex: variant.variantIndex,
            name: variant.variantName,
          },
          sessionId,
        });

        // Composite weighted score calculation
        const compositeScore = Math.round(
          evaluation.overall_score * 0.4 +
          (evaluation.identity_preservation_score || 90) * 0.3 +
          evaluation.pose_score * 0.2 +
          evaluation.expression_score * 0.1
        );

        return {
          ...variant,
          evaluation: {
            ...evaluation,
            compositeScore,
          },
        };
      })
    );

    // Sort descending by composite score
    evaluatedVariants.sort((a, b) => b.evaluation.compositeScore - a.evaluation.compositeScore);

    // Assign ranks (1 = Best)
    const rankedVariants = evaluatedVariants.map((item, index) => {
      const rank = index + 1;
      const isBest = rank === 1;
      return {
        ...item,
        rank,
        selected: isBest,
        rankingReason: isBest
          ? `Top Performer: Achieved highest score (${item.evaluation.compositeScore}/100) with superior posture and ${item.evaluation.identity_preservation_score || 95}% identity preservation.`
          : `Rank ${rank}: Strong posture improvement scoring ${item.evaluation.compositeScore}/100.`,
      };
    });

    const bestVariant = rankedVariants[0];

    return {
      rankedVariants,
      bestVariant,
    };
  },
};
