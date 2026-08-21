import React from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  Smile, 
  Layers, 
  Sun, 
  Frame, 
  Shirt, 
  Activity,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function AnalysisResultsStep({ session, attempt, onProceedToCoaching, onBack }) {
  const overallScore = attempt?.overall_score || 61;
  const postureScore = attempt?.posture_score || 48;
  const framingScore = attempt?.framing_score || 72;
  const lightingScore = attempt?.lighting_score || 81;
  const backgroundScore = attempt?.background_score || 78;
  const outfitScore = attempt?.outfit_score || 65;

  const metrics = [
    { label: 'Posture', score: postureScore, icon: Activity, lowText: 'Needs attention', color: 'text-amber-600', barColor: 'bg-amber-500' },
    { label: 'Framing', score: framingScore, icon: Frame, lowText: 'Fair', color: 'text-blue-600', barColor: 'bg-blue-500' },
    { label: 'Lighting', score: lightingScore, icon: Sun, lowText: 'Great', color: 'text-emerald-600', barColor: 'bg-emerald-500' },
    { label: 'Background', score: backgroundScore, icon: Layers, lowText: 'Good', color: 'text-indigo-600', barColor: 'bg-indigo-500' },
    { label: 'Outfit Fit', score: outfitScore, icon: Shirt, lowText: 'Moderate', color: 'text-purple-600', barColor: 'bg-purple-500' },
  ];

  // Circular gauge calculation
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (overallScore / 100) * circumference;

  return (
    <div className="max-w-xl mx-auto px-4 py-6 sm:py-10 animate-fadeIn">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <span className="text-xs font-semibold px-3 py-1 bg-brand-50 text-brand-700 rounded-full border border-brand-200">
          Step 3 of 3: AI Analysis
        </span>
      </div>

      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-1 block">
          AI Vision Analysis
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
          Here's what I see 🔍
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Analysis based on your goal: <strong className="text-slate-800 font-semibold">{session?.scenario_title || 'Interview Preparation'}</strong>
        </p>
      </div>

      {/* Main Analysis Card matching wireframe Screen 11 */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xl shadow-slate-200/50">
        
        {/* Score Dial & Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          
          {/* Circular Readiness Score Gauge (Left Column) */}
          <div className="sm:col-span-5 flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Overall Readiness
            </span>

            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  className="text-slate-200"
                  strokeWidth="8"
                  stroke="currentColor"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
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
                <span className="text-3xl font-extrabold text-slate-900 font-display">
                  {overallScore}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">/100</span>
              </div>
            </div>

            <span className={`mt-2 text-xs font-bold px-2.5 py-0.5 rounded-full ${
              overallScore >= 80 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {overallScore >= 80 ? 'Ready! 🎉' : 'Needs Polish 💡'}
            </span>
          </div>

          {/* 5 Dimensional Progress Bars (Right Column) */}
          <div className="sm:col-span-7 space-y-3.5">
            {metrics.map((m, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700 flex items-center gap-1.5">
                    <m.icon className={`w-3.5 h-3.5 ${m.color}`} />
                    {m.label}
                  </span>
                  <span className="text-slate-900 font-bold">
                    {m.score}<span className="text-slate-400 font-normal">/100</span>
                  </span>
                </div>

                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-700 ${m.barColor}`}
                    style={{ width: `${m.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Reassuring Coach Note matching wireframe */}
        <div className="mt-6 p-4 rounded-2xl bg-brand-50/70 border border-brand-100 flex items-center gap-3">
          <span className="text-xl">🤗</span>
          <p className="text-xs sm:text-sm font-medium text-brand-900">
            <strong>Don't worry!</strong> We'll improve this step by step. Let's fix your top priority area first.
          </p>
        </div>

        {/* Next Action Button */}
        <button
          onClick={onProceedToCoaching}
          className="w-full mt-6 py-3.5 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <span>View Coach's Advice</span>
          <ArrowRight className="w-4 h-4" />
        </button>

      </div>

    </div>
  );
}
