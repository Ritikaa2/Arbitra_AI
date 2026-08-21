import { supabaseAdmin } from '../config/supabase.js';
import { successResponse, AppError } from '../utils/response.js';

export const dashboardController = {
  getStats: async (req, res, next) => {
    try {
      const userId = req.user.id;

      // 1. Total sessions count
      const { count: totalSessions } = await supabaseAdmin
        .from('coaching_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      // 2. Completed sessions count
      const { count: completedSessions } = await supabaseAdmin
        .from('coaching_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', 'completed');

      // 3. Average score across sessions
      const { data: scores } = await supabaseAdmin
        .from('coaching_sessions')
        .select('overall_score')
        .eq('user_id', userId)
        .not('overall_score', 'is', null);

      const scoreValues = (scores || []).map((s) => Number(s.overall_score)).filter((s) => !isNaN(s) && s > 0);
      const averageScore = scoreValues.length > 0
        ? Math.round(scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length)
        : 0;

      // 4. Best score achieved
      const bestScore = scoreValues.length > 0 ? Math.max(...scoreValues) : 0;

      // 5. Total generated photo variations
      const { count: totalGenerations } = await supabaseAdmin
        .from('generated_images')
        .select('*, coaching_sessions!inner(user_id)', { count: 'exact', head: true })
        .eq('coaching_sessions.user_id', userId);

      return successResponse(
        res,
        {
          totalSessions: totalSessions || 0,
          completedSessions: completedSessions || 0,
          averageScore,
          bestScore,
          totalGenerations: totalGenerations || 0,
        },
        200
      );
    } catch (err) {
      next(err);
    }
  },

  getRecentSessions: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { limit = 5 } = req.query;

      const { data, error } = await supabaseAdmin
        .from('coaching_sessions')
        .select('*, scenarios(name, icon), photo_assets(public_url, type), comparison_results(improvement_score, generated_score)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(Number(limit));

      if (error) throw new AppError('Failed to fetch recent sessions', 'DB_ERROR', 500);
      return successResponse(res, data || [], 200);
    } catch (err) {
      next(err);
    }
  },

  getImprovement: async (req, res, next) => {
    try {
      const userId = req.user.id;

      // Fetch comparisons for user sessions
      const { data: comparisons, error } = await supabaseAdmin
        .from('comparison_results')
        .select('*, coaching_sessions!inner(user_id, created_at)')
        .eq('coaching_sessions.user_id', userId)
        .order('created_at', { ascending: true });

      if (error) throw new AppError('Failed to fetch improvement history', 'DB_ERROR', 500);

      const timeline = (comparisons || []).map((c, i) => ({
        index: i + 1,
        date: c.created_at,
        originalScore: Number(c.original_score),
        generatedScore: Number(c.generated_score),
        improvement: Number(c.improvement_score),
        summary: c.improvement_summary,
      }));

      const avgImprovement = timeline.length > 0
        ? Math.round(timeline.reduce((acc, t) => acc + t.improvement, 0) / timeline.length)
        : 0;

      return successResponse(
        res,
        {
          averageImprovementDelta: avgImprovement,
          totalEvaluatedSessions: timeline.length,
          timeline,
        },
        200
      );
    } catch (err) {
      next(err);
    }
  },

  getUserProgress: async (req, res, next) => {
    try {
      const userId = req.user.id;

      const { data: attempts, error } = await supabaseAdmin
        .from('session_attempts')
        .select('*, coaching_sessions!inner(user_id)')
        .eq('coaching_sessions.user_id', userId)
        .order('created_at', { ascending: true });

      if (error) throw new AppError('Failed to fetch user progress', 'DB_ERROR', 500);

      const progressPoints = (attempts || []).map((a) => ({
        attemptNumber: a.attempt_number,
        score: a.overall_score,
        createdAt: a.created_at,
      }));

      return successResponse(res, { progressPoints }, 200);
    } catch (err) {
      next(err);
    }
  },
};
