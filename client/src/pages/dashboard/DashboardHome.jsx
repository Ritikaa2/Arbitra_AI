import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, 
  TrendingUp, 
  Award, 
  Clock, 
  ArrowRight, 
  Briefcase, 
  Camera, 
  Users, 
  Star, 
  ChevronRight,
  Sparkles,
  Calendar,
  Layers,
  Activity
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export default function DashboardHome({ onStartNewSession, onViewSession, onViewAllSessions }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalSessions: 0,
    avgScore: 0,
    latestScore: 0,
    improvementPercent: '+0%',
    recentSessions: []
  });
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    try {
      const res = await api.getStatsOverview();
      if (res.success && res.stats) {
        setStats(res.stats);
      }
    } catch (e) {
      console.error('Failed to load stats overview', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const totalSessions = stats.totalSessions || 0;
  const latestScore = stats.latestScore || 0;
  const avgScore = stats.avgScore || 0;
  const improvement = stats.improvementPercent || '+0%';
  const recentSessions = stats.recentSessions || [];

  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = latestScore > 0 ? circumference - (latestScore / 100) * circumference : circumference;

  const getScenarioIcon = (scenarioId) => {
    switch (scenarioId) {
      case 'linkedin': return Camera;
      case 'client_meeting': return Users;
      default: return Briefcase;
    }
  };

  return (
    <div className="w-full space-y-6 animate-fadeIn">
      
      {/* Top Banner with Welcome and New Session */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
              AI Presentation Studio
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
            Welcome back, {user?.name ? user.name.split(' ')[0] : (user?.email ? user.email.split('@')[0] : 'User')}! 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Ready to practice your presentation, posture, and real-life readiness today?
          </p>
        </div>

        <button
          onClick={onStartNewSession}
          className="py-3 px-6 rounded-2xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 flex-shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Start New Session</span>
        </button>
      </div>

      {/* Hero 2-Column Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
        
        {/* Continue Your Progress Card (Left Column) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-1 block">
                Latest Presentation Target
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 font-display">
                {recentSessions.length > 0 ? recentSessions[0].scenario_title : 'Interview Preparation'}
              </h3>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {recentSessions.length > 0 ? recentSessions[0].formatted_date : 'Ready for coaching practice'}
              </p>
            </div>

            {/* Circular Readiness Gauge */}
            <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  className="text-slate-100"
                  strokeWidth="8"
                  stroke="currentColor"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  className="text-brand-600 transition-all duration-1000 ease-out"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-extrabold text-slate-900 font-display">
                  {latestScore > 0 ? latestScore : '--'}
                </span>
                <span className="text-[9px] font-semibold text-slate-400">/100</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Target: Reach <strong className="text-slate-800 font-semibold">85+ Readiness Score</strong>
            </span>
            <button
              onClick={onStartNewSession}
              className="px-4 py-2 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold text-xs rounded-xl transition-all inline-flex items-center gap-1.5"
            >
              <span>Practice Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Quick Stats Column (Right Column) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 block">
            Coaching Stats
          </span>

          <div className="space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs sm:text-sm font-semibold text-slate-600">Total Practice Sessions</span>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold text-slate-900">{totalSessions}</span>
                <span className="text-emerald-500 text-xs">↑</span>
              </div>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs sm:text-sm font-semibold text-slate-600">Average Readiness</span>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold text-slate-900">{avgScore > 0 ? avgScore : '--'}</span>
                <span className="text-slate-400 text-xs font-normal">/100</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-semibold text-slate-600">Improvement Rate</span>
              <span className="text-xs sm:text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">
                {improvement}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Recent Sessions Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-sm w-full">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-display">
              Recent Sessions
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Your recorded coaching sessions and AI scores</p>
          </div>

          {recentSessions.length > 0 && (
            <button
              onClick={onViewAllSessions}
              className="text-xs font-bold text-brand-600 hover:text-brand-700 hover:underline"
            >
              View All ({totalSessions})
            </button>
          )}
        </div>

        {recentSessions.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <Activity className="w-12 h-12 text-slate-300 mx-auto mb-3 stroke-[1.5]" />
            <p className="text-sm font-semibold text-slate-700">No practice sessions yet</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Start your first session to speak your goal, upload a photo, and get personalized voice + vision AI coaching!
            </p>
            <button
              onClick={onStartNewSession}
              className="mt-4 px-5 py-2.5 rounded-xl gradient-brand text-white font-bold text-xs shadow-md inline-flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Start First Session</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentSessions.map((s) => {
              const Icon = getScenarioIcon(s.scenario_id);
              return (
                <div
                  key={s.id}
                  onClick={() => onViewSession(s.id)}
                  className="py-4 px-2 sm:px-3 flex items-center justify-between hover:bg-slate-50/80 rounded-2xl cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                        {s.scenario_title}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {s.formatted_date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      {s.overall_score > 0 ? (
                        <>
                          <span className="text-base font-extrabold text-slate-900 font-display">
                            {s.overall_score}
                          </span>
                          <span className="text-xs text-slate-400 font-normal">/100</span>
                        </>
                      ) : (
                        <span className="text-xs font-semibold px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full border border-amber-200">
                          In Progress
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 group-hover:text-brand-600 transition-all" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
