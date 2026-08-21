import React, { useState, useEffect } from 'react';
import { 
  Target, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Trash2,
  Calendar,
  Award
} from 'lucide-react';
import { api } from '../../services/api';

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState(85);
  const [newDeadline, setNewDeadline] = useState('');

  const loadGoals = async () => {
    setLoading(true);
    try {
      const res = await api.getGoals();
      if (res.success && res.goals) {
        setGoals(res.goals);
      }
    } catch (e) {
      console.error('Failed to load goals', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await api.createGoal(newTitle.trim(), newTarget, newDeadline || 'Upcoming');
      if (res.success && res.goal) {
        setGoals([res.goal, ...goals]);
      }
      setShowModal(false);
      setNewTitle('');
      setNewDeadline('');
    } catch (e) {
      console.error('Failed to create goal', e);
    }
  };

  return (
    <div className="w-full space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200 mb-1 inline-block">
            Target Tracking
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
            Presentation Goals & Targets 🎯
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Set target readiness scores and track milestones for your upcoming interviews and presentations.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="py-3 px-5 rounded-2xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2 flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create Goal</span>
        </button>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-slate-400 border border-slate-100 shadow-sm">
          <Target className="w-12 h-12 text-slate-300 mx-auto mb-3 stroke-[1.5]" />
          <p className="text-sm font-semibold text-slate-700">No active goals yet</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Set a target score (e.g. 90/100 for your dream job interview) and VocalPersona AI will coach you until you reach it!
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 px-5 py-2.5 rounded-xl gradient-brand text-white font-bold text-xs shadow-md inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Your First Goal</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((g) => {
            const current = g.current_score || 0;
            const target = g.target_score || 85;
            const progress = Math.min(100, Math.round((current / target) * 100));
            const isDone = current >= target || g.status === 'completed';

            return (
              <div
                key={g.id}
                className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      isDone ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-50 text-brand-700'
                    }`}>
                      {isDone ? 'Goal Achieved 🎉' : 'In Progress'}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {g.deadline || 'Upcoming'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 font-display">
                    {g.title}
                  </h3>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-500">Readiness Score</span>
                    <span className="text-slate-900 font-bold">
                      {current} <span className="text-slate-400 font-normal">/ {target} Target</span>
                    </span>
                  </div>

                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        isDone ? 'bg-emerald-500' : 'gradient-brand'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Goal Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4 font-display">
              Create a Presentation Goal
            </h3>

            <form onSubmit={handleAddGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Goal Title / Event
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Amazon SDE Interview Prep"
                  required
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Target Readiness Score (0-100)
                </label>
                <input
                  type="number"
                  min="50"
                  max="100"
                  value={newTarget}
                  onChange={(e) => setNewTarget(Number(e.target.value))}
                  required
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Target Date / Deadline
                </label>
                <input
                  type="text"
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  placeholder="e.g. Next Friday, Sep 15"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl gradient-brand text-white text-xs font-bold shadow-md"
                >
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
