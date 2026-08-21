import React, { useState } from 'react';
import { 
  Mic, 
  Sparkles, 
  Play, 
  ArrowRight, 
  CheckCircle2, 
  Volume2, 
  Activity, 
  Frame, 
  Shirt, 
  Camera, 
  Briefcase, 
  Coffee, 
  Presentation, 
  Users, 
  TrendingUp, 
  Award,
  ChevronRight,
  ShieldCheck,
  Star
} from 'lucide-react';
import { useVoice } from '../context/VoiceContext';
import { SCENARIOS } from '../components/session/ScenarioSelectStep';

export default function LandingPage({ onStartCoaching, onNavigate }) {
  const { speak, isSpeaking, stopSpeaking } = useVoice();
  const [activeTab, setActiveTab] = useState('interview');
  const [showDemoModal, setShowDemoModal] = useState(false);

  const demoVoiceSample = "Welcome to VocalPersona AI! Shoulders straight rakho, chin slightly up, and maintain eye contact with the camera. You are ready to ace your interview!";

  return (
    <div className="w-full min-h-screen bg-[#F8FAFC] overflow-x-hidden">
      
      {/* 1. HERO SECTION matching wireframe Screen 1 */}
      <section className="relative pt-10 pb-20 sm:pt-16 sm:pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-400/15 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6 text-left">
            
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              <span>AI Visual & Voice Coach</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1] font-display">
              Tell it where you’re going. <br />
              <span className="text-slate-800">Show it how you look.</span> <br />
              <span className="gradient-text">We coach you until you’re ready.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 max-w-xl font-normal leading-relaxed">
              Personalized AI coaching for interviews, presentations, casual looks and more. 
              <strong className="font-semibold text-slate-800"> Voice-first. Vision-powered. Results-driven.</strong>
            </p>

            {/* CTA Buttons matching Screen 1 */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onStartCoaching}
                className="px-7 py-3.5 rounded-2xl gradient-brand text-white font-bold text-sm sm:text-base shadow-lg shadow-indigo-500/25 hover:opacity-95 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
              >
                <span>Start Free Coaching</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  if (isSpeaking) {
                    stopSpeaking();
                  } else {
                    speak(demoVoiceSample);
                  }
                }}
                className="px-6 py-3.5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm sm:text-base shadow-sm transition-all flex items-center gap-2"
              >
                <div className="w-6 h-6 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Play className="w-3 h-3 fill-current" />
                </div>
                <span>{isSpeaking ? 'Pause Audio' : 'Hear Coach Demo'}</span>
              </button>
            </div>

            {/* 3 Bottom Badges matching wireframe Screen 1 */}
            <div className="grid grid-cols-3 gap-3 pt-8 border-t border-slate-200/80">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-brand-600 flex items-center justify-center flex-shrink-0">
                  <Mic className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800">Voice + Vision AI</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800">Personalized Coaching</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800">Track & Improve</span>
              </div>
            </div>

          </div>

          {/* Hero Right: Presentation Avatar with Floating Feature Badges matching Screen 1 */}
          <div className="lg:col-span-5 relative flex justify-center">
            
            <div className="relative w-full max-w-sm sm:max-w-md aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-900">
              {/* Presentation Avatar Image */}
              <img 
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80" 
                alt="Confident Presenter" 
                className="w-full h-full object-cover"
              />

              {/* Gradient Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

              {/* 3 Floating Interactive Pills matching Screen 1 */}
              
              {/* Pill 1: Improve Posture */}
              <div className="absolute top-12 -right-2 sm:-right-4 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-2.5 animate-float">
                <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-extrabold text-slate-900">Improve Posture</p>
                  <p className="text-[10px] text-emerald-600 font-bold">+28 Score Leap</p>
                </div>
              </div>

              {/* Pill 2: Better Framing */}
              <div className="absolute top-1/2 -left-2 sm:-left-6 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-2.5 animate-float" style={{ animationDelay: '1s' }}>
                <div className="w-7 h-7 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Frame className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-extrabold text-slate-900">Better Framing</p>
                  <p className="text-[10px] text-blue-600 font-bold">Eye Level Align</p>
                </div>
              </div>

              {/* Pill 3: Right Outfit */}
              <div className="absolute bottom-16 -right-2 sm:-right-4 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-2.5 animate-float" style={{ animationDelay: '2s' }}>
                <div className="w-7 h-7 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Shirt className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-extrabold text-slate-900">Right Outfit</p>
                  <p className="text-[10px] text-purple-600 font-bold">Scenario Suited</p>
                </div>
              </div>

              {/* Bottom Coach Tag */}
              <div className="absolute bottom-4 inset-x-4 bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-white/10 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <span className="text-xs font-semibold">Live Vision & Voice Coach Ready</span>
                </div>
                <span className="text-xs font-bold text-brand-400">84/100 Readiness</span>
              </div>
            </div>

          </div>

        </div>

      </section>

      {/* 2. SCENARIO PREVIEW SECTION matching Screen 8 */}
      <section id="scenarios" className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600 block mb-1">
              Coaching Modes
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-display">
              Ready for every real-life situation
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Select your goal and our AI tailors posture, attire, and lighting coaching for maximum impact.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SCENARIOS.map((sc) => {
              const Icon = sc.icon;
              return (
                <div
                  key={sc.id}
                  onClick={onStartCoaching}
                  className="p-6 rounded-3xl bg-slate-50 border border-slate-200/70 hover:border-brand-500 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-brand-600 mb-4 group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 font-display group-hover:text-brand-600 transition-colors">
                      {sc.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {sc.tagline}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-200/60 font-medium">
                      💡 {sc.tips}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs font-bold text-brand-600">
                    <span>Try Coaching Mode</span>
                    <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 3. HOW IT WORKS 4-STEP TIMELINE */}
      <section id="how-it-works" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600 block mb-1">
            Proven Process
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-display">
            How VocalPersona AI coaches you
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Adaptive, step-by-step guidance until you achieve confident readiness.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          
          {/* Step 1 */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg shadow-slate-200/30 text-center relative">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 font-extrabold text-lg flex items-center justify-center mx-auto mb-4 font-display">
              1
            </div>
            <h4 className="text-base font-bold text-slate-900 mb-1">Speak Your Goal</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Use your voice in English or Hinglish to tell the AI what event you are preparing for.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg shadow-slate-200/30 text-center relative">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 font-extrabold text-lg flex items-center justify-center mx-auto mb-4 font-display">
              2
            </div>
            <h4 className="text-base font-bold text-slate-900 mb-1">Capture or Upload</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Snap a webcam photo with our posture guide overlay or upload an image.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg shadow-slate-200/30 text-center relative">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 font-extrabold text-lg flex items-center justify-center mx-auto mb-4 font-display">
              3
            </div>
            <h4 className="text-base font-bold text-slate-900 mb-1">5-Metric AI Feedback</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Get detailed analysis on Posture, Framing, Lighting, Background, and Outfit fit.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg shadow-slate-200/30 text-center relative">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 font-extrabold text-lg flex items-center justify-center mx-auto mb-4 font-display">
              4
            </div>
            <h4 className="text-base font-bold text-slate-900 mb-1">Retake & Measure</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Retake photo, compare attempts with before/after slider, and download certified photo.
            </p>
          </div>

        </div>

      </section>

      {/* 4. CALL TO ACTION BANNER */}
      <section className="py-16 max-w-6xl mx-auto px-4">
        <div className="rounded-3xl gradient-brand p-8 sm:p-14 text-white text-center shadow-2xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <h2 className="text-3xl sm:text-4xl font-extrabold font-display">
              Ready to look and feel your most confident?
            </h2>
            <p className="text-sm sm:text-base text-brand-100 leading-relaxed">
              Practice your real-life situations with your personal AI presentation coach today.
            </p>
            <div className="pt-2">
              <button
                onClick={onStartCoaching}
                className="px-8 py-4 bg-white text-brand-700 font-extrabold text-sm sm:text-base rounded-2xl shadow-xl hover:bg-brand-50 hover:scale-105 active:scale-95 transition-all inline-flex items-center gap-2"
              >
                <Sparkles className="w-5 h-5 text-brand-600" />
                <span>Start Free Session Now</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-white border-t border-slate-200 text-center text-xs text-slate-400">
        <p>© 2026 VocalPersona AI. All rights reserved. Built with Node.js, React, Tailwind CSS, PostgreSQL & Web Speech API.</p>
      </footer>

    </div>
  );
}
