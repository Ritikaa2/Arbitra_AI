import React, { useEffect } from 'react';
import { 
  Volume2, 
  VolumeX, 
  ArrowRight, 
  Sparkles, 
  RotateCw, 
  Frame, 
  ArrowLeft,
  Lightbulb
} from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';

export default function NextCoachingStep({ session, onTriggerRetake, onSkipToReady, onBack }) {
  const { speak, stopSpeaking, isSpeaking } = useVoice();

  const nextTitle = 'Framing & Camera Distance';
  const nextText = 'Camera thoda peeche rakho aur head ke upar thodi space (2-3 inches headroom) leave karo.';
  const voiceScript = 'Nice improvement on your posture! Next, let us focus on framing. Keep the camera slightly further back and ensure you leave two to three inches of headroom above your head.';

  useEffect(() => {
    speak(voiceScript);
    return () => {
      stopSpeaking();
    };
  }, [voiceScript]);

  return (
    <div className="max-w-xl mx-auto px-4 py-6 sm:py-10 animate-fadeIn">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Comparison</span>
        </button>
        <span className="text-xs font-semibold px-3 py-1 bg-brand-50 text-brand-700 rounded-full border border-brand-200">
          Next Coaching Step
        </span>
      </div>

      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-1 block">
          Fine-Tuning
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
          Nice improvement! 👏
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Next, let's fine-tune your framing and camera distance.
        </p>
      </div>

      {/* Next Priority Card matching wireframe Screen 14 */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xl shadow-slate-200/50">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
          <div>
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200/60">
              Next Priority
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-2 font-display">
              {nextTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Thoda zoom out karo so that your head and shoulders are well framed.
            </p>
          </div>

          {/* Framing Graphic Illustration */}
          <div className="w-20 h-20 rounded-2xl bg-blue-50/80 border border-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
            <Frame className="w-10 h-10 stroke-[1.8]" />
          </div>
        </div>

        {/* Instructions */}
        <div className="space-y-4">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              What to do:
            </h4>
            <p className="text-sm text-slate-800 leading-relaxed font-medium">
              {nextText}
            </p>
          </div>

          {/* Audio Coach Voice */}
          <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
                isSpeaking ? 'bg-rose-500 animate-pulse' : 'gradient-brand'
              }`}>
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {isSpeaking ? 'Coach is speaking...' : 'Voice Advice'}
                </p>
                <p className="text-[11px] text-slate-500">Listen in Hindi / English</p>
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
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-brand-700 hover:bg-brand-100 shadow-sm border border-brand-200 transition-all flex items-center gap-1.5"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{isSpeaking ? 'Pause' : 'Hear It'}</span>
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 space-y-2.5">
          <button
            onClick={onTriggerRetake}
            className="w-full py-3.5 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            <span>I'll try again (Retake)</span>
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            onClick={onSkipToReady}
            className="w-full py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors text-center block"
          >
            Skip and View Final Readiness Certificate
          </button>
        </div>

      </div>

    </div>
  );
}
