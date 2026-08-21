import React, { useState } from 'react';
import { 
  Settings, 
  Volume2, 
  Key, 
  User, 
  ShieldCheck, 
  Sparkles, 
  Save, 
  Sliders,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useVoice } from '../../context/VoiceContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const { 
    speechRate, 
    setSpeechRate, 
    speechPitch, 
    setSpeechPitch, 
    language, 
    setLanguage, 
    voices, 
    selectedVoice, 
    setSelectedVoice,
    speak 
  } = useVoice();

  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem('vocalpersona_gemini_key') || '');
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('vocalpersona_gemini_key', geminiKey.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleTestVoice = () => {
    speak('Hello! I am your VocalPersona AI Coach. Shoulders straight rakho, you are doing great!');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6 animate-fadeIn">
      
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
          Coach Settings & AI Config ⚙️
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Customize your voice coach speed, language, and AI Vision configuration.
        </p>
      </div>

      {saved && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm rounded-2xl font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Settings saved successfully!
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Voice Coach Settings */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-xl shadow-slate-200/40 space-y-5">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <Volume2 className="w-5 h-5 text-brand-600" />
            <h3 className="text-base font-bold text-slate-900 font-display">
              Voice Coach Audio Settings (Web Speech API)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Language / Accent
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="en-IN">English (India) / Hinglish</option>
                <option value="en-US">English (United States)</option>
                <option value="hi-IN">Hindi (India)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Speech Speed ({speechRate}x)
              </label>
              <input
                type="range"
                min="0.8"
                max="1.3"
                step="0.05"
                value={speechRate}
                onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                className="w-full accent-brand-600 mt-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Available Browser Voices ({voices.length} detected)
            </label>
            <select
              value={selectedVoice ? selectedVoice.name : ''}
              onChange={(e) => {
                const v = voices.find(voice => voice.name === e.target.value);
                if (v) setSelectedVoice(v);
              }}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {voices.map((v, i) => (
                <option key={i} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleTestVoice}
              className="px-4 py-2 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Test Audio Coach Voice</span>
            </button>
          </div>
        </div>

        {/* Gemini Vision API Key */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-xl shadow-slate-200/40 space-y-4">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <Key className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900 font-display">
                Gemini Vision AI Engine (Optional)
              </h3>
              <p className="text-xs text-slate-400">
                Built-in Computer Vision heuristics work 100% without an external key. You can also connect your own Gemini key.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Google Gemini API Key
            </label>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* Account Profile Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-xl shadow-slate-200/40">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 mb-4">
            <User className="w-5 h-5 text-slate-600" />
            <h3 className="text-base font-bold text-slate-900 font-display">
              User Profile
            </h3>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-slate-900">{user?.name || 'Arjun Sharma'}</p>
              <p className="text-xs text-slate-500">{user?.email || 'demo@vocalpersona.ai'}</p>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Verified Coach Account</span>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="py-3 px-8 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>

      </form>

    </div>
  );
}
