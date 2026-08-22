import React, { useState } from 'react';
import { Mail, ArrowLeft, Send, CheckCircle2, Lock, Eye, EyeOff, Key, Sparkles, RefreshCw, Check } from 'lucide-react';
import { api } from '../../services/api';
import { sendPasswordResetEmail } from '../../services/emailjs';

export default function ForgotPasswordPage({ onNavigate }) {
  const [step, setStep] = useState('request'); // 'request' | 'verify'
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Password validation rules
  const hasMinLength = newPassword.length >= 8;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(newPassword);
  const isPasswordValid = hasMinLength && hasUpper && hasLower && hasNumber && hasSpecial;

  // Step 1: User enters email -> Dispatch OTP to Email ONLY
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      // 1. Call backend to generate secure OTP
      const res = await api.forgotPassword(email.trim());
      if (res.success) {
        // 2. Dispatch real email via EmailJS template to user's inbox
        const resetLink = `${window.location.origin}/?token=${res.resetCode}`;
        await sendPasswordResetEmail({
          to_name: res.name || email.split('@')[0],
          to_email: email.trim(),
          reset_code: res.resetCode,
          reset_link: resetLink,
        });

        // 3. Move to Step 2 (Verify OTP & Change Password)
        // NOTE: OTP is sent to user's email inbox ONLY and NEVER displayed on screen!
        setStep('verify');
      } else {
        setError(res.error || 'Failed to dispatch reset email. Please verify your email.');
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: User enters the OTP code from their email + New Password
  const handleVerifyAndReset = async (e) => {
    e.preventDefault();
    setError('');

    if (!otpCode.trim()) {
      setError('Please enter the 6-digit OTP code sent to your email.');
      return;
    }

    if (!isPasswordValid) {
      setError('Please make sure your new password meets all 5 security requirements below.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.resetPassword(otpCode.trim(), newPassword);
      if (res.success) {
        setSuccessMsg('Password updated successfully! Redirecting to login...');
        setTimeout(() => {
          onNavigate('login');
        }, 2000);
      } else {
        setError(res.error || 'Invalid or expired OTP code. Please check your email inbox.');
      }
    } catch (err) {
      setError('Failed to update password. Please check your OTP code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-slate-50 relative">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 sm:p-10 shadow-xl shadow-slate-200/60 border border-slate-100 relative">
        
        {/* Top Navigation */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => onNavigate('login')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Login</span>
          </button>
        </div>

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 mb-4 shadow-sm">
            {step === 'request' ? (
              <Mail className="w-8 h-8 stroke-[1.5]" />
            ) : (
              <Lock className="w-8 h-8 stroke-[1.5]" />
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
            {step === 'request' ? 'Forgot Password? 🔐' : 'Enter Verification Code 📩'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed max-w-xs">
            {step === 'request'
              ? 'Enter your registered email address to receive a secure 6-digit OTP code.'
              : `We've sent a 6-digit OTP to ${email}. Check your inbox and enter it below.`}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium flex items-start gap-2">
            <span className="flex-shrink-0 mt-0.5">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* STEP 1: Enter Email */}
        {step === 'request' && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Send OTP via Email</span>
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-slate-500 pt-3">
              Remember your password?{' '}
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="font-bold text-brand-600 hover:text-brand-700 hover:underline"
              >
                Login
              </button>
            </p>
          </form>
        )}

        {/* STEP 2: Enter OTP received in Email & Set New Password */}
        {step === 'verify' && (
          <form onSubmit={handleVerifyAndReset} className="space-y-4 animate-fadeIn">
            
            {/* Email confirmation info */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
              <span className="text-slate-600 truncate max-w-[220px]">
                Email: <b>{email}</b>
              </span>
              <button
                type="button"
                onClick={() => {
                  setStep('request');
                  setError('');
                }}
                className="text-brand-600 hover:underline font-semibold text-[11px]"
              >
                Change
              </button>
            </div>

            {/* 6-Digit OTP Code Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                6-Digit Verification Code (From Email)
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit OTP"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base font-mono tracking-widest text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all font-bold text-center"
                />
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                New Strong Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new strong password"
                  required
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password Requirements Checklist */}
              <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1 text-[11px]">
                <p className="font-bold text-slate-600 uppercase tracking-wider text-[10px]">
                  Password Requirements:
                </p>
                <div className="grid grid-cols-2 gap-1">
                  <span className={`flex items-center gap-1 font-medium ${hasMinLength ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {hasMinLength ? <Check className="w-3 h-3 text-emerald-600 flex-shrink-0" /> : <span className="w-3 h-3 text-center">•</span>}
                    8+ Characters
                  </span>
                  <span className={`flex items-center gap-1 font-medium ${hasUpper ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {hasUpper ? <Check className="w-3 h-3 text-emerald-600 flex-shrink-0" /> : <span className="w-3 h-3 text-center">•</span>}
                    Uppercase (A-Z)
                  </span>
                  <span className={`flex items-center gap-1 font-medium ${hasLower ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {hasLower ? <Check className="w-3 h-3 text-emerald-600 flex-shrink-0" /> : <span className="w-3 h-3 text-center">•</span>}
                    Lowercase (a-z)
                  </span>
                  <span className={`flex items-center gap-1 font-medium ${hasNumber ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {hasNumber ? <Check className="w-3 h-3 text-emerald-600 flex-shrink-0" /> : <span className="w-3 h-3 text-center">•</span>}
                    Number (0-9)
                  </span>
                </div>
                <div className="pt-0.5">
                  <span className={`flex items-center gap-1 font-medium ${hasSpecial ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {hasSpecial ? <Check className="w-3 h-3 text-emerald-600 flex-shrink-0" /> : <span className="w-3 h-3 text-center">•</span>}
                    Special Symbol (!@#$...)
                  </span>
                </div>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || Boolean(successMsg)}
              className="w-full py-3 rounded-xl gradient-brand text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Verify OTP & Reset Password</span>
                  <Sparkles className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Resend Code Option */}
            <div className="text-center pt-2 flex items-center justify-between text-xs text-slate-500">
              <button
                type="button"
                onClick={handleRequestOtp}
                disabled={loading}
                className="text-brand-600 hover:underline font-semibold flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Resend OTP Code</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="font-bold text-slate-600 hover:text-slate-900"
              >
                Back to Login
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
}
