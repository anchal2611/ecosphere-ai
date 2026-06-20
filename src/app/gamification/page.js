// Gamification & Challenges Page for EcoSphere AI
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Trophy, 
  Flame, 
  Sparkles, 
  CheckCircle2, 
  Lock, 
  Users, 
  ArrowUp,
  Circle,
  Clock,
  Zap,
  FlameKindling
} from 'lucide-react';
import { useAppState } from '../../context/AppState';
import GlassCard from '../../components/GlassCard';

export default function Gamification() {
  const router = useRouter();
  const { 
    profile, 
    points, 
    streak, 
    level, 
    badges, 
    challenges, 
    leaderboard, 
    completeChallenge 
  } = useAppState();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!profile.isOnboarded) {
      router.push('/onboarding');
    } else {
      setMounted(true);
    }
  }, [profile.isOnboarded, router]);

  if (!mounted) return null;

  // Calculate XP progress parameters
  const currentXp = points % 500;
  const xpPercent = Math.round((currentXp / 500) * 100);

  // Split completed vs active challenges
  const activeChallenges = challenges.filter(c => !c.completed);
  const completedChallenges = challenges.filter(c => c.completed);

  return (
    <div className="space-y-8 py-6">
      
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <Trophy className="h-8 w-8 text-yellow-400 fill-yellow-400/10" /> Eco-Leagues & Gamification
        </h1>
        <p className="text-sm text-slate-400 mt-1">Grow your streak, earn Eco-Points, unlock badges, and compete on the regional leaderboard.</p>
      </div>

      {/* Level Card & Streaks Details */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        
        {/* Level XP Progress card */}
        <GlassCard className="md:col-span-2 flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Level Progression</span>
              <span className="text-brand-emerald text-xs font-semibold flex items-center gap-1">
                <Sparkles className="h-4 w-4" /> Level {level}
              </span>
            </div>
            
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-white">{points}</span>
              <span className="text-slate-400 text-xs">Total XP</span>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">XP Progress</span>
              <span className="text-white font-bold">{currentXp}/500 XP to Level {level + 1}</span>
            </div>
            <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-0.5">
              <div 
                className="h-full bg-gradient-to-r from-brand-emerald via-brand-teal to-brand-sky rounded-full transition-all duration-500"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>
        </GlassCard>

        {/* Streak Details card */}
        <GlassCard className="flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block mb-2">Streak Counter</span>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-500 text-glow-blue shadow-lg shadow-orange-500/5">
                <Flame className="h-6 w-6 fill-orange-500" />
              </div>
              <div>
                <span className="text-2xl font-extrabold text-white block">{streak} Days Active</span>
                <span className="text-xs text-slate-400">Complete quests daily to grow it</span>
              </div>
            </div>
          </div>
          <div className="text-xs text-slate-500 leading-relaxed border-t border-white/5 pt-3 mt-4">
            Achieving a 5-day active streak unlocks the **Streak Master** ecological badge!
          </div>
        </GlassCard>

      </div>

      {/* Challenges & Leaderboard Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        
        {/* Left Side: Interactive Challenges list */}
        <div className="lg:col-span-7 space-y-4">
          <GlassCard className="h-fit">
            <h3 className="text-base font-bold text-white border-b border-white/5 pb-2 mb-4 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-brand-emerald" /> Today's Sustainability Quests
            </h3>

            {/* Active Checklist */}
            <div className="space-y-3">
              {activeChallenges.length > 0 ? (
                activeChallenges.map(ch => (
                  <div 
                    key={ch.id}
                    className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-brand-emerald/30 transition flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/20">
                          +{ch.points} XP
                        </span>
                        <span className="text-[10px] text-slate-500 capitalize">{ch.category}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white leading-tight">{ch.title}</h4>
                      <p className="text-xs text-slate-400">{ch.description}</p>
                    </div>

                    <button
                      onClick={() => completeChallenge(ch.id)}
                      className="px-4 py-2 bg-brand-emerald hover:bg-brand-emerald/90 text-white rounded-xl text-xs font-bold transition shadow-md shadow-brand-emerald/10 cursor-pointer shrink-0"
                    >
                      Complete Quest
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-500 text-xs">
                  All active daily quests completed! Great job saving carbon today.
                </div>
              )}
            </div>

            {/* Completed Checklist */}
            {completedChallenges.length > 0 && (
              <div className="mt-6 pt-4 border-t border-white/5 space-y-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">
                  Completed Today
                </span>
                <div className="space-y-2">
                  {completedChallenges.map(ch => (
                    <div 
                      key={ch.id}
                      className="p-3 rounded-lg bg-brand-emerald/5 border border-brand-emerald/10 flex items-center justify-between text-slate-400"
                    >
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4.5 w-4.5 text-brand-emerald shrink-0" />
                        <span className="text-xs line-through text-slate-400 font-medium">{ch.title}</span>
                      </div>
                      <span className="text-[10px] text-brand-emerald font-bold">+{ch.points} XP</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </GlassCard>
        </div>

        {/* Right Side: Social Leaderboard */}
        <div className="lg:col-span-5">
          <GlassCard className="h-fit">
            <h3 className="text-base font-bold text-white border-b border-white/5 pb-2 mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-brand-sky" /> Regional Eco-League
            </h3>

            <div className="space-y-2">
              {leaderboard.map(player => (
                <div 
                  key={player.rank}
                  className={`p-3.5 rounded-xl border flex items-center justify-between transition ${
                    player.isUser 
                      ? 'bg-gradient-to-r from-brand-emerald/10 to-brand-sky/10 border-brand-emerald text-white'
                      : 'bg-white/5 border-white/5 hover:bg-white/8 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank Circle */}
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      player.rank === 1 ? 'bg-yellow-400 text-slate-900 shadow-md' :
                      player.rank === 2 ? 'bg-slate-300 text-slate-900' :
                      player.rank === 3 ? 'bg-amber-600 text-white' :
                      'bg-white/5 text-slate-400'
                    }`}>
                      {player.rank}
                    </div>

                    <div>
                      <span className="text-xs font-bold block">{player.name}</span>
                      <span className="text-[10px] text-slate-500">Level {player.level} • {player.footprint}t footprint</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-white">{player.points} XP</span>
                  </div>
                </div>
              ))}
            </div>

          </GlassCard>
        </div>

      </div>

      {/* Badges Gallery Grid */}
      <GlassCard>
        <div className="border-b border-white/5 pb-3 mb-6">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-400" /> Sustainability Achievements & Badges
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Collect milestones as you improve your ecological metrics</p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {badges.map(badge => (
            <div 
              key={badge.id}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center transition ${
                badge.unlocked
                  ? 'bg-white/5 border-brand-emerald/30 shadow-lg shadow-brand-emerald/5'
                  : 'bg-brand-dark/40 border-white/5 text-slate-600 opacity-60'
              }`}
            >
              {/* Badge Icon */}
              <div className={`h-14 w-14 rounded-2xl flex items-center justify-center text-3xl mb-3 ${
                badge.unlocked 
                  ? 'bg-brand-emerald/10 border border-brand-emerald/20 text-glow animate-pulse-slow'
                  : 'bg-white/5 border border-white/5 text-slate-600'
              }`}>
                {badge.unlocked ? badge.icon : <Lock className="h-6 w-6 text-slate-600" />}
              </div>

              <span className={`text-xs font-bold block ${badge.unlocked ? 'text-white' : 'text-slate-500'}`}>
                {badge.title}
              </span>
              <span className="text-[9px] text-slate-500 mt-1 max-w-[100px] leading-tight">
                {badge.description}
              </span>
            </div>
          ))}
        </div>
      </GlassCard>

    </div>
  );
}
