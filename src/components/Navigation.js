// Navigation Component for EcoSphere AI
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Zap, 
  MessageSquare, 
  UploadCloud, 
  Trophy, 
  Map, 
  Settings, 
  Menu, 
  X, 
  Flame, 
  Sparkles, 
  Leaf, 
  Key
} from 'lucide-react';
import { useAppState } from '../context/AppState';
import GlassCard from './GlassCard';

export default function Navigation() {
  const pathname = usePathname();
  const { profile, points, streak, level, geminiKey, setApiKey, triggerCelebration } = useAppState();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(geminiKey);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'What-If Simulator', path: '/simulator', icon: Zap },
    { name: 'AI Coach', path: '/coach', icon: MessageSquare },
    { name: 'Upload Bill', path: '/upload', icon: UploadCloud },
    { name: 'Gamification', path: '/gamification', icon: Trophy },
    { name: 'Eco-Map', path: '/map', icon: Map },
  ];

  // Don't show nav on landing page hero if not onboarded (but let's show it if onboarded or dashboard pages)
  const isLandingPage = pathname === '/';
  
  const handleSaveSettings = (e) => {
    e.preventDefault();
    setApiKey(tempApiKey);
    setSettingsOpen(false);
    triggerCelebration();
  };

  return (
    <>
      <nav className="sticky top-0 z-50 w-full px-4 py-4 md:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="glass-panel flex h-16 items-center justify-between rounded-2xl px-6">
            
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-emerald to-brand-sky shadow-lg shadow-brand-emerald/20">
                <Leaf className="h-5 w-5 text-white" />
              </div>
              <span>EcoSphere <span className="bg-gradient-to-r from-brand-emerald to-brand-sky bg-clip-text text-transparent">AI</span></span>
            </Link>

            {/* Desktop Navigation */}
            {profile.isOnboarded && (
              <div className="hidden items-center gap-1 lg:flex">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-brand-emerald/20 to-brand-sky/20 text-white border border-brand-emerald/30'
                          : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${isActive ? 'text-brand-emerald' : ''}`} />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Right widgets (Streaks, Level, Settings) */}
            <div className="hidden items-center gap-4 lg:flex">
              {profile.isOnboarded && (
                <>
                  {/* Streak Widget */}
                  <div className="flex items-center gap-1.5 rounded-xl bg-orange-500/10 border border-orange-500/20 px-3 py-1.5 text-xs font-semibold text-orange-400">
                    <Flame className="h-4 w-4 fill-orange-500" />
                    <span>{streak} Day Streak</span>
                  </div>

                  {/* Level / XP Widget */}
                  <div className="flex items-center gap-2 rounded-xl bg-brand-emerald/10 border border-brand-emerald/20 px-3 py-1.5 text-xs font-semibold text-brand-emerald">
                    <Sparkles className="h-4 w-4" />
                    <span>Lv.{level}</span>
                    <span className="text-slate-400">({points % 500}/500 XP)</span>
                  </div>
                </>
              )}

              {/* Settings Toggle */}
              <button
                onClick={() => {
                  setTempApiKey(geminiKey);
                  setSettingsOpen(true);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-brand-emerald/30 text-slate-300 hover:text-white transition-all cursor-pointer"
                title="Configure Gemini API"
              >
                <Settings className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Menu & Settings Button */}
            <div className="flex items-center gap-3 lg:hidden">
              <button
                onClick={() => setSettingsOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-slate-300"
              >
                <Settings className="h-4 w-4" />
              </button>
              
              {profile.isOnboarded && (
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-slate-300"
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              )}
            </div>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {profile.isOnboarded && mobileMenuOpen && (
          <div className="mx-auto mt-2 max-w-7xl lg:hidden">
            <GlassCard className="flex flex-col gap-2 p-4 animate-fadeIn">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-brand-emerald/20 to-brand-sky/20 text-white border border-brand-emerald/30'
                        : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
              
              {/* Mobile Stats Summary */}
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-4">
                <div className="flex items-center justify-center gap-1.5 rounded-xl bg-orange-500/10 border border-orange-500/20 py-2.5 text-sm font-semibold text-orange-400">
                  <Flame className="h-4 w-4 fill-orange-500" />
                  <span>{streak} Day Streak</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-emerald/10 border border-brand-emerald/20 py-2.5 text-sm font-semibold text-brand-emerald">
                  <Sparkles className="h-4 w-4" />
                  <span>Level {level}</span>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </nav>

      {/* Settings Modal (Gemini API Configuration) */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/70 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md">
            <GlassCard className="relative border-brand-emerald/30 shadow-2xl shadow-brand-emerald/10">
              <button
                onClick={() => setSettingsOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-brand-emerald/10 rounded-xl text-brand-emerald border border-brand-emerald/20">
                  <Key className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">System Settings</h3>
                  <p className="text-xs text-slate-400">Configure AI engine keys and overrides</p>
                </div>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Gemini API Key
                  </label>
                  <input
                    type="password"
                    placeholder="AIzaSy..."
                    value={tempApiKey}
                    onChange={(e) => setTempApiKey(e.target.value)}
                    className="w-full glass-input px-4 py-3 text-sm focus:border-brand-emerald focus:ring-1 focus:ring-brand-emerald/30"
                  />
                  <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                    Leave blank to use **Local Sandbox Mode** (using smart heuristics to parse bills and answer chats locally). Provide an API key to enable live Gemini AI coach responses and multimodal bill scanning.
                  </p>
                </div>

                <div className="rounded-xl bg-brand-sky/10 border border-brand-sky/20 p-3 text-xs text-brand-sky flex items-start gap-2.5">
                  <Sparkles className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>
                    Your key is stored securely in your browser's local storage and is sent directly to Google APIs without passing through any intermediate servers.
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-semibold hover:bg-white/5 text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-emerald to-brand-teal hover:opacity-90 text-xs font-bold text-white shadow-lg shadow-brand-emerald/20 cursor-pointer"
                  >
                    Save Configuration
                  </button>
                </div>
              </form>
            </GlassCard>
          </div>
        </div>
      )}
    </>
  );
}
