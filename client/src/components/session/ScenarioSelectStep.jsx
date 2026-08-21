import React from 'react';
import { 
  Briefcase, 
  Coffee, 
  Camera, 
  Presentation, 
  Users, 
  Sparkles, 
  ArrowLeft,
  ChevronRight
} from 'lucide-react';

export const SCENARIOS = [
  {
    id: 'interview',
    title: 'Interview',
    tagline: 'Get interview-ready with confidence',
    icon: Briefcase,
    color: 'from-blue-500/10 to-indigo-500/10 border-blue-200 text-blue-600',
    hoverBorder: 'hover:border-blue-500 hover:shadow-blue-500/10',
    activeBadge: 'bg-blue-600',
    tips: 'Focus on upright posture, formal neckline, and level eye-contact.'
  },
  {
    id: 'casual_outing',
    title: 'Casual Outing',
    tagline: 'Smart casual looks for any outing',
    icon: Coffee,
    color: 'from-amber-500/10 to-orange-500/10 border-amber-200 text-amber-600',
    hoverBorder: 'hover:border-amber-500 hover:shadow-amber-500/10',
    activeBadge: 'bg-amber-600',
    tips: 'Relaxed natural vibes, approachable body language, neat fit.'
  },
  {
    id: 'linkedin',
    title: 'LinkedIn Photo',
    tagline: 'Professional profile photo coaching',
    icon: Camera,
    color: 'from-sky-500/10 to-blue-500/10 border-sky-200 text-sky-600',
    hoverBorder: 'hover:border-sky-500 hover:shadow-sky-500/10',
    activeBadge: 'bg-sky-600',
    tips: 'Close portrait framing, clean head alignment, balanced lighting.'
  },
  {
    id: 'presentation',
    title: 'College Presentation',
    tagline: 'Present with clarity and impact',
    icon: Presentation,
    color: 'from-purple-500/10 to-fuchsia-500/10 border-purple-200 text-purple-600',
    hoverBorder: 'hover:border-purple-500 hover:shadow-purple-500/10',
    activeBadge: 'bg-purple-600',
    tips: 'High energy, open chest stance, clear hand gesture space.'
  },
  {
    id: 'client_meeting',
    title: 'Client Meeting',
    tagline: 'Look professional in client interactions',
    icon: Users,
    color: 'from-emerald-500/10 to-teal-500/10 border-emerald-200 text-emerald-600',
    hoverBorder: 'hover:border-emerald-500 hover:shadow-emerald-500/10',
    activeBadge: 'bg-emerald-600',
    tips: 'Engaged forward posture, executive composure, tidy background.'
  },
  {
    id: 'custom',
    title: 'Custom Goal',
    tagline: 'Describe your own goal and we\'ll coach',
    icon: Sparkles,
    color: 'from-brand-500/10 to-pink-500/10 border-brand-200 text-brand-600',
    hoverBorder: 'hover:border-brand-500 hover:shadow-brand-500/10',
    activeBadge: 'bg-brand-600',
    tips: 'Tell the AI any real-life situation and get personalized analysis.'
  }
];

export default function ScenarioSelectStep({ onSelectScenario, onBack }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10 animate-fadeIn">
      
      {/* Top Back & Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
        <span className="text-xs font-semibold px-3 py-1 bg-brand-50 text-brand-700 rounded-full border border-brand-200">
          Step 1: Choose Scenario
        </span>
      </div>

      <div className="text-center mb-10">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-display">
          Choose your scenario 🎯
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-2 max-w-xl mx-auto">
          Each scenario has a different coaching focus, posture evaluation, and attire criteria.
        </p>
      </div>

      {/* Grid of 6 Scenarios matching wireframe screen 8 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {SCENARIOS.map((sc) => {
          const Icon = sc.icon;
          return (
            <div
              key={sc.id}
              onClick={() => onSelectScenario(sc)}
              className={`group relative bg-white rounded-2xl p-6 border-2 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1 ${sc.hoverBorder} border-slate-100 flex flex-col justify-between`}
            >
              <div>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${sc.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors font-display">
                  {sc.title}
                </h3>
                
                <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                  {sc.tagline}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-brand-600">
                <span>Select & Coach</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Hint */}
      <p className="text-center text-xs text-slate-400 mt-10">
        💡 You can change the scenario anytime during or after the session.
      </p>

    </div>
  );
}
