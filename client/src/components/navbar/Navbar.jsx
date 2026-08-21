import React from 'react';
import { Mic, Sparkles, User, LogOut, LayoutDashboard, Volume2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ currentView, onNavigate, onOpenDemo }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Mic className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-extrabold text-xl tracking-tight text-slate-900 flex items-center gap-1">
              VocalPersona <span className="text-brand-600">AI</span>
            </span>
          </div>
        </div>

        {/* Center Nav Links (visible on desktop) */}
        {!user && (
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" onClick={(e) => { e.preventDefault(); onNavigate('landing'); }} className="hover:text-brand-600 transition-colors">Features</a>
            <a href="#how-it-works" onClick={(e) => { e.preventDefault(); onNavigate('landing'); }} className="hover:text-brand-600 transition-colors">How It Works</a>
            <a href="#scenarios" onClick={(e) => { e.preventDefault(); onNavigate('landing'); }} className="hover:text-brand-600 transition-colors">Scenarios</a>
            <a href="#pricing" onClick={(e) => { e.preventDefault(); onNavigate('landing'); }} className="hover:text-brand-600 transition-colors">Pricing</a>
            <a href="#about" onClick={(e) => { e.preventDefault(); onNavigate('landing'); }} className="hover:text-brand-600 transition-colors">About</a>
          </nav>
        )}

        {/* Right CTA Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigate('dashboard')}
                className={`px-3.5 py-2 text-sm font-semibold rounded-lg flex items-center gap-2 transition-all ${
                  currentView.startsWith('dashboard') || currentView === 'session'
                    ? 'bg-brand-50 text-brand-700 border border-brand-200'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </button>

              <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block"></div>

              <div className="flex items-center gap-2 pl-1">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="text-sm font-medium text-slate-800 hidden sm:inline-block max-w-[120px] truncate">
                  {user.name}
                </span>
                <button
                  onClick={logout}
                  title="Log out"
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => onNavigate('login')}
                className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-brand-600 transition-colors"
              >
                Login
              </button>
              <button
                onClick={() => onNavigate('signup')}
                className="px-4 py-2 text-sm font-semibold text-white rounded-xl gradient-brand shadow-md shadow-indigo-500/25 hover:opacity-95 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                Get Started
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
