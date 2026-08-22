import React, { useState, useEffect, useRef } from 'react';
import { Mail, CheckCircle2, RefreshCw, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { sendVerificationOtpEmail } from '../../services/emailjs';

export default function EmailVerificationModal({ onNavigate, navParams }) {
  const { user, verifyEmail } = useAuth();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(45);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const inputRefs = useRef([]);

  const targetEmail = navParams?.email || user?.email || '';

  useEffect(() => {
    let timer = null;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleOtpChange = (index, value) => {
    if (value.length > 1) {
      // Paste handling
      const digits = value.replace(/\D/g, '').split('').slice(0, 6);
      const newOtp = [...otp];
      digits.forEach((d, i) => { newOtp[i] = d; });
      setOtp(newOtp);
      if (inputRefs.current[Math.min(digits.length, 5)]) {
        inputRefs.current[Math.min(digits.length, 5)].focus();
      }
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value.replace(/\D/g, '');
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0 && inputRefs.current[index - 1]) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      setError('Please enter all 6 digits of your verification code.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await verifyEmail(code, targetEmail);
      if (res.success) {
        setSuccess(true);
        setTimeout(() => onNavigate('dashboard'), 1000);
      } else {
        setError(res.error || 'Invalid or expired verification code. Please check your email.');
      }
    } catch (err) {
      setError('Verification network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    setResending(true);
    setError('');
    
    try {
      const res = await api.resendVerificationOtp(targetEmail);
      if (res.success && res.otpCode) {
        await sendVerificationOtpEmail({
          to_name: res.name || targetEmail.split('@')[0],
          to_email: targetEmail,
          otp_code: res.otpCode,
        });
      }
      setCountdown(45);
      setOtp(['', '', '', '', '', '']);
      if (inputRefs.current[0]) inputRefs.current[0].focus();
    } catch (err) {
      setError('Failed to resend verification email. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-slate-50">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 sm:p-10 shadow-xl shadow-slate-200/60 border border-slate-100 text-center">
        
        {/* Envelope Icon with verified check */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-3xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 shadow-inner relative">
            <Mail className="w-10 h-10 stroke-[1.5]" />
            <div className="absolute -top-1.5 -right-1.5 w-7 h-7 bg-brand-600 rounded-full flex items-center justify-center text-white shadow-md">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
          Verify your email
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-2">
          We've sent a 6-digit verification code to <br/>
          <strong className="text-slate-800 font-semibold">{targetEmail || 'your email'}</strong>
        </p>

        {error && (
          <div className="mt-4 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
            ⚠️ {error}
          </div>
        )}

        {success ? (
          <div className="my-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm font-semibold flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Email verified! Redirecting to dashboard...
          </div>
        ) : (
          <form onSubmit={handleVerify} className="mt-6 space-y-6">
            {/* 6 Digit Inputs */}
            <div className="flex justify-center gap-2 sm:gap-3">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => inputRefs.current[i] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength="1"
                  value={digit}
                  onChange={e => handleOtpChange(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-bold bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-brand-500 focus:bg-white focus:outline-none transition-all"
                  autoFocus={i === 0}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Verify & Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Resend Link Timer & Change Email */}
        <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 flex flex-col items-center gap-2">
          {countdown > 0 ? (
            <p className="font-medium text-slate-400">
              Resend Code in <span className="text-brand-600 font-bold">00:{countdown < 10 ? `0${countdown}` : countdown}</span>
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
              <span>{resending ? 'Sending...' : 'Resend Code via Email'}</span>
            </button>
          )}

          <div className="flex items-center gap-4 mt-2">
            <button
              onClick={() => onNavigate('signup')}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              Change Email
            </button>
            <span className="text-slate-300">•</span>
            <button
              onClick={() => onNavigate('dashboard')}
              className="text-brand-600 font-semibold hover:underline"
            >
              Skip for now
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
