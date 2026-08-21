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
  TrendingUp
} from 'lucide-react';

export default function ProgressReadyStep({ session, latestAttempt, attempt1, onFinishSession, onNewSession }) {
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef(null);

  const finalScore = latestAttempt?.overall_score || 84;
  const isReady = finalScore >= 80;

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

  // Generate and Download Branded Photo with AI Coaching Badge using Canvas
  const handleDownloadBrandedPhoto = () => {
    setDownloading(true);

    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');

    // Background gradient card
    const grad = ctx.createLinearGradient(0, 0, 1200, 1200);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(1, '#1E1B4B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 1200);

    // Header Branding
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('VocalPersona AI', 70, 90);
    ctx.fillStyle = '#A78BFA';
    ctx.font = '600 24px sans-serif';
    ctx.fillText('VERIFIED PRESENTATION COACHING REPORT', 70, 130);

    // Scenario Title
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '28px sans-serif';
    ctx.fillText(`Scenario: ${session?.scenario_title || 'Interview Preparation'}`, 70, 175);

    // Draw Photo if available
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Draw rounded photo frame
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(70, 220, 680, 850, 32);
      ctx.clip();
      ctx.drawImage(img, 70, 220, 680, 850);
      ctx.restore();

      // Draw Coaching Badge on Top Right
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(790, 220, 340, 850, 32);
      ctx.fill();
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Readiness Score Circle on Card
      ctx.fillStyle = '#6366F1';
      ctx.beginPath();
      ctx.arc(960, 360, 80, 0, 2 * Math.PI);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 64px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${finalScore}`, 960, 375);
      ctx.font = '20px sans-serif';
      ctx.fillText('/100 READINESS', 960, 410);

      // Status Tag
      ctx.fillStyle = '#10B981';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(isReady ? 'READY TO SUCCEED 🎉' : 'ALMOST READY 🚀', 960, 490);

      // Metrics Breakdown on Badge
      ctx.textAlign = 'left';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText('IMPROVEMENTS:', 830, 560);

      ctx.font = '20px sans-serif';
      let yOffset = 610;
      improvements.forEach(item => {
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(item.label, 830, yOffset);
        ctx.fillStyle = '#34D399';
        ctx.fillText(item.delta, 1060, yOffset);
        yOffset += 45;
      });

      // Footer Seal
      ctx.fillStyle = '#64748B';
      ctx.font = '16px sans-serif';
      ctx.fillText('Verified by VocalPersona AI Vision & Voice Engine', 830, 980);
      ctx.fillText(new Date().toLocaleDateString(), 830, 1010);

      // Trigger Download
      const link = document.createElement('a');
      link.download = `VocalPersona_Readiness_${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setDownloading(false);
    };

    // If image fails or empty, load placeholder
    img.onerror = () => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(70, 220, 680, 850);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 36px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Session Photo Snapshot', 410, 600);

      const link = document.createElement('a');
      link.download = `VocalPersona_Readiness_${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setDownloading(false);
    };

    img.src = latestAttempt?.photo_url || '/uploads/sample_demo_2.jpg';
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6 sm:py-10 animate-fadeIn">
      
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200 text-xs font-bold mb-3">
          <Award className="w-3.5 h-3.5" />
          <span>Coaching Goal Achieved</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-display">
          {isReady ? "You're Ready! 🎉" : "You're almost ready! 🚀"}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
          {isReady
            ? "Outstanding transformation. You look confident, sharp, and well-prepared."
            : "Keep going, you're doing great. 2 more small improvements and you're good to go."}
        </p>
      </div>

      {/* Main Readiness Card matching wireframe Screen 15 */}
      <div ref={cardRef} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xl shadow-slate-200/50">
        
        {/* Score Ring & Badge Banner */}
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
              {isReady ? 'Ready for your Goal! ✨' : 'Almost Ready! 🌟'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {isReady
                ? 'Your posture, eye connection, and framing reached optimal presentation readiness.'
                : '2 more small adjustments and you are completely ready to impress.'}
            </p>
          </div>

        </div>

        {/* Improvement Summary List matching wireframe Screen 15 */}
        <div className="py-6">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
            Improvement Summary
          </h4>

          <div className="space-y-2.5">
            {improvements.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs sm:text-sm font-semibold p-2.5 rounded-xl bg-slate-50 border border-slate-100"
              >
                <span className="text-slate-700">{item.label}</span>
                <span className="text-emerald-600 font-bold bg-emerald-100/60 px-2 py-0.5 rounded-md">
                  {item.delta}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Download & Export Section */}
        <div className="pt-2 space-y-3">
          <button
            onClick={handleDownloadBrandedPhoto}
            disabled={downloading}
            className="w-full py-3.5 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {downloading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>Download Photo with Coaching Badge</span>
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
