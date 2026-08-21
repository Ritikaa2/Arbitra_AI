import React, { useState } from 'react';
import { Mail, ArrowLeft, Send, CheckCircle2, Sparkles } from 'lucide-react';
import { api } from '../../services/api';

export default function ForgotPasswordPage({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');
    try {
      const res = await api.forgotPassword(email.trim());
      if (res.success) {
        setSent(true);
        if (res.resetToken) {
          setResetToken(res.resetToken);
        }
      } else {
        setError(res.error || 'Failed to dispatch reset link.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-slate-50">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 sm:p-10 shadow-xl shadow-slate-200/60 border border-slate-100 relative">
        
        {/* Back Link */}
        <button
          onClick={() => onNavigate('login')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {/* Envelope Illustration Icon */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 mb-4 shadow-sm">
            <Mail className="w-8 h-8 stroke-[1.5]" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
            Forgot your password?
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed max-w-xs">
            No worries! Enter your email and we'll send you a password reset link.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
            ⚠️ {error}
          </div>
        )}

        {sent ? (
          <div className="text-center space-y-4 py-2">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs sm:text-sm text-left">
              <p className="font-bold flex items-center gap-1.5 text-emerald-900 mb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Reset link sent!
              </p>
              <p className="text-xs text-emerald-700">
                Check your inbox for <b>{email}</b> and follow the instructions to reset your password.
              </p>
            </div>

            {/* Quick Demo Reset Shortcut */}
            {resetToken && (
              <div className="p-3 bg-brand-50/70 border border-brand-100 rounded-xl text-left">
                <p className="text-[11px] font-semibold text-brand-800 mb-2">
                  Demo Fast Action:
                </p>
                <button
                  onClick={() => onNavigate('reset-password', { token: resetToken })}
                  className="w-full py-2 px-3 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Proceed to Reset Password Page</span>
                </button>
              </div>
            )}

            <button
              onClick={() => onNavigate('login')}
              className="text-xs font-bold text-brand-600 hover:underline pt-2 block w-full"
            >
              Remember your password? Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address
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
                  <span>Send Reset Link</span>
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

      </div>
    </div>
  );
}
