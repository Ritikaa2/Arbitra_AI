import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Download, 
  Sparkles, 
  CheckCircle2, 
  Share2, 
  ArrowRight, 
  Award, 
  RotateCcw,
  LayoutDashboard,
  ShieldCheck,
  TrendingUp,
  Image as ImageIcon
} from 'lucide-react';

export default function ProgressReadyStep({ session, latestAttempt, attempt1, onFinishSession, onNewSession }) {
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef(null);

  const finalScore = latestAttempt?.overall_score || 84;
  const isReady = finalScore >= 80;
  const photoUrl = latestAttempt?.photo_url || latestAttempt?.enhanced_photo_url || '/uploads/sample_demo_2.jpg';

  // Trigger celebration confetti on mount
  useEffect(() => {
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {}
  }, []);

  const improvements = [
    { label: 'Posture', delta: '+28', positive: true },
    { label: 'Framing', delta: '+8', positive: true },
    { label: 'Lighting', delta: '+2', positive: true },
    { label: 'Background', delta: '+2', positive: true },
    { label: 'Outfit Fit', delta: '+5', positive: true },
  ];

  // Circular gauge calculation
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (finalScore / 100) * circumference;

  // Download Pure Image (ONLY the best pose photo, clean without any card details)
  const handleDownloadBestPoseImage = async () => {
    setDownloading(true);
    try {
      // Fetch image blob to trigger clean direct file download
      const response = await fetch(photoUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `Best_Pose_Portrait_${session?.scenario_id || 'linkedin'}_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      // Fallback simple link download
      const link = document.createElement('a');
      link.href = photoUrl;
      link.download = `Best_Pose_Portrait_${Date.now()}.jpg`;
      link.target = '_blank';
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6 sm:py-10 animate-fadeIn">
      
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200 text-xs font-bold mb-3">
          <Award className="w-3.5 h-3.5" />
          <span>Best Pose Achieved</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-display">
          {isReady ? "You're Ready! 🎉" : "You're almost ready! 🚀"}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
          {isReady
            ? "Outstanding transformation! Your posture, lighting, and attire are ready for LinkedIn."
            : "Keep going, you're doing great. 2 more small improvements and you're good to go."}
        </p>
      </div>

      {/* Main Readiness Card */}
      <div ref={cardRef} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6">
        
        {/* Score Ring & Status */}
        <div className="flex items-center gap-6 pb-6 border-b border-slate-100">
          
          {/* Circular Gauge */}
          <div className="relative w-24 h-24 flex items-center justify-center flex-shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                className="text-slate-100"
                strokeWidth="8"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                className="text-emerald-500 transition-all duration-1000 ease-out"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-slate-900 font-display">
                {finalScore}
              </span>
              <span className="text-[10px] font-semibold text-slate-400">/100</span>
            </div>
          </div>

          {/* Status Message */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-display">
              {isReady ? 'Optimal Pose & Readiness! ✨' : 'Almost Ready! 🌟'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {isReady
                ? 'Your posture, head angle, and framing reached peak LinkedIn presentation standards.'
                : 'Small adjustments made, looking sharp!'}
            </p>
          </div>

        </div>

        {/* Clean Transformed Photo Preview */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Your Best Pose Portrait:
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              ✓ Clean High-Res Photo
            </span>
          </div>

          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border-2 border-brand-500/30 shadow-md relative group">
            <img
              src={photoUrl}
              alt="Best Pose Photo"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg">
              ✨ Score {finalScore}/100
            </div>
          </div>
        </div>

        {/* Improvement Summary List */}
        <div className="py-2">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Key Metric Highlights
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {improvements.slice(0, 3).map((item, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-semibold flex items-center justify-between"
              >
                <span className="text-slate-600">{item.label}</span>
                <span className="text-emerald-600 font-bold bg-emerald-100/70 px-1.5 py-0.5 rounded">
                  {item.delta}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pure Photo Download Action (ONLY image, no report card details) */}
        <div className="pt-2 space-y-3">
          <button
            onClick={handleDownloadBestPoseImage}
            disabled={downloading}
            className="w-full py-3.5 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {downloading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>Download Best Pose Photo (High Quality Image)</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onNewSession}
              className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Practice Another Goal</span>
            </button>

            <button
              onClick={onFinishSession}
              className="py-2.5 px-3 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Go to Dashboard</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
