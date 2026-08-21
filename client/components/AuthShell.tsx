'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Gavel,
  KeyRound,
  LockKeyhole,
  LogOut,
  Mail,
  Radio,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Wand2
} from 'lucide-react';

type AuthMode = 'login' | 'register' | 'forgot';

interface SessionUser {
  id: string;
  name: string;
  email: string;
  provider: string;
  createdAt?: string;
  lastLoginAt?: string;
}

interface AuthSession {
  user: SessionUser;
  token: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
const STORAGE_KEY = 'dovakil_auth_session';

export function AuthShell({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      setLoaded(true);
      return;
    }

    try {
      const parsed = JSON.parse(raw) as AuthSession;
      setSession(parsed);
      fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${parsed.token}` }
      }).then((res) => {
        if (!res.ok) {
          window.localStorage.removeItem(STORAGE_KEY);
          setSession(null);
        }
      }).catch(() => {});
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setLoaded(true);
    }
  }, []);

  const saveSession = (next: AuthSession) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSession(next);
  };

  const logout = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  };

  if (!loaded) {
    return <div className="min-h-screen bg-[#081018]" />;
  }

  if (!session) {
    return <AuthScreen onAuthenticated={saveSession} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,#163451_0,#081018_34%,#0A0D10_72%)] text-[#EAF2F8] selection:bg-[#46B3A7]/30">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B1117]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#46B3A7] text-[#061012] shadow-lg shadow-[#46B3A7]/20">
              <Gavel className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-heading text-lg font-bold tracking-tight text-white">DO VAKIL</span>
              <span className="hidden sm:block text-[11px] font-mono text-[#9AA8B7] truncate">Authenticated negotiation command center</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1 text-xs font-mono">
            <Link href="/" className="rounded-md px-3 py-2 text-[#EAF2F8] hover:bg-white/10 transition-colors">Call Stage</Link>
            <Link href="/costs" className="rounded-md px-3 py-2 text-[#9AA8B7] hover:bg-white/10 hover:text-white transition-colors">Costs</Link>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-[#F6C85F] text-[#101418] text-xs font-bold">
                {session.user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="text-xs leading-tight">
                <span className="block text-white font-semibold">{session.user.name}</span>
                <span className="block text-[#9AA8B7]">{session.user.provider}</span>
              </span>
            </div>
            <button
              onClick={logout}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#EAF2F8] hover:bg-[#FF5A5F]/15 hover:text-[#FFB3B5] transition-colors"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">{children}</main>

      <footer className="border-t border-white/10 bg-[#080D12]/90 py-4 text-xs font-mono text-[#8FA0AF]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Do Vakil secure multi-agent workspace</span>
          <span>RAG policies | Live supervisor | Offline fallback</span>
        </div>
      </footer>
    </div>
  );
}

function AuthScreen({ onAuthenticated }: { onAuthenticated: (session: AuthSession) => void }) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const heading = useMemo(() => {
    if (mode === 'register') return 'Create your secure desk';
    if (mode === 'forgot') return 'Reset account access';
    return 'Welcome back to Do Vakil';
  }, [mode]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || mode === 'forgot') return;

    const id = 'google-identity-script';
    if (!document.getElementById(id)) {
      const script = document.createElement('script');
      script.id = id;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  }, [mode]);

  const requestAuth = async (path: string, body: Record<string, string>) => {
    const url = `${API_BASE}${path}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : null;

    if (!res.ok || !data?.success) {
      if (!data) {
        throw new Error(`Auth API not found at ${url}. Restart the backend server so the new auth routes load.`);
      }
      throw new Error(data.error || 'Authentication failed.');
    }

    return data;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      if (mode === 'forgot') {
        const data = await requestAuth('/api/auth/forgot-password', { email });
        setMessage(data.message || 'Reset instructions sent.');
        return;
      }

      const data = await requestAuth(mode === 'register' ? '/api/auth/register' : '/api/auth/login', {
        name,
        email,
        password
      });
      onAuthenticated({ user: data.user, token: data.token });
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const credential = await getGoogleCredential(email, name);
      const data = await requestAuth('/api/auth/google', { credential });
      onAuthenticated({ user: data.user, token: data.token });
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071018] text-[#EAF2F8] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(70,179,167,0.28),transparent_28%),radial-gradient(circle_at_86%_12%,rgba(246,200,95,0.18),transparent_24%),linear-gradient(145deg,#071018_0%,#10212B_48%,#090D11_100%)]" />
      <div className="relative min-h-screen grid lg:grid-cols-[1.08fr_0.92fr]">
        <section className="flex flex-col justify-between px-5 py-6 md:px-10 lg:px-14">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#46B3A7] text-[#061012] shadow-xl shadow-[#46B3A7]/25">
              <Gavel className="h-6 w-6" />
            </span>
            <div>
              <div className="font-heading text-2xl font-bold text-white">Do Vakil</div>
              <div className="text-xs font-mono text-[#9AA8B7]">Secure negotiation intelligence</div>
            </div>
          </div>

          <div className="max-w-3xl py-12 lg:py-0">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#46B3A7]/35 bg-[#46B3A7]/10 px-3 py-1.5 text-xs font-mono text-[#8BE0D4]">
              <ShieldCheck className="h-3.5 w-3.5" /> Authenticated AI workspace
            </div>
            <h1 className="font-heading text-4xl md:text-6xl font-bold leading-[1.02] text-white">
              Premium control room for fair debt negotiation.
            </h1>
            <p className="mt-5 max-w-2xl text-sm md:text-base leading-7 text-[#B9C5D0]">
              Login unlocks the call stage, policy RAG, supervisor ledger, human advocate controls, offline sync, and token cost observability in one secure cockpit.
            </p>

            <div className="mt-8 grid sm:grid-cols-3 gap-3">
              {[
                ['Live agents', Radio],
                ['Policy guardrails', BadgeCheck],
                ['Email recovery', KeyRound]
              ].map(([label, Icon]: any) => (
                <div key={label} className="rounded-lg border border-white/10 bg-white/[0.045] p-4 backdrop-blur">
                  <Icon className="h-5 w-5 text-[#F6C85F]" />
                  <div className="mt-3 text-sm font-semibold text-white">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4 text-xs font-mono text-[#8FA0AF]">
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-[#46B3A7]" /> JWT sessions</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-[#46B3A7]" /> Google sign-in</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-[#46B3A7]" /> EmailJS reset</span>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 pb-8 lg:p-10">
          <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#0C141C]/85 p-5 md:p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl">
            <div className="mb-5 flex rounded-xl border border-white/10 bg-white/[0.04] p-1 text-xs font-mono">
              <button onClick={() => setMode('login')} className={`flex-1 rounded-lg px-3 py-2 transition-colors ${mode === 'login' ? 'bg-white text-[#081018]' : 'text-[#9AA8B7] hover:text-white'}`}>Login</button>
              <button onClick={() => setMode('register')} className={`flex-1 rounded-lg px-3 py-2 transition-colors ${mode === 'register' ? 'bg-white text-[#081018]' : 'text-[#9AA8B7] hover:text-white'}`}>Register</button>
              <button onClick={() => setMode('forgot')} className={`flex-1 rounded-lg px-3 py-2 transition-colors ${mode === 'forgot' ? 'bg-white text-[#081018]' : 'text-[#9AA8B7] hover:text-white'}`}>Forgot</button>
            </div>

            <div className="mb-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6C85F] text-[#101418]">
                {mode === 'register' ? <UserPlus className="h-5 w-5" /> : mode === 'forgot' ? <KeyRound className="h-5 w-5" /> : <LockKeyhole className="h-5 w-5" />}
              </div>
              <h2 className="mt-4 font-heading text-2xl font-bold text-white">{heading}</h2>
              <p className="mt-2 text-sm text-[#9AA8B7]">
                {mode === 'forgot' ? 'Enter your email and EmailJS will send reset instructions.' : 'Use Google or your email credentials to enter the workspace.'}
              </p>
            </div>

            {mode !== 'forgot' && (
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading}
                className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white text-[#101418] px-4 py-3 text-sm font-semibold hover:bg-[#EAF2F8] disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4 text-[#D29B21]" /> Continue with Google
              </button>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === 'register' && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-mono text-[#9AA8B7]">Full name</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} className="auth-input" placeholder="Rahul Sharma" />
                </label>
              )}

              <label className="block">
                <span className="mb-1.5 block text-xs font-mono text-[#9AA8B7]">Email</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F8294]" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="auth-input pl-10" placeholder="you@company.com" required />
                </div>
              </label>

              {mode !== 'forgot' && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-mono text-[#9AA8B7]">Password</span>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F8294]" />
                    <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="auth-input pl-10 pr-10" placeholder="Minimum 8 characters" required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#9AA8B7] hover:bg-white/10 hover:text-white" title={showPassword ? 'Hide password' : 'Show password'}>
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </label>
              )}

              {error && <div className="rounded-lg border border-[#FF5A5F]/30 bg-[#FF5A5F]/10 px-3 py-2 text-xs text-[#FFB3B5]">{error}</div>}
              {message && <div className="rounded-lg border border-[#46B3A7]/30 bg-[#46B3A7]/10 px-3 py-2 text-xs text-[#8BE0D4]">{message}</div>}

              <button type="submit" disabled={loading} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#46B3A7] px-4 py-3 text-sm font-bold text-[#061012] shadow-lg shadow-[#46B3A7]/20 hover:bg-[#66D4C8] disabled:opacity-60">
                {loading ? 'Please wait...' : mode === 'forgot' ? 'Send reset email' : mode === 'register' ? 'Create account' : 'Login securely'}
                {!loading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
              </button>
            </form>

            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.035] p-3 text-xs leading-5 text-[#9AA8B7]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white"><Wand2 className="h-3.5 w-3.5 text-[#F6C85F]" /> Setup note:</span> Google needs `NEXT_PUBLIC_GOOGLE_CLIENT_ID`. Forgot password sends through EmailJS when server EmailJS keys are configured.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

async function getGoogleCredential(email: string, name: string) {
  if (!GOOGLE_CLIENT_ID) {
    const safeEmail = email || 'google.user@dovakil.local';
    const safeName = name || 'Google User';
    return `demo-google:${safeEmail}:${safeName}`;
  }

  return new Promise<string>((resolve, reject) => {
    const startedAt = Date.now();
    const waitForGoogle = () => {
      const google = (window as any).google;
      if (!google?.accounts?.id) {
        if (Date.now() - startedAt > 5000) {
          reject(new Error('Google sign-in script did not load.'));
          return;
        }
        window.setTimeout(waitForGoogle, 100);
        return;
      }

      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response: any) => resolve(response.credential)
      });
      google.accounts.id.prompt((notification: any) => {
        if (notification.isNotDisplayed?.() || notification.isSkippedMoment?.()) {
          reject(new Error('Google prompt was closed.'));
        }
      });
    };
    waitForGoogle();
  });
}
