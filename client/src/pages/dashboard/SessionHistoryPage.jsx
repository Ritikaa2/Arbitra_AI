import React, { useState, useEffect } from 'react';
import { 
  History, 
  Star, 
  Search, 
  Filter, 
  PlusCircle, 
  Briefcase, 
  Camera, 
  Users, 
  Coffee, 
  Presentation, 
  Sparkles,
  ChevronRight,
  Trash2,
  Calendar,
  Layers,
  Activity
} from 'lucide-react';
import { api } from '../../services/api';

export default function SessionHistoryPage({ onStartNewSession, onViewSession }) {
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'favorites'
  const [scenarioFilter, setScenarioFilter] = useState('all');
  const [sessions, setSessions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const loadSessions = async () => {
    setLoading(true);
    try {
      const res = await api.getSessions({
        isFavorite: activeTab === 'favorites' ? 'true' : undefined,
        scenario: scenarioFilter !== 'all' ? scenarioFilter : undefined,
        search: searchTerm || undefined
      });
      if (res.success) {
        setSessions(res.sessions || []);
      }
    } catch (e) {
      console.error('Failed to load history', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, [activeTab, scenarioFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadSessions();
  };

  const handleToggleFavorite = async (e, sessionId) => {
    e.stopPropagation();
    try {
      const res = await api.toggleFavorite(sessionId);
      if (res.success) {
        setSessions(sessions.map(s => s.id === sessionId ? { ...s, is_favorite: res.is_favorite ? 1 : 0 } : s));
      }
    } catch (err) {}
  };

  const handleDeleteSession = async (e, sessionId) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this coaching session?')) return;
    try {
      const res = await api.deleteSession(sessionId);
      if (res.success) {
        setSessions(sessions.filter(s => s.id !== sessionId));
      }
    } catch (err) {}
  };

  const getIcon = (scenarioId) => {
    switch (scenarioId) {
      case 'linkedin': return Camera;
      case 'casual_outing': return Coffee;
      case 'presentation': return Presentation;
      case 'client_meeting': return Users;
      default: return Briefcase;
    }
  };

  return (
    <div className="w-full space-y-6 animate-fadeIn">
      
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 mb-1 inline-block">
            Practice Logs
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
            Your Coaching Sessions 🗂️
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review detailed reports, attempt histories, and performance trends over time.
          </p>
        </div>

        <button
          onClick={onStartNewSession}
          className="py-3 px-5 rounded-2xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2 flex-shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ New Session</span>
        </button>
      </div>

      {/* Tabs & Search Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
        
        {/* All vs Favorites Toggle & Scenario dropdown */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
                activeTab === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              All Sessions
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'favorites' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Favorites</span>
            </button>
          </div>

          <select
            value={scenarioFilter}
            onChange={(e) => setScenarioFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="all">All Scenarios</option>
            <option value="interview">Interview</option>
            <option value="linkedin">LinkedIn Photo</option>
            <option value="client_meeting">Client Meeting</option>
            <option value="presentation">Presentation</option>
            <option value="casual_outing">Casual Outing</option>
          </select>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by goal or title..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
          />
        </form>

      </div>

      {/* Sessions List */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-sm">
        {sessions.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <Activity className="w-12 h-12 text-slate-300 mx-auto mb-3 stroke-[1.5]" />
            <p className="text-sm font-semibold text-slate-700">No sessions match your filter</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Start a new session or clear your search filters to view your history.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {sessions.map((s) => {
              const Icon = getIcon(s.scenario_id);
              return (
                <div
                  key={s.id}
                  onClick={() => onViewSession(s.id)}
                  className="py-4 px-2 sm:px-3 flex items-center justify-between hover:bg-slate-50/80 rounded-2xl cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors truncate">
                          {s.scenario_title}
                        </h3>
                        {s.is_favorite ? (
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 flex-shrink-0" />
                        ) : null}
                      </div>

                      <p className="text-xs text-slate-500 mt-0.5 truncate max-w-md">
                        "{s.goal_text}"
                      </p>

                      <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        <span>{s.formatted_date}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      {s.overall_score > 0 ? (
                        <>
                          <span className="text-lg sm:text-xl font-extrabold text-slate-900 font-display">
                            {s.overall_score}
                          </span>
                          <span className="text-xs text-slate-400 font-normal">/100</span>
                        </>
                      ) : (
                        <span className="text-xs font-semibold px-2.5 py-0.5 bg-amber-50 text-amber-700 rounded-full border border-amber-200">
                          In Progress
                        </span>
                      )}
                    </div>

                    <button
                      onClick={(e) => handleToggleFavorite(e, s.id)}
                      title="Toggle Favorite"
                      className="p-2 text-slate-300 hover:text-amber-400 transition-colors hidden sm:block rounded-lg hover:bg-slate-100"
                    >
                      <Star className={`w-4 h-4 ${s.is_favorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>

                    <button
                      onClick={(e) => handleDeleteSession(e, s.id)}
                      title="Delete Session"
                      className="p-2 text-slate-300 hover:text-rose-600 transition-colors hidden sm:block rounded-lg hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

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
