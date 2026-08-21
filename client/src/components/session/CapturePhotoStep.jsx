import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Upload, 
  RefreshCw, 
  Sun, 
  Layers, 
  UserCheck, 
  Eye, 
  ArrowLeft, 
  Sparkles, 
  FlipHorizontal,
  CheckCircle,
  AlertCircle,
  Image as ImageIcon
} from 'lucide-react';

export default function CapturePhotoStep({ scenario, goalText, onCaptureComplete, onBack, attemptNumber = 1 }) {
  const [useCamera, setUseCamera] = useState(true);
  const [streamActive, setStreamActive] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [facingMode, setFacingMode] = useState('user');
  const [analyzing, setAnalyzing] = useState(false);
  const [flash, setFlash] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Initialize Camera Stream
  useEffect(() => {
    let currentStream = null;

    async function startWebcam() {
      if (!useCamera || photoDataUrl) return;

      try {
        setCameraError('');
        const constraints = {
          video: {
            facingMode: facingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        currentStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play();
            setStreamActive(true);
          };
        }
      } catch (err) {
        console.warn('Webcam access error:', err);
        setCameraError('Camera permission not granted or device unavailable. You can upload a photo or use a demo snapshot!');
        setStreamActive(false);
      }
    }

    startWebcam();

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(t => t.stop());
      }
      if (videoRef.current && videoRef.current.srcObject) {
        const s = videoRef.current.srcObject;
        s.getTracks().forEach(t => t.stop());
        videoRef.current.srcObject = null;
      }
      setStreamActive(false);
    };
  }, [useCamera, facingMode, photoDataUrl]);

  // Take Snapshot from Video
  const handleSnap = () => {
    if (!videoRef.current || !canvasRef.current) return;

    setFlash(true);
    setTimeout(() => setFlash(false), 200);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setPhotoDataUrl(dataUrl);

    if (video.srcObject) {
      video.srcObject.getTracks().forEach(t => t.stop());
    }
    setStreamActive(false);
  };

  // Handle File Upload
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setPhotoDataUrl(event.target.result);
      setUseCamera(false);
    };
    reader.readAsDataURL(file);
  };

  // Quick Demo Image selection
  const handleUseDemoPhoto = (url) => {
    setPhotoDataUrl(url);
    setUseCamera(false);
  };

  // Retake Photo
  const handleRetake = () => {
    setPhotoDataUrl(null);
    setUseCamera(true);
  };

  // Proceed with Analysis
  const handleProceed = async () => {
    if (!photoDataUrl) return;
    setAnalyzing(true);
    await onCaptureComplete(photoDataUrl);
    setAnalyzing(false);
  };

  return (
    <div className="w-full max-w-3xl mx-auto py-4 sm:py-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Goal</span>
        </button>
        <span className="text-xs font-bold px-3 py-1 bg-brand-50 text-brand-700 rounded-full border border-brand-200">
          Step 2 of 3: {attemptNumber > 1 ? `Retake (Attempt ${attemptNumber})` : 'Capture Photo'}
        </span>
      </div>

      <div className="text-center mb-6">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-display">
          Let's see how you look right now 📸
        </h1>
        <p className="text-sm text-slate-500 mt-1.5">
          Upload or capture a photo for: <strong className="text-slate-800 font-semibold">{scenario?.title}</strong>
        </p>
      </div>

      {/* Hidden Canvas for snapshot */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Camera / Capture Frame matching wireframe Screen 10 */}
      <div className="relative bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/3] max-w-xl mx-auto flex items-center justify-center">
        
        {/* Flash Effect */}
        {flash && <div className="absolute inset-0 bg-white z-30 transition-opacity animate-fadeOut" />}

        {photoDataUrl ? (
          /* Snapshot Preview */
          <div className="relative w-full h-full">
            <img 
              src={photoDataUrl} 
              alt="Snapshot" 
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 right-4 bg-slate-900/70 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-semibold text-white flex items-center gap-1.5 border border-white/20">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Photo Ready</span>
            </div>
          </div>
        ) : useCamera && !cameraError ? (
          /* Live Webcam Stream */
          <div className="relative w-full h-full flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
            />

            {/* Posture Silhouette Alignment Overlay Guide */}
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center opacity-40">
              <div className="w-44 h-56 border-2 border-dashed border-white/80 rounded-full mb-1 flex items-center justify-center">
                <span className="text-[10px] text-white/90 uppercase tracking-widest bg-black/40 px-2 py-0.5 rounded font-bold">Face Area</span>
              </div>
              <div className="w-72 h-24 border-t-2 border-dashed border-white/70 rounded-t-3xl"></div>
            </div>

            {/* Hint overlay badge */}
            <div className="absolute top-4 left-4 bg-slate-900/60 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-medium text-slate-200 border border-white/10 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Camera Feed
            </div>

            {/* Camera switch button */}
            <button
              onClick={() => setFacingMode(f => f === 'user' ? 'environment' : 'user')}
              className="absolute top-4 right-4 bg-slate-900/60 backdrop-blur-md p-2 rounded-full text-white hover:bg-slate-800 transition-colors border border-white/10"
              title="Switch Camera"
            >
              <FlipHorizontal className="w-4 h-4" />
            </button>
          </div>
        ) : (
          /* Upload Fallback Screen */
          <div className="p-8 text-center text-slate-300">
            <Upload className="w-12 h-12 text-slate-400 mx-auto mb-3 stroke-[1.5]" />
            <p className="text-sm font-semibold text-white">Upload your photo</p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
              {cameraError || 'Drag and drop an image here or browse from your device'}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-md transition-all inline-flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Browse Image</span>
              </button>
              <button
                onClick={() => handleUseDemoPhoto('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-all inline-flex items-center gap-1.5"
              >
                <ImageIcon className="w-3.5 h-3.5 text-brand-400" />
                <span>Use Sample Photo</span>
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Action Buttons matching Screen 10 */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6 max-w-xl mx-auto">
        {photoDataUrl ? (
          <>
            <button
              type="button"
              onClick={handleRetake}
              className="w-full sm:w-1/2 py-3 px-4 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-sm transition-all flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retake Photo</span>
            </button>

            <button
              type="button"
              disabled={analyzing}
              onClick={handleProceed}
              className="w-full sm:w-1/2 py-3 px-4 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>AI Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Analyze My Look</span>
                </>
              )}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-1/2 py-3 px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4 text-slate-500" />
              <span>Upload Photo</span>
            </button>

            {useCamera && streamActive && (
              <button
                type="button"
                onClick={handleSnap}
                className="w-full sm:w-1/2 py-3 px-4 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" />
                <span>Take Photo</span>
              </button>
            )}
          </>
        )}
      </div>

      {/* 4 Pro Tips matching wireframe Screen 10 */}
      <div className="mt-8 pt-6 border-t border-slate-200/80">
        <p className="text-center text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
          Tips for best results:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="flex flex-col items-center text-center p-3 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-1.5">
              <Sun className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800">Good Lighting</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Face well lit</span>
          </div>

          <div className="flex flex-col items-center text-center p-3 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-1.5">
              <Layers className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800">Clear Background</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Minimal clutter</span>
          </div>

          <div className="flex flex-col items-center text-center p-3 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center mb-1.5">
              <UserCheck className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800">Upper Body Visible</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Chest & shoulders</span>
          </div>

          <div className="flex flex-col items-center text-center p-3 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1.5">
              <Eye className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800">At Eye Level</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Direct camera gaze</span>
          </div>
        </div>
      </div>

    </div>
  );
}
