import React, { useEffect } from 'react';
import { 
  Volume2, 
  VolumeX, 
  ArrowRight, 
  Sparkles, 
  Check, 
  Lightbulb, 
  RotateCw,
  ArrowLeft
} from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';

export default function CoachingFeedbackStep({ session, attempt, onTriggerRetake, onBack }) {
  const { speak, stopSpeaking, isSpeaking } = useVoice();

  const priorityIssue = attempt?.priority_issue || 'Posture';
  const adviceTitle = attempt?.advice_title || 'Posture Improvement';
  const adviceText = attempt?.advice_text || 'Your shoulders seem a little slouched. Shoulders straight rakho, chin slightly up, and camera at eye level.';
  const voiceScript = attempt?.voice_script || 'Let us focus on your posture first. Sit straight, bring your shoulders back, and keep your chin up slightly so you connect directly with the camera.';

  // Optional: Auto play coach voice when opening advice
  useEffect(() => {
    // Speak on initial entry if desired
    speak(voiceScript);
    return () => {
      stopSpeaking();
    };
  }, [voiceScript]);

  return (
    <div className="max-w-xl mx-auto px-4 py-6 sm:py-10 animate-fadeIn">
      
      {/* Step Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Analysis</span>
        </button>
        <span className="text-xs font-semibold px-3 py-1 bg-brand-50 text-brand-700 rounded-full border border-brand-200">
          Coach's Advice
        </span>
      </div>

      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-1 block">
          Personalized Coaching
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
          Coach's Advice 🎯
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Let's focus on the most important improvement first.
        </p>
      </div>

      {/* Advice Card matching wireframe Screen 12 */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xl shadow-slate-200/50">
        
        {/* Priority Improvement Badge & Illustration */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
          <div>
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200/60">
              Priority Improvement
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-2 font-display">
              {priorityIssue}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Your shoulders seem a little slouched. Let's improve your posture first.
            </p>
          </div>

          {/* Pose Illustration Icon Graphic */}
          <div className="w-20 h-20 rounded-2xl bg-indigo-50/80 border border-indigo-100 flex items-center justify-center text-brand-600 flex-shrink-0 relative overflow-hidden">
            <svg className="w-12 h-12 stroke-brand-600" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="7" r="4" />
              <path d="M5.5 21v-2a6.5 6.5 0 0 1 13 0v2" />
              <path d="M9 13h6" strokeDasharray="2 2" className="text-brand-400 stroke-brand-400" />
            </svg>
            <div className="absolute bottom-1 right-1 flex gap-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-brand-600"></span>
            </div>
          </div>
        </div>

        {/* Actionable Instructions (English & Hinglish) */}
        <div className="space-y-4">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              What to do:
            </h4>
            <p className="text-sm text-slate-800 leading-relaxed font-medium">
              {adviceText}
            </p>
          </div>

          {/* Web Speech API Voice Coach Bar ("Hear It") */}
          <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
                isSpeaking ? 'bg-rose-500 animate-pulse' : 'gradient-brand'
              }`}>
                {isSpeaking ? <Volume2 className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {isSpeaking ? 'AI Coach Speaking...' : 'Audio Coach Guidance'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {isSpeaking ? 'Listen closely to tips' : 'Hear voice feedback in real-time'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (isSpeaking) {
                  stopSpeaking();
                } else {
                  speak(voiceScript);
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                isSpeaking
                  ? 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                  : 'bg-white text-brand-700 hover:bg-brand-100 shadow-sm border border-brand-200'
              }`}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-brand-600" />
                  <span>Hear It</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Action Button: Got it, I'll try */}
        <button
          onClick={onTriggerRetake}
          className="w-full mt-6 py-3.5 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <span>Got it, I'll try</span>
          <RotateCw className="w-4 h-4" />
        </button>

      </div>

    </div>
  );
}
