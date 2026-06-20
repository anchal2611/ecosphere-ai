// AI Coach Page for EcoSphere AI
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  Leaf, 
  TrendingDown, 
  DollarSign, 
  CheckCircle,
  HelpCircle,
  AlertTriangle
} from 'lucide-react';
import { useAppState } from '../../context/AppState';
import { getRecommendations } from '../../utils/geminiService';
import GlassCard from '../../components/GlassCard';
import AICoachChat from '../../components/AICoachChat';

export default function AICoach() {
  const router = useRouter();
  const { 
    profile, 
    footprint, 
    geminiKey,
    updateProfile, 
    addPoints, 
    triggerCelebration 
  } = useAppState();

  const [mounted, setMounted] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile.isOnboarded) {
      router.push('/onboarding');
    } else {
      setMounted(true);
    }
  }, [profile.isOnboarded, router]);

  // Fetch recommendations
  useEffect(() => {
    if (profile.isOnboarded) {
      setLoading(true);
      getRecommendations(profile, geminiKey)
        .then(res => {
          setRecommendations(res);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [profile, geminiKey]);

  if (!mounted) return null;

  const handleAdopt = (rec) => {
    triggerCelebration();
    addPoints(200); // 200 XP reward

    if (rec.id === 'rec_ev') {
      updateProfile({ transport: { ...profile.transport, carType: 'electric' } });
    } else if (rec.id === 'rec_solar') {
      updateProfile({ energy: { ...profile.energy, solarPercent: 100 } });
    } else if (rec.id === 'rec_transit') {
      updateProfile({ transport: { ...profile.transport, transitHours: profile.transport.transitHours + 3 } });
    } else if (rec.id === 'rec_meatless') {
      updateProfile({ diet: { type: 'low-meat' } });
    } else if (rec.id === 'rec_led') {
      updateProfile({ energy: { ...profile.energy, solarPercent: Math.min(100, profile.energy.solarPercent + 10) } });
    } else if (rec.id === 'rec_recycle') {
      updateProfile({ shopping: { ...profile.shopping, recyclePercent: 90 } });
    }

    setRecommendations(prev => prev.filter(r => r.id !== rec.id));
  };

  return (
    <div className="space-y-8 py-6">
      
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <Sparkles className="h-8 w-8 text-brand-emerald fill-brand-emerald/10" /> AI Sustainability Coach
        </h1>
        <p className="text-sm text-slate-400 mt-1">Get custom-engineered reductions and consult with our trained ecological model.</p>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        
        {/* Left Side: Recommendations Checklist */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <GlassCard className="flex-1 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Leaf className="h-5 w-5 text-brand-emerald" /> Recommended Action Items
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Ranked dynamically by total annual carbon savings</p>
            </div>

            <div className="my-6 space-y-4 flex-1">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-3">
                  <div className="h-9 w-9 rounded-full border-2 border-brand-emerald border-t-transparent animate-spin" />
                  <span className="text-xs text-slate-400">Consulting AI Recommendations Engine...</span>
                </div>
              ) : recommendations.length > 0 ? (
                recommendations.map((rec, idx) => (
                  <div 
                    key={rec.id || idx} 
                    className="p-5 rounded-xl bg-white/5 border border-white/10 hover:border-brand-emerald/30 transition-all space-y-3"
                  >
                    {/* Badge headers */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          rec.impact === 'high' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                          rec.impact === 'medium' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' : 
                          'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                        }`}>
                          {rec.impact} Impact
                        </span>
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          rec.effort === 'low' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                          rec.effort === 'medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 
                          'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                          {rec.effort} Effort
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 capitalize">{rec.category}</span>
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h4 className="text-sm font-bold text-white">{rec.title}</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{rec.description}</p>
                    </div>

                    {/* Stats footer & Adopt button */}
                    <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-1">
                      <div className="flex gap-4">
                        <div className="flex items-center gap-1 text-xs text-slate-300">
                          <TrendingDown className="h-4 w-4 text-brand-emerald" />
                          <span>-{rec.co2Savings}t CO2/yr</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-300">
                          <DollarSign className="h-4 w-4 text-brand-sky" />
                          <span>${rec.costSavings}/yr</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAdopt(rec)}
                        className="px-4 py-1.5 bg-brand-emerald hover:bg-brand-emerald/90 text-white rounded-lg text-xs font-bold transition shadow-md shadow-brand-emerald/10 cursor-pointer"
                      >
                        Adopt Action
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center text-center py-12 text-slate-500">
                  <CheckCircle className="h-10 w-10 text-brand-emerald mb-2" />
                  <span className="text-sm font-bold text-white">All Plans Adopted!</span>
                  <span className="text-xs max-w-xs mt-1">
                    Your footprint parameters are fully optimized! Complete other challenges or scan utility bills to receive new suggestions.
                  </span>
                </div>
              )}
            </div>

            <div className="text-[10px] text-slate-500 leading-relaxed border-t border-white/5 pt-3">
              * Recommendations are customized based on parameters from your carbon quiz. Use the **What-If Simulator** to test custom parameters.
            </div>
          </GlassCard>
        </div>

        {/* Right Side: Chat panel */}
        <div className="lg:col-span-6 flex">
          <AICoachChat />
        </div>

      </div>

    </div>
  );
}
