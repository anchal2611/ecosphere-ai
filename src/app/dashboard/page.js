// Dashboard Page for EcoSphere AI (Indian Standards)
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar,
  Legend
} from 'recharts';
import { 
  Leaf, 
  TrendingDown, 
  Flame, 
  Sparkles, 
  Zap, 
  ArrowRight, 
  Calendar, 
  CheckCircle,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { useAppState } from '../../context/AppState';
import { getRecommendations } from '../../utils/geminiService';
import GlassCard from '../../components/GlassCard';

export default function Dashboard() {
  const router = useRouter();
  const { 
    profile, 
    footprint, 
    points, 
    streak, 
    level,
    geminiKey,
    updateProfile,
    addPoints,
    triggerCelebration
  } = useAppState();

  const [mounted, setMounted] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [recsLoading, setRecsLoading] = useState(true);

  useEffect(() => {
    if (!profile.isOnboarded) {
      router.push('/onboarding');
    } else {
      setMounted(true);
    }
  }, [profile.isOnboarded, router]);

  useEffect(() => {
    if (profile.isOnboarded) {
      setRecsLoading(true);
      getRecommendations(profile, geminiKey)
        .then(res => {
          setRecommendations(res);
          setRecsLoading(false);
        })
        .catch(() => {
          setRecsLoading(false);
        });
    }
  }, [profile, geminiKey]);

  if (!mounted) return null;

  const pieData = [
    { name: 'Transport', value: footprint.transport, color: '#10b981' },
    { name: 'Energy', value: footprint.energy, color: '#0ea5e9' },
    { name: 'Diet', value: footprint.diet, color: '#0d9488' },
    { name: 'Flights', value: footprint.flights, color: '#38bdf8' },
    { name: 'Waste', value: footprint.waste, color: '#34d399' }
  ].filter(d => d.value > 0);

  // Comparison bar chart aligned to India standards (avg 2.2t, target 1.5t)
  const barData = [
    { name: 'Your Footprint', value: footprint.total, fill: '#10b981' },
    { name: 'India Average', value: 2.2, fill: '#64748b' },
    { name: 'Target (Net Zero)', value: 1.5, fill: '#0ea5e9' }
  ];

  const trendData = [
    { month: 'Jan', footprint: Number((footprint.total * 1.15).toFixed(1)) },
    { month: 'Feb', footprint: Number((footprint.total * 1.10).toFixed(1)) },
    { month: 'Mar', footprint: Number((footprint.total * 1.08).toFixed(1)) },
    { month: 'Apr', footprint: Number((footprint.total * 1.03).toFixed(1)) },
    { month: 'May', footprint: Number((footprint.total * 1.00).toFixed(1)) },
    { month: 'Jun', footprint: footprint.total }
  ];

  const handleAdoptRecommendation = (rec) => {
    triggerCelebration();
    addPoints(200);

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

  const getScoreInfo = (score) => {
    if (score >= 80) return { text: 'Optimal', color: 'text-brand-emerald', desc: 'Outstanding job! You are below national per-capita limits.' };
    if (score >= 55) return { text: 'Moderate', color: 'text-brand-sky', desc: 'Good, but there are multiple opportunities to optimize.' };
    return { text: 'Needs Action', color: 'text-rose-400', desc: 'High emissions detected. Explore recommendations to improve.' };
  };

  const scoreInfo = getScoreInfo(footprint.score);

  return (
    <div className="space-y-8 py-6">
      
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Welcome back, <span className="bg-gradient-to-r from-brand-emerald to-brand-sky bg-clip-text text-transparent">{profile.username}</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">Here is your live carbon footprint dashboard and action guide.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 w-fit">
          <Calendar className="h-4 w-4 text-brand-emerald" />
          <span>Last Updated: {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        
        <GlassCard hoverEffect={true} className="relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-brand-sky/5 rounded-bl-full group-hover:bg-brand-sky/10 transition-colors" />
          <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Carbon Footprint</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-extrabold text-white text-glow-blue">{footprint.total}</span>
            <span className="text-slate-400 text-xs">t CO2e/year</span>
          </div>
          <p className="text-xs text-slate-400 mt-4 flex items-center gap-1.5">
            <TrendingDown className="h-4.5 w-4.5 text-brand-emerald" />
            <span>India average is **2.2 tons**</span>
          </p>
        </GlassCard>

        <GlassCard hoverEffect={true} className="relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-brand-emerald/5 rounded-bl-full group-hover:bg-brand-emerald/10 transition-colors" />
          <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Carbon Score</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-extrabold text-brand-emerald text-glow">{footprint.score}</span>
            <span className="text-slate-400 text-xs">/100</span>
          </div>
          <p className="text-xs text-slate-400 mt-4 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-brand-emerald" />
            <span className={`font-semibold ${scoreInfo.color}`}>{scoreInfo.text} Category</span>
          </p>
        </GlassCard>

        <GlassCard hoverEffect={true} className="relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-yellow-500/5 rounded-bl-full group-hover:bg-yellow-500/10 transition-colors" />
          <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Total Eco-Points</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-extrabold text-yellow-400 text-glow-blue">{points}</span>
            <span className="text-slate-400 text-xs">XP Earned</span>
          </div>
          <p className="text-xs text-slate-400 mt-4">
            Level **{level}** • Next level in **{500 - (points % 500)} XP**
          </p>
        </GlassCard>

        <GlassCard hoverEffect={true} className="relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-orange-500/5 rounded-bl-full group-hover:bg-orange-500/10 transition-colors" />
          <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Active Streak</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-extrabold text-orange-500 text-glow-blue flex items-center gap-1.5">
              <Flame className="h-8 w-8 fill-orange-500 text-orange-500" /> {streak}
            </span>
            <span className="text-slate-400 text-xs">days</span>
          </div>
          <p className="text-xs text-slate-400 mt-4">
            Complete daily quests to grow streak!
          </p>
        </GlassCard>

      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        <GlassCard className="lg:col-span-1 flex flex-col justify-between min-h-[360px]">
          <div>
            <h3 className="text-lg font-bold text-white">Carbon Breakdown</h3>
            <p className="text-xs text-slate-400 mt-0.5">Emissions partitioned by habits (t CO2e)</p>
          </div>

          <div className="h-56 relative flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-500">No emission parameters set</div>
            )}
            
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-white">{footprint.total}</span>
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Tons Total</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            {pieData.map((d, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                <span className="text-slate-400 truncate">{d.name} ({d.value}t)</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2 flex flex-col justify-between min-h-[360px]">
          <div>
            <h3 className="text-lg font-bold text-white">Monthly Emissions Trend</h3>
            <p className="text-xs text-slate-400 mt-0.5">Carbon index progression over last 6 months (t CO2e)</p>
          </div>

          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFootprint" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  labelClassName="text-slate-400 font-bold"
                  itemStyle={{ color: '#10b981' }}
                />
                <Area type="monotone" dataKey="footprint" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorFootprint)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        <GlassCard className="lg:col-span-1 flex flex-col justify-between min-h-[360px]">
          <div>
            <h3 className="text-lg font-bold text-white">Benchmark Comparison</h3>
            <p className="text-xs text-slate-400 mt-0.5">Annual footprint against averages (t CO2e)</p>
          </div>

          <div className="h-56 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2 flex flex-col justify-between min-h-[360px] border-brand-emerald/20">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-brand-emerald" /> AI Recommendation Hub
              </h3>
              <Link href="/coach" className="text-xs text-brand-emerald hover:underline flex items-center gap-1">
                Consult Coach <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Personalized strategies optimized for maximum ecological and cash savings</p>
          </div>

          <div className="my-4 flex-1 flex flex-col justify-center">
            {recsLoading ? (
              <div className="flex flex-col items-center justify-center py-10 space-y-3">
                <div className="h-8 w-8 rounded-full border-2 border-brand-emerald border-t-transparent animate-spin" />
                <span className="text-xs text-slate-400">Loading AI suggestions...</span>
              </div>
            ) : recommendations.length > 0 ? (
              <div className="space-y-3">
                {recommendations.slice(0, 2).map((rec, index) => (
                  <div 
                    key={index} 
                    className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-brand-emerald/30 transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          rec.impact === 'high' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                          rec.impact === 'medium' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' : 
                          'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                        }`}>
                          {rec.impact} Impact
                        </span>
                        <span className="text-xs font-semibold text-slate-300 capitalize">{rec.category}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white">{rec.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed max-w-lg">{rec.description}</p>
                    </div>

                    <div className="flex items-center justify-between sm:flex-col sm:items-end shrink-0 gap-3">
                      <div className="text-left sm:text-right">
                        <div className="text-xs font-bold text-brand-emerald">-{rec.co2Savings}t CO2/yr</div>
                        <div className="text-[10px] text-slate-500">Saves ₹{rec.costSavings.toLocaleString()}/year</div>
                      </div>
                      <button
                        onClick={() => handleAdoptRecommendation(rec)}
                        className="px-3.5 py-1.5 bg-brand-emerald hover:bg-brand-emerald/90 text-white rounded-lg text-xs font-bold shadow-lg shadow-brand-emerald/10 cursor-pointer"
                      >
                        Adopt Plan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center text-slate-500">
                <CheckCircle className="h-8 w-8 text-brand-emerald mb-2" />
                <span className="text-sm font-semibold text-white">All Clear!</span>
                <span className="text-xs max-w-xs mt-1">You have implemented all recommendations or your carbon score is already optimal.</span>
              </div>
            )}
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-1.5 border-t border-white/5 pt-3">
            <AlertCircle className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Adopting plans automatically updates your carbon parameters and yields Eco-Points (XP).</span>
          </div>
        </GlassCard>

      </div>

    </div>
  );
}
