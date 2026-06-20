// What-If Simulator Page for EcoSphere AI (Indian Standards)
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { 
  Zap, 
  Car, 
  Flame, 
  Utensils, 
  Plane, 
  ShoppingBag, 
  Sparkles, 
  Save, 
  RotateCcw,
  TrendingDown,
  TreePine,
  Smartphone,
  ShieldCheck
} from 'lucide-react';
import { useAppState } from '../../context/AppState';
import GlassCard from '../../components/GlassCard';
import { calculateFootprint, getEcologicalEquivalents } from '../../utils/carbonCalculator';

export default function Simulator() {
  const router = useRouter();
  const { profile, footprint, updateProfile, addPoints, triggerCelebration } = useAppState();

  const [mounted, setMounted] = useState(false);
  
  // Simulated state initialized from current user profile
  const [simTransit, setSimTransit] = useState({ carType: 'gasoline', kmPerWeek: 200, transitHours: 2 });
  const [simEnergy, setSimEnergy] = useState({ electricBill: 2000, solarPercent: 0, gasBill: 1000 });
  const [simDiet, setSimDiet] = useState({ type: 'vegetarian' });
  const [simTravel, setSimTravel] = useState({ shortFlights: 2, longFlights: 1 });
  const [simShopping, setSimShopping] = useState({ type: 'medium', recyclePercent: 50 });

  useEffect(() => {
    if (!profile.isOnboarded) {
      router.push('/onboarding');
    } else {
      setSimTransit({ ...profile.transport });
      setSimEnergy({ ...profile.energy });
      setSimDiet({ ...profile.diet });
      setSimTravel({ ...profile.travel });
      setSimShopping({ ...profile.shopping });
      setMounted(true);
    }
  }, [profile, router]);

  if (!mounted) return null;

  const simulatedProfile = {
    transport: simTransit,
    energy: simEnergy,
    diet: simDiet,
    travel: simTravel,
    shopping: simShopping
  };

  const simulatedFootprint = calculateFootprint(simulatedProfile);
  
  const co2Saved = Math.max(0, Number((footprint.total - simulatedFootprint.total).toFixed(2)));
  const percentReduced = footprint.total > 0 ? Math.round((co2Saved / footprint.total) * 100) : 0;
  
  const equivalents = getEcologicalEquivalents(co2Saved);

  const resetSim = () => {
    setSimTransit({ ...profile.transport });
    setSimEnergy({ ...profile.energy });
    setSimDiet({ ...profile.diet });
    setSimTravel({ ...profile.travel });
    setSimShopping({ ...profile.shopping });
  };

  const handleCommit = () => {
    updateProfile({
      transport: simTransit,
      energy: simEnergy,
      diet: simDiet,
      travel: simTravel,
      shopping: simShopping
    });
    
    if (co2Saved > 0.1) {
      addPoints(150);
      triggerCelebration();
    }
  };

  const comparisonData = [
    { name: 'Transport', Current: footprint.transport, Projected: simulatedFootprint.transport },
    { name: 'Energy', Current: footprint.energy, Projected: simulatedFootprint.energy },
    { name: 'Diet', Current: footprint.diet, Projected: simulatedFootprint.diet },
    { name: 'Flights', Current: footprint.flights, Projected: simulatedFootprint.flights },
    { name: 'Waste', Current: footprint.waste, Projected: simulatedFootprint.waste }
  ];

  return (
    <div className="space-y-8 py-6">
      
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Zap className="h-8 w-8 text-brand-sky fill-brand-sky/20" /> Lifestyle "What-If" Simulator
          </h1>
          <p className="text-sm text-slate-400 mt-1">Adjust sliders and toggles to simulate potential footprint reductions instantly.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={resetSim}
            className="flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-semibold text-slate-300 transition cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" /> Reset Controls
          </button>
          <button
            onClick={handleCommit}
            disabled={co2Saved <= 0}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white transition cursor-pointer shadow-lg ${
              co2Saved > 0
                ? 'bg-brand-emerald shadow-brand-emerald/20 hover:bg-brand-emerald/90'
                : 'bg-slate-700/50 border border-white/5 text-slate-400 opacity-50 cursor-not-allowed'
            }`}
          >
            <Save className="h-4 w-4" /> Apply to Profile
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        
        <div className="lg:col-span-6 space-y-4">
          <GlassCard className="space-y-6">
            <h3 className="text-base font-bold text-white border-b border-white/5 pb-2">Simulation Parameters</h3>

            {/* Transport simulator */}
            <div className="space-y-4">
              <span className="text-xs font-bold text-brand-emerald uppercase tracking-wider flex items-center gap-1.5">
                <Car className="h-4 w-4" /> Transportation Commute
              </span>
              
              <div>
                <label className="block text-xs text-slate-400 mb-2">Vehicle Type</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { key: 'gasoline', label: 'Petrol' },
                    { key: 'hybrid', label: 'Hybrid' },
                    { key: 'electric', label: 'EV' },
                    { key: 'none', label: 'None' }
                  ].map(v => (
                    <button
                      key={v.key}
                      onClick={() => setSimTransit({ ...simTransit, carType: v.key })}
                      className={`py-2 rounded-lg text-xs font-bold border transition ${
                        simTransit.carType === v.key
                          ? 'bg-brand-emerald/10 border-brand-emerald text-white'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/15'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              {simTransit.carType !== 'none' && (
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-slate-400">Weekly Driving Distance</span>
                    <span className="text-white font-bold">{simTransit.kmPerWeek} km</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="600"
                    step="20"
                    value={simTransit.kmPerWeek}
                    onChange={(e) => setSimTransit({ ...simTransit, kmPerWeek: Number(e.target.value) })}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-emerald"
                  />
                </div>
              )}

              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-400">Public Transit Usage</span>
                  <span className="text-white font-bold">{simTransit.transitHours} hrs/week</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="1"
                  value={simTransit.transitHours}
                  onChange={(e) => setSimTransit({ ...simTransit, transitHours: Number(e.target.value) })}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-emerald"
                />
              </div>
            </div>

            {/* Energy Simulator */}
            <div className="space-y-4 border-t border-white/5 pt-4">
              <span className="text-xs font-bold text-brand-sky uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="h-4 w-4" /> Home Utilities
              </span>

              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-400">Solar & Renewable Offset</span>
                  <span className="text-brand-sky font-bold">{simEnergy.solarPercent}% clean energy</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={simEnergy.solarPercent}
                  onChange={(e) => setSimEnergy({ ...simEnergy, solarPercent: Number(e.target.value) })}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-sky"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-slate-400">Electric Bill</span>
                    <span className="text-white font-bold">₹{simEnergy.electricBill.toLocaleString()}/mo</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10000"
                    step="250"
                    value={simEnergy.electricBill}
                    onChange={(e) => setSimEnergy({ ...simEnergy, electricBill: Number(e.target.value) })}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-sky"
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-slate-400">Gas/LPG Bill</span>
                    <span className="text-white font-bold">₹{simEnergy.gasBill.toLocaleString()}/mo</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="4000"
                    step="100"
                    value={simEnergy.gasBill}
                    onChange={(e) => setSimEnergy({ ...simEnergy, gasBill: Number(e.target.value) })}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-sky"
                  />
                </div>
              </div>
            </div>

            {/* Diet Simulator */}
            <div className="space-y-4 border-t border-white/5 pt-4">
              <span className="text-xs font-bold text-brand-teal uppercase tracking-wider flex items-center gap-1.5">
                <Utensils className="h-4 w-4" /> Diet style
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { key: 'heavy-meat', label: 'Heavy non-veg' },
                  { key: 'medium-meat', label: 'Medium non-veg' },
                  { key: 'low-meat', label: 'Occasional' },
                  { key: 'vegetarian', label: 'Vegetarian' },
                  { key: 'vegan', label: 'Vegan' }
                ].map(d => (
                  <button
                    key={d.key}
                    onClick={() => setSimDiet({ type: d.key })}
                    className={`py-2 rounded-lg text-[9px] font-bold border transition ${
                      simDiet.type === d.key
                        ? 'bg-brand-teal/10 border-brand-teal text-white'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/15'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Flights & Shopping */}
            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
              <div className="space-y-3">
                <span className="text-xs font-bold text-brand-sky uppercase tracking-wider flex items-center gap-1.5">
                  <Plane className="h-4 w-4" /> Flights (Round)
                </span>
                <div>
                  <div className="flex justify-between items-center text-[10px] mb-1">
                    <span className="text-slate-400">Domestic</span>
                    <span className="text-white font-bold">{simTravel.shortFlights}/yr</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    step="1"
                    value={simTravel.shortFlights}
                    onChange={(e) => setSimTravel({ ...simTravel, shortFlights: Number(e.target.value) })}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-sky"
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center text-[10px] mb-1">
                    <span className="text-slate-400">International</span>
                    <span className="text-white font-bold">{simTravel.longFlights}/yr</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={simTravel.longFlights}
                    onChange={(e) => setSimTravel({ ...simTravel, longFlights: Number(e.target.value) })}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-sky"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-xs font-bold text-brand-emerald uppercase tracking-wider flex items-center gap-1.5">
                  <ShoppingBag className="h-4 w-4" /> Waste Offset
                </span>
                <div>
                  <div className="flex justify-between items-center text-[10px] mb-1">
                    <span className="text-slate-400">Shopping Level</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {['low', 'medium', 'high'].map(s => (
                      <button
                        key={s}
                        onClick={() => setSimShopping({ ...simShopping, type: s })}
                        className={`py-1 rounded border text-[9px] font-bold capitalize transition ${
                          simShopping.type === s
                            ? 'bg-brand-emerald/10 border-brand-emerald text-white'
                            : 'bg-white/5 border-white/10 text-slate-400'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center text-[10px] mb-1">
                    <span className="text-slate-400">Recycle Rate</span>
                    <span className="text-white font-bold">{simShopping.recyclePercent}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={simShopping.recyclePercent}
                    onChange={(e) => setSimShopping({ ...simShopping, recyclePercent: Number(e.target.value) })}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-emerald"
                  />
                </div>
              </div>
            </div>

          </GlassCard>
        </div>

        {/* Right Side: Charts */}
        <div className="lg:col-span-6 space-y-4">
          
          <GlassCard className="relative overflow-hidden border-brand-sky/20">
            <div className="absolute top-0 right-0 h-24 w-24 bg-brand-sky/5 rounded-bl-full" />
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-brand-sky animate-pulse" /> Projected Ecological Impact
            </h3>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Simulated Score</div>
                <div className="text-3xl font-extrabold text-brand-emerald text-glow mt-1">{simulatedFootprint.score}</div>
                <div className="text-[9px] text-slate-500 mt-1">
                  {simulatedFootprint.score > footprint.score ? `+${simulatedFootprint.score - footprint.score} pts increase` : 'No score change'}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Projected Tons</div>
                <div className="text-3xl font-extrabold text-brand-sky text-glow-blue mt-1">{simulatedFootprint.total}</div>
                <div className="text-[9px] text-slate-500 mt-1">tons CO2e/year</div>
              </div>

              <div className="p-4 rounded-xl bg-gradient-to-tr from-brand-emerald/10 to-brand-sky/10 border border-brand-emerald/20 text-center flex flex-col justify-center">
                <div className="text-[10px] font-bold text-slate-300 uppercase">CO2 Reduction</div>
                {co2Saved > 0 ? (
                  <>
                    <div className="text-3xl font-extrabold text-white mt-1">-{co2Saved}t</div>
                    <div className="text-[9px] text-brand-emerald font-bold mt-1">Saved ({percentReduced}%)</div>
                  </>
                ) : (
                  <div className="text-xs text-slate-500 font-semibold mt-2">Adjust sliders to save</div>
                )}
              </div>
            </div>

            {co2Saved > 0 && (
              <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/5 space-y-3">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Equivalency Impact</span>
                <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <TreePine className="h-4.5 w-4.5 text-brand-emerald shrink-0" />
                    <span>Offset of **{equivalents.treesPlanted}** new trees grown for 10 years</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4.5 w-4.5 text-brand-sky shrink-0" />
                    <span>Avoids charging **{equivalents.smartphonesCharged.toLocaleString()}** smartphones</span>
                  </div>
                  <div className="flex items-center gap-2 col-span-2">
                    <TrendingDown className="h-4.5 w-4.5 text-yellow-500 shrink-0" />
                    <span>Estimated household cost savings of **₹{Math.round((co2Saved * 12000)).toLocaleString()}** INR/year</span>
                  </div>
                </div>
              </div>
            )}
          </GlassCard>

          <GlassCard className="min-h-[300px] flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Before & After Category Split</h3>
              <p className="text-xs text-slate-400 mt-0.5">Emissions mapped side-by-side (t CO2e)</p>
            </div>

            <div className="h-56 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ fontSize: '11px' }}
                  />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="Current" fill="#64748b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Projected" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            {co2Saved > 0 && (
              <div className="text-xs text-slate-400 flex items-center gap-1.5 border-t border-white/5 pt-3 mt-2">
                <ShieldCheck className="h-4 w-4 text-brand-emerald shrink-0" />
                <span>Applying changes updates your global carbon profile and adds points.</span>
              </div>
            )}
          </GlassCard>

        </div>

      </div>

    </div>
  );
}
