import React, { useState } from 'react';
import { 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  TrendingUp, 
  Sliders, 
  Grid, 
  CheckCircle2, 
  Layers
} from 'lucide-react';

export default function RetakeCompareStep({ session, attempt1, attempt2, onProceedNext, onProceedToReady, onBack }) {
  const [sliderPos, setSliderPos] = useState(50); // 0 to 100 for interactive slider
  const [viewMode, setViewMode] = useState('sideBySide'); // 'sideBySide' or 'splitSlider'

  const a1 = attempt1 || {
    overall_score: 61,
    posture_score: 48,
    framing_score: 72,
    lighting_score: 81,
    background_score: 76,
    outfit_score: 65,
    photo_url: '/uploads/sample_demo_1.jpg',
    created_at: '10:15 AM'
  };

  const a2 = attempt2 || {
    overall_score: 77,
    posture_score: 76,
    framing_score: 78,
    lighting_score: 83,
    background_score: 78,
    outfit_score: 70,
    photo_url: '/uploads/sample_demo_2.jpg',
    created_at: '10:25 AM'
  };

  const delta = (val2, val1) => {
    const diff = val2 - val1;
    return diff >= 0 ? `+${diff}` : `${diff}`;
  };

  const metricRows = [
    { name: 'Posture', a1: a1.posture_score, a2: a2.posture_score },
    { name: 'Framing', a1: a1.framing_score, a2: a2.framing_score },
    { name: 'Lighting', a1: a1.lighting_score, a2: a2.lighting_score },
    { name: 'Background', a1: a1.background_score, a2: a2.background_score },
    { name: 'Outfit Fit', a1: a1.outfit_score, a2: a2.outfit_score },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 sm:py-10 animate-fadeIn">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <span className="text-xs font-semibold px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
          Attempt 2 Comparison
        </span>
      </div>

      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1 block">
          Progress Measured
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
          Great! Let's see the improvement 🚀
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Compare your first attempt with your new retake.
        </p>

        {/* View Mode Toggle */}
        <div className="inline-flex items-center gap-1 mt-3 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
          <button
            onClick={() => setViewMode('sideBySide')}
            className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
              viewMode === 'sideBySide' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Side-by-Side</span>
          </button>
          <button
            onClick={() => setViewMode('splitSlider')}
            className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
              viewMode === 'splitSlider' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Interactive Split Slider</span>
          </button>
        </div>
      </div>

      {/* Comparison Visuals matching wireframe Screen 13 */}
      {viewMode === 'sideBySide' ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
          
          {/* Attempt 1 Card */}
          <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200 shadow-sm flex flex-col items-center">
            <div className="flex items-center justify-between w-full mb-2">
              <span className="text-xs font-bold text-slate-600">Attempt 1</span>
              <span className="text-[10px] text-slate-400">10:15 AM</span>
            </div>
            
            <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 relative mb-3">
              {a1.photo_url ? (
                <img src={a1.photo_url} alt="Attempt 1" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-medium">
                  Attempt 1 Photo
                </div>
              )}
            </div>

            <div className="text-center">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-800 font-display">
                {a1.overall_score}
              </span>
              <span className="text-xs text-slate-400 font-medium">/100</span>
            </div>
          </div>

          {/* Attempt 2 Card */}
          <div className="bg-white rounded-2xl p-3 sm:p-4 border-2 border-brand-500/40 shadow-md shadow-brand-500/10 flex flex-col items-center relative">
            <div className="absolute -top-2.5 right-3 bg-brand-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Latest
            </div>

            <div className="flex items-center justify-between w-full mb-2">
              <span className="text-xs font-bold text-brand-700">Attempt 2</span>
              <span className="text-[10px] text-slate-400">10:25 AM</span>
            </div>

            <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-brand-200 relative mb-3">
              {a2.photo_url ? (
                <img src={a2.photo_url} alt="Attempt 2" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-medium">
                  Attempt 2 Photo
                </div>
              )}
            </div>

            <div className="text-center">
              <span className="text-2xl sm:text-3xl font-extrabold text-brand-600 font-display">
                {a2.overall_score}
              </span>
              <span className="text-xs text-brand-400 font-medium">/100</span>
              <span className="ml-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                +{a2.overall_score - a1.overall_score}
              </span>
            </div>
          </div>

        </div>
      ) : (
        /* Interactive Split Image Comparison Slider */
        <div className="mb-6 bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden select-none">
            {/* Attempt 2 (Underneath) */}
            <img
              src={a2.photo_url || a1.photo_url}
              alt="Attempt 2"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute top-3 right-3 bg-brand-600/90 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-lg">
              Attempt 2 ({a2.overall_score})
            </div>

            {/* Attempt 1 (Clipped on top) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${sliderPos}%` }}
            >
              <img
                src={a1.photo_url}
                alt="Attempt 1"
                className="absolute inset-0 w-full h-full object-cover max-w-none"
                style={{ width: '100%', height: '100%' }}
              />
              <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                Attempt 1 ({a1.overall_score})
              </div>
            </div>

            {/* Drag Handle Divider Line */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-white shadow-xl cursor-ew-resize flex items-center justify-center pointer-events-none"
              style={{ left: `calc(${sliderPos}% - 2px)` }}
            >
              <div className="w-8 h-8 rounded-full bg-white text-slate-800 shadow-md flex items-center justify-center text-xs font-bold border border-slate-200">
                ↔
              </div>
            </div>

            {/* Range Input Overlay */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />
          </div>
          <p className="text-center text-[11px] text-slate-400 mt-2 font-medium">
            Drag the handle to slide between Attempt 1 and Attempt 2
          </p>
        </div>
      )}

      {/* Metric Delta Table matching wireframe Screen 13 */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm mb-6">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
          Detailed Metric Progress:
        </h4>

        <div className="divide-y divide-slate-100 text-xs sm:text-sm font-semibold">
          {metricRows.map((row, idx) => {
            const diff = row.a2 - row.a1;
            return (
              <div key={idx} className="py-2.5 flex items-center justify-between">
                <span className="text-slate-700 w-28">{row.name}</span>
                
                <div className="flex items-center gap-4 flex-1 justify-end">
                  <span className="text-slate-400 font-medium">{row.a1}</span>
                  <span className="text-slate-300">→</span>
                  <span className="text-slate-900 font-bold">{row.a2}</span>
                  <span className={`w-14 text-right font-bold ${diff >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                    {delta(row.a2, row.a1)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <button
          onClick={onProceedNext}
          className="w-full sm:w-1/2 py-3.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-sm transition-all flex items-center justify-center gap-2"
        >
          <span>Next Coaching Step</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          onClick={onProceedToReady}
          className="w-full sm:w-1/2 py-3.5 px-4 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>I'm Ready! View Final Report</span>
        </button>
      </div>

    </div>
  );
}
