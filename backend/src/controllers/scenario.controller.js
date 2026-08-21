import { supabaseAdmin } from '../config/supabase.js';
import { successResponse, AppError } from '../utils/response.js';
import { logger } from '../utils/logger.js';

// Default static seed scenarios fallback for offline / test environments
export const DEFAULT_SCENARIOS = [
  {
    id: '11111111-1111-1111-1111-111111111101',
    name: 'Interview',
    description: 'Professional, poised, and approachable look tailored for job interviews and formal career evaluations.',
    icon: 'briefcase',
    system_prompt: 'Focus on upright posture, level shoulders, direct confident eye contact, subtle professional smile, head tilt under 3 degrees, formal or business-casual attire, neutral background, and balanced key lighting.',
    active: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111102',
    name: 'LinkedIn Photo',
    description: 'High-impact executive headshot optimized for LinkedIn profiles, networking platforms, and professional portfolios.',
    icon: 'user-check',
    system_prompt: 'Emphasize crisp head-and-shoulders framing, 10-15 degree slight body turn towards camera with direct eye contact, sharp jawline definition, confident warm expression, clean studio lighting with soft rim light, and modern uncluttered background.',
    active: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111103',
    name: 'Client Meeting',
    description: 'Authoritative yet trustworthy executive presence for client pitches, consultant presentations, and board meetings.',
    icon: 'users',
    system_prompt: 'Prioritize confident open chest posture, relaxed yet symmetrical shoulders, steady engaging gaze, receptive friendly expression, high-contrast professional lighting, and clean office or modern architectural backdrop.',
    active: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111104',
    name: 'College Presentation',
    description: 'Enthusiastic, smart, and dynamic demeanor for academic defenses, conferences, and student project showcases.',
    icon: 'book-open',
    system_prompt: 'Focus on engaging upright stance, energetic facial expression, clear eye-level framing, neat smart-casual attire, well-lit natural environment, and confident gesture positioning.',
    active: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111105',
    name: 'Casual Outing',
    description: 'Relaxed, authentic, and vibrant lifestyle photography for social media, dating profiles, and personal memories.',
    icon: 'sun',
    system_prompt: 'Emphasize natural unforced posture, genuine relaxed smile, dynamic head tilt, aesthetic rule-of-thirds composition, flattering golden-hour or ambient natural light, and lifestyle outdoor or cafe background.',
    active: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111106',
    name: 'Custom Goal',
    description: 'Flexible AI-driven analysis customized dynamically to any specific voice goal provided by the user.',
    icon: 'sparkles',
    system_prompt: 'Adapt analysis, landmark evaluation, and pose optimization dynamically based on the exact user-specified voice goal and context.',
    active: true,
  },
];

export const scenarioController = {
  getAllScenarios: async (req, res, next) => {
    try {
      // Timeout promise to avoid long hanging when Supabase URL is placeholder/offline
      const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve({ isTimeout: true }), 1500));

      const queryPromise = supabaseAdmin
        .from('scenarios')
        .select('*')
        .eq('active', true)
        .order('name')
        .then((res) => res)
        .catch((err) => ({ error: err }));

      const result = await Promise.race([queryPromise, timeoutPromise]);

      if (result?.isTimeout || result?.error || !result?.data || result.data.length === 0) {
        logger.info('Serving default scenarios');
        return successResponse(res, DEFAULT_SCENARIOS, 200);
      }

      return successResponse(res, result.data, 200);
    } catch (err) {
      return successResponse(res, DEFAULT_SCENARIOS, 200);
    }
  },

  getScenarioById: async (req, res, next) => {
    try {
      const { id } = req.params;

      const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve({ isTimeout: true }), 1500));
      const queryPromise = supabaseAdmin
        .from('scenarios')
        .select('*')
        .eq('id', id)
        .single()
        .then((res) => res)
        .catch((err) => ({ error: err }));

      const result = await Promise.race([queryPromise, timeoutPromise]);

      if (!result?.isTimeout && result?.data) {
        return successResponse(res, result.data, 200);
      }

      // Check default scenarios
      const defaultScen = DEFAULT_SCENARIOS.find((s) => s.id === id);
      if (defaultScen) {
        return successResponse(res, defaultScen, 200);
      }

      throw new AppError('Scenario not found', 'NOT_FOUND', 404);
    } catch (err) {
      next(err);
    }
  },
};
