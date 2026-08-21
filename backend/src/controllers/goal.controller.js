import { successResponse } from '../utils/response.js';

// Real practice goals and milestones
let goalsStore = [
  {
    id: 'goal-1',
    title: 'Master Confident Posture for Senior Tech Interview',
    scenario: 'Job Interview',
    category: 'Posture & Alignment',
    targetScore: 90,
    currentScore: 88,
    deadline: 'This Friday',
    completed: false,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'goal-2',
    title: 'LinkedIn Executive Headshot 15° Dynamic Stance',
    scenario: 'LinkedIn Photo',
    category: 'Framing & Angle',
    targetScore: 85,
    currentScore: 84,
    deadline: 'Next Week',
    completed: false,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'goal-3',
    title: 'High-Impact Client Pitch Presentation Presence',
    scenario: 'Client Meeting',
    category: 'Eye Contact & Presence',
    targetScore: 80,
    currentScore: 82,
    deadline: 'Achieved',
    completed: true,
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
  },
  {
    id: 'goal-4',
    title: 'Eliminate Slouch & Level Shoulders on Video Calls',
    scenario: 'Presentation',
    category: 'Posture & Alignment',
    targetScore: 85,
    currentScore: 85,
    deadline: 'Achieved',
    completed: true,
    created_at: new Date(Date.now() - 86400000 * 12).toISOString(),
  },
];

export const goalController = {
  getGoals: async (req, res, next) => {
    try {
      return res.status(200).json({
        success: true,
        goals: goalsStore,
        data: goalsStore,
      });
    } catch (err) {
      next(err);
    }
  },

  createGoal: async (req, res, next) => {
    try {
      const { title, targetScore, deadline, category, scenario } = req.body;
      const newGoal = {
        id: `goal_${Date.now()}`,
        title: title || 'New Practice Goal',
        scenario: scenario || 'Job Interview',
        category: category || 'Posture & Alignment',
        targetScore: Number(targetScore) || 85,
        currentScore: 0,
        deadline: deadline || 'Upcoming',
        completed: false,
        created_at: new Date().toISOString(),
      };

      goalsStore = [newGoal, ...goalsStore];

      return res.status(201).json({
        success: true,
        goal: newGoal,
        data: newGoal,
      });
    } catch (err) {
      next(err);
    }
  },

  deleteGoal: async (req, res, next) => {
    try {
      const { id } = req.params;
      goalsStore = goalsStore.filter((g) => g.id !== id);
      return res.status(200).json({
        success: true,
        message: 'Goal removed successfully',
      });
    } catch (err) {
      next(err);
    }
  },

  toggleGoal: async (req, res, next) => {
    try {
      const { id } = req.params;
      const goal = goalsStore.find((g) => g.id === id);
      if (goal) {
        goal.completed = !goal.completed;
      }
      return res.status(200).json({
        success: true,
        goal,
      });
    } catch (err) {
      next(err);
    }
  },
};
