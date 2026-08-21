import React, { useState, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  Volume2, 
  Edit3, 
  RotateCcw,
  Languages,
  Activity,
  Gauge
} from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';

export default function VoiceGoalStep({ scenario, onNext, onBack }) {
  const { 
    isListening, 
    transcript, 
    interimTranscript, 
    setTranscript, 
    startListening, 
    stopListening, 
    resetTranscript,
    audioLevel,
    language,
    setLanguage
  } = useVoice();

  const [typedGoal, setTypedGoal] = useState('');
  const [useManualInput, setUseManualInput] = useState(false);
  const [speechStartTime, setSpeechStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);

  // Suggested Hinglish & English prompt chips matching Screen 9
  const SUGGESTIONS = {
    interview: [
      "Mera kal software engineering interview hai.",
      "Mujhe professional look ke liye prepare karna hai.",
      "First job interview hai, formal attire check karwana hai."
    ],
    casual_outing: [
      "Weekend brunch outing ke liye smart casual look chahiye.",
      "Friends ke saath dinner date pe jaa raha hu, look review karo."
    ],
    linkedin: [
      "LinkedIn profile photo improve karni hai.",
      "Executive portrait look chahiye with sharp framing."
    ],
    presentation: [
      "College final year presentation ke liye confident look chahiye.",
      "Conference keynote speaker stance optimize karna hai."
    ],
    client_meeting: [
      "International client pitch meeting hai 1 ghante me.",
      "Executive client discussion ke liye composure review karo."
    ],
    custom: [
      "Describe your own goal in Hindi, English, or Hinglish!"
    ]
  };

  const currentSuggestions = SUGGESTIONS[scenario?.id] || SUGGESTIONS.interview;
  const activeGoalText = (transcript + ' ' + interimTranscript).trim() || typedGoal;

  // Real-time Speech Pace (WPM) & Filler words calculator
  useEffect(() => {
    if (isListening && !speechStartTime) {
      setSpeechStartTime(Date.now());
    } else if (!isListening) {
      setSpeechStartTime(null);
    }
  }, [isListening]);

  useEffect(() => {
    if (activeGoalText && speechStartTime) {
      const words = activeGoalText.trim().split(/\s+/).length;
      const elapsedMinutes = (Date.now() - speechStartTime) / 60000;
      if (elapsedMinutes > 0.05) {
        const calculatedWpm = Math.min(240, Math.round(words / elapsedMinutes));
        setWpm(calculatedWpm);
      }
    }
  }, [activeGoalText, speechStartTime]);

  // Filler words detection ("um", "uh", "like", "actually", "matlab", "toh")
  const countFillerWords = () => {
    if (!activeGoalText) return 0;
    const fillers = ['um', 'uh', 'like', 'actually', 'matlab', 'toh', 'yaani'];
    const lower = activeGoalText.toLowerCase();
    let count = 0;
    fillers.forEach(f => {
      const regex = new RegExp(`\\b${f}\\b`, 'g');
      const matches = lower.match(regex);
      if (matches) count += matches.length;
    });
    return count;
  };

  const fillerCount = countFillerWords();

  const handleSelectSuggestion = (text) => {
    setTranscript(text);
    setTypedGoal(text);
  };

  const handleContinue = () => {
    const finalGoal = activeGoalText || `Prepare for my upcoming ${scenario?.title || 'event'}`;
    onNext(finalGoal);
  };

  return (
    <div className="w-full max-w-3xl mx-auto py-4 sm:py-6 animate-fadeIn">
      
      {/* Step Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Change Scenario</span>
        </button>
        <span className="text-xs font-bold px-3 py-1 bg-brand-50 text-brand-700 rounded-full border border-brand-200">
          Step 1 of 3: Voice Goal
        </span>
      </div>

      {/* Main Title */}
      <div className="text-center mb-6">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-display">
          Tell me your goal 🎙️
        </h1>
        <p className="text-sm text-slate-500 mt-1.5">
          Speak naturally in English or Hinglish, I'll understand and evaluate your goal.
        </p>

        {/* Language selector toggle */}
        <div className="inline-flex items-center gap-2 mt-3 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
          <Languages className="w-3.5 h-3.5 ml-1 text-slate-400" />
          <button
            onClick={() => setLanguage('en-IN')}
            className={`px-2.5 py-1 rounded-lg transition-all ${language === 'en-IN' ? 'bg-white text-brand-700 shadow-sm' : 'hover:text-slate-900'}`}
          >
            English (India)
          </button>
          <button
            onClick={() => setLanguage('hi-IN')}
            className={`px-2.5 py-1 rounded-lg transition-all ${language === 'hi-IN' ? 'bg-white text-brand-700 shadow-sm' : 'hover:text-slate-900'}`}
          >
            Hindi / Hinglish
          </button>
        </div>
      </div>

      {/* Interactive Pulsing Voice Orb matching Screen 9 */}
      <div className="flex flex-col items-center justify-center my-6 relative">
        {/* Central Orb Button */}
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          style={{
            transform: isListening ? `scale(${1 + (audioLevel / 200)})` : 'scale(1)',
            boxShadow: isListening
              ? `0 0 ${20 + audioLevel}px rgba(99, 102, 241, 0.6)`
              : '0 10px 25px -5px rgba(99, 102, 241, 0.3)'
          }}
          className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center text-white relative z-10 transition-all duration-150 cursor-pointer ${
            isListening
              ? 'bg-gradient-to-tr from-rose-500 via-purple-600 to-indigo-600 animate-pulse'
              : 'gradient-brand hover:scale-105 active:scale-95'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="w-9 h-9 mb-1" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Listening...</span>
            </>
          ) : (
            <>
              <Mic className="w-9 h-9 mb-1" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Tap to Speak</span>
            </>
          )}
        </button>

        {/* Live Audio Waveform Bars */}
        <div className="flex items-center gap-1 mt-5 h-8">
          {[40, 70, 90, 100, 75, 45, 85, 95, 60, 40].map((h, i) => (
            <div
              key={i}
              className={`w-1 rounded-full transition-all duration-100 ${
                isListening ? 'bg-brand-600' : 'bg-slate-200'
              }`}
              style={{
                height: isListening ? `${Math.max(8, (audioLevel * (h / 100)) * 0.45)}px` : '6px'
              }}
            />
          ))}
        </div>
      </div>

      {/* Real-time Transcription Box & Live Speech Clarity Meters */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm relative mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-brand-600" />
            Your Goal Transcript
          </span>
          {activeGoalText && (
            <button
              onClick={() => {
                resetTranscript();
                setTypedGoal('');
              }}
              className="text-xs font-semibold text-slate-400 hover:text-rose-600 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        {useManualInput ? (
          <textarea
            rows="3"
            value={typedGoal}
            onChange={(e) => {
              setTypedGoal(e.target.value);
              setTranscript(e.target.value);
            }}
            placeholder="Type your goal here (e.g. 'Mera kal software engineering interview hai, help me prepare')..."
            className="w-full text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0 resize-none"
            autoFocus
          />
        ) : (
          <div className="min-h-[55px] text-sm sm:text-base text-slate-800">
            {transcript ? (
              <p className="font-medium text-slate-900">
                "{transcript}" <span className="text-brand-500 italic">{interimTranscript}</span>
              </p>
            ) : isListening ? (
              <p className="text-slate-400 italic animate-pulse">Listening to your voice... Speak your goal!</p>
            ) : (
              <p className="text-slate-400">
                Tap the microphone orb above and speak, or select a pre-made suggestion below.
              </p>
            )}
          </div>
        )}

        {/* Live Speech Metrics (Speed & Fillers) */}
        {activeGoalText && (
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-slate-600 font-medium">
              <Gauge className="w-3.5 h-3.5 text-indigo-500" />
              <span>Pace: <strong>{wpm > 0 ? `${wpm} WPM` : 'Normal'}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600 font-medium">
              <Activity className="w-3.5 h-3.5 text-emerald-500" />
              <span>Filler Words: <strong>{fillerCount}</strong></span>
            </div>
          </div>
        )}

        <button
          onClick={() => setUseManualInput(!useManualInput)}
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>{useManualInput ? 'Switch back to Voice Orb' : 'You can also type instead'}</span>
        </button>
      </div>

      {/* Suggested Prompt Chips */}
      <div className="mb-6">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          Examples & Suggestions:
        </p>
        <div className="flex flex-col gap-2">
          {currentSuggestions.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectSuggestion(item)}
              className="text-left text-xs sm:text-sm p-3 rounded-2xl bg-white hover:bg-brand-50 hover:text-brand-700 hover:border-brand-200 border border-slate-200/70 text-slate-700 transition-all flex items-center justify-between group shadow-sm"
            >
              <span>"{item}"</span>
              <Sparkles className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>
      </div>

      {/* Action Button */}
      <div className="flex justify-end">
        <button
          onClick={handleContinue}
          className="w-full sm:w-auto px-8 py-3.5 rounded-2xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <span>Next: Capture Photo</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
