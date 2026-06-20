// Landing Page for EcoSphere AI
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Leaf, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  ChevronRight, 
  Zap, 
  Bot, 
  UploadCloud, 
  Trophy, 
  Map, 
  TrendingDown, 
  Globe
} from 'lucide-react';
import { useAppState } from '../context/AppState';
import GlassCard from '../components/GlassCard';

export default function LandingPage() {
  const router = useRouter();
  const { profile } = useAppState();
  
  // Interactive preview slider state (miles driven per week)
  const [previewMiles, setPreviewMiles] = useState(120);
  const [previewGasBill, setPreviewGasBill] = useState(50);
  const [previewFootprint, setPreviewFootprint] = useState(0);

  // Auto-calculate preview footprint
  useEffect(() => {
    // Gasoline car factor = 0.40 kg/mile, gas bill factor = 4.2 kg/$
    const carEmissions = (previewMiles * 0.40 * 52) / 1000;
    const gasEmissions = (previewGasBill * 4.2 * 12) / 1000;
    // Add default values for diet, flights, waste
    const baseEmissions = 2.4 + 0.95 + 1.2;
    setPreviewFootprint(Number((carEmissions + gasEmissions + baseEmissions).toFixed(1)));
  }, [previewMiles, previewGasBill]);

  const handleStart = () => {
    if (profile.isOnboarded) {
      router.push('/dashboard');
    } else {
      router.push('/onboarding');
    }
  };

  return (
    <div className="relative w-full space-y-24 py-10 md:py-16">
      
      {/* Background grids and glowing gradients */}
      <div className="absolute top-[-10%] left-10 right-10 h-[600px] grid-bg opacity-40 pointer-events-none z-0" />

      {/* Hero Section */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center relative z-10">
        
        {/* Left Column: Platform pitch */}
        <div className="lg:col-span-7 space-y-6 text-left">
          
          {/* Micro-pill badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-emerald/10 border border-brand-emerald/20 px-3.5 py-1.5 text-xs font-semibold text-brand-emerald">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Introducing EcoSphere AI v1.0</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl leading-[1.1]">
            Electrify your lifestyle.<br />
            Track <span className="bg-gradient-to-r from-brand-emerald via-brand-teal to-brand-sky bg-clip-text text-transparent">Carbon Footprints</span>
          </h1>

          <p className="text-base text-slate-400 max-w-xl leading-relaxed">
            EcoSphere AI is a premium carbon tracking and sustainability platform. Empower your daily routines with automated bill scanning, real-time analytics, What-If simulators, and a Gemini-powered personal coach.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={handleStart}
              className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-brand-emerald via-brand-teal to-brand-sky hover:opacity-95 text-sm font-bold text-white rounded-2xl shadow-xl shadow-brand-emerald/20 transition cursor-pointer"
            >
              {profile.isOnboarded ? 'Launch Dashboard' : 'Calculate Carbon Score'} <ArrowRight className="h-4.5 w-4.5" />
            </button>
            <Link
              href="/dashboard"
              className="flex items-center gap-1 px-5 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-sm font-semibold text-slate-300 transition"
            >
              Explore Sandbox <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Social Proof metrics row */}
          <div className="pt-8 border-t border-white/5 grid grid-cols-3 gap-4">
            <div>
              <span className="text-2xl font-extrabold text-white block">14,280+</span>
              <span className="text-xs text-slate-500">Active Members</span>
            </div>
            <div>
              <span className="text-2xl font-extrabold text-brand-emerald block">4.8M t</span>
              <span className="text-xs text-slate-500">CO2 Reduced</span>
            </div>
            <div>
              <span className="text-2xl font-extrabold text-brand-sky block">1.2M+</span>
              <span className="text-xs text-slate-500">Trees Planted</span>
            </div>
          </div>

        </div>

        {/* Right Column: Interactive preview card */}
        <div className="lg:col-span-5 relative">
          
          {/* Floating graphic decorative rings */}
          <div className="absolute -top-12 -left-12 h-20 w-20 rounded-full bg-brand-sky/10 border border-brand-sky/20 flex items-center justify-center animate-float-slow z-0">
            <Globe className="h-8 w-8 text-brand-sky" />
          </div>

          <div className="absolute -bottom-10 -right-6 h-16 w-16 rounded-xl bg-brand-emerald/10 border border-brand-emerald/20 flex items-center justify-center animate-float z-0">
            <Leaf className="h-6 w-6 text-brand-emerald" />
          </div>

          <GlassCard className="relative z-10 border-brand-emerald/20 shadow-2xl shadow-brand-emerald/5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Zap className="h-4.5 w-4.5 text-brand-emerald" /> Carbon Footprint Preview
              </h3>
              <span className="text-[10px] text-slate-500 font-semibold">Live Calculator</span>
            </div>

            <div className="space-y-6">
              
              {/* Slider 1: Miles driven */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-400">Weekly Commuting Dist.</span>
                  <span className="text-white font-bold">{previewMiles} miles</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="350"
                  step="10"
                  value={previewMiles}
                  onChange={(e) => setPreviewMiles(Number(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-emerald"
                />
              </div>

              {/* Slider 2: Gas bills */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-400">Monthly Gas Bill (Heating)</span>
                  <span className="text-white font-bold">${previewGasBill} USD</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150"
                  step="10"
                  value={previewGasBill}
                  onChange={(e) => setPreviewGasBill(Number(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-emerald"
                />
              </div>

              {/* Calculated preview result */}
              <div className="p-4 rounded-xl bg-gradient-to-tr from-brand-emerald/10 to-brand-sky/10 border border-brand-emerald/20 text-center space-y-1">
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Estimated Carbon Footprint</span>
                <div className="text-3xl font-extrabold text-white text-glow">{previewFootprint}</div>
                <span className="text-[10px] text-slate-400 block">metric tons of CO2e per year</span>
              </div>

              <button
                onClick={handleStart}
                className="w-full py-3 bg-white/5 hover:bg-brand-emerald hover:text-white border border-white/10 hover:border-transparent rounded-xl text-xs font-bold text-slate-300 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                Refine Questionnaire & Save <ArrowRight className="h-3.5 w-3.5" />
              </button>

            </div>

          </GlassCard>
        </div>

      </div>

      {/* Grid of features details */}
      <div className="space-y-10 relative z-10">
        
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Comprehensive Climate Suite</h2>
          <p className="text-sm text-slate-400">Everything you need to analyze, compete, and reduce carbon emissions.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Feature 1: Coach */}
          <GlassCard hoverEffect={true} className="space-y-4">
            <div className="h-10 w-10 rounded-lg bg-brand-emerald/10 border border-brand-emerald/20 flex items-center justify-center text-brand-emerald">
              <Bot className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">Gemini AI Coach</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Consult with a trained sustainability coach that uses your specific habits, flight parameters, and utility costs to build action lists.
            </p>
          </GlassCard>

          {/* Feature 2: What-If */}
          <GlassCard hoverEffect={true} className="space-y-4">
            <div className="h-10 w-10 rounded-lg bg-brand-sky/10 border border-brand-sky/20 flex items-center justify-center text-brand-sky">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">What-If Simulators</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Instantly toggle solar arrays, switch to electric vehicles, adjust travel roundtrips, and compare bar graphs of before-and-after values.
            </p>
          </GlassCard>

          {/* Feature 3: OCR bill */}
          <GlassCard hoverEffect={true} className="space-y-4">
            <div className="h-10 w-10 rounded-lg bg-brand-teal/10 border border-brand-teal/20 flex items-center justify-center text-brand-teal">
              <UploadCloud className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">Smart OCR Scanning</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Drag utility statements or retail receipts. The engine parses kilowatt-hours or fuel gallons and lets you review them on editable cards.
            </p>
          </GlassCard>

          {/* Feature 4: Gamification */}
          <GlassCard hoverEffect={true} className="space-y-4">
            <div className="h-10 w-10 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400">
              <Trophy className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">Achievement Leagues</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Earn Eco-Points (XP) for adopting plans, complete daily challenges, grow active streaks, and lock down premium sustainability badges.
            </p>
          </GlassCard>

          {/* Feature 5: Eco Map */}
          <GlassCard hoverEffect={true} className="space-y-4">
            <div className="h-10 w-10 rounded-lg bg-brand-sky/10 border border-brand-sky/20 flex items-center justify-center text-brand-sky">
              <Map className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">Eco-Mesh Local Maps</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Pinpoints local EV fast chargers, municipal recycling yards, organic farmer markets, green events, and bicycle arteries.
            </p>
          </GlassCard>

          {/* Feature 6: Dashboard */}
          <GlassCard hoverEffect={true} className="space-y-4">
            <div className="h-10 w-10 rounded-lg bg-brand-emerald/10 border border-brand-emerald/20 flex items-center justify-center text-brand-emerald">
              <TrendingDown className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">Real-Time Dashboards</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Review area-charts of monthly carbon output, donut charts splitting habits, and compare your totals with national targets.
            </p>
          </GlassCard>

        </div>

      </div>

      {/* Trust & Call to action card */}
      <GlassCard className="relative overflow-hidden text-center max-w-4xl mx-auto py-12 px-6 md:px-12 border-brand-emerald/20 shadow-xl shadow-brand-emerald/5">
        <div className="absolute top-[-50%] left-[-20%] h-[300px] w-[300px] bg-brand-emerald/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-50%] right-[-20%] h-[300px] w-[300px] bg-brand-sky/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 space-y-6">
          <h2 className="text-3xl font-extrabold text-white">Ready to begin your Net-Zero journey?</h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            Take our 2-minute onboarding assessment to map your carbon parameters and immediately start consulting your AI Coach.
          </p>
          <div className="flex justify-center pt-2">
            <button
              onClick={handleStart}
              className="flex items-center gap-2 px-8 py-4 bg-brand-emerald hover:bg-brand-emerald/90 text-sm font-bold text-white rounded-2xl shadow-xl shadow-brand-emerald/20 transition cursor-pointer"
            >
              Start Carbon Assessment <ArrowRight className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </GlassCard>

    </div>
  );
}
