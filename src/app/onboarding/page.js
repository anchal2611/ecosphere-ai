// Onboarding Flow for EcoSphere AI (Indian Standards)
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Car, 
  Flame, 
  Utensils, 
  Plane, 
  ShoppingBag, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  User, 
  CheckCircle,
  TrendingDown
} from 'lucide-react';
import { useAppState } from '../../context/AppState';
import GlassCard from '../../components/GlassCard';
import { calculateFootprint, getEcologicalEquivalents } from '../../utils/carbonCalculator';

const STEPS = [
  { id: 'welcome', title: 'Welcome', icon: User },
  { id: 'transport', title: 'Transport', icon: Car },
  { id: 'energy', title: 'Energy', icon: Flame },
  { id: 'diet', title: 'Diet', icon: Utensils },
  { id: 'travel', title: 'Flights', icon: Plane },
  { id: 'waste', title: 'Shopping & Waste', icon: ShoppingBag },
  { id: 'calculating', title: 'Analyzing', icon: Sparkles },
  { id: 'results', title: 'Your Footprint', icon: CheckCircle }
];

export default function Onboarding() {
  const router = useRouter();
  const { onboardUser } = useAppState();
  
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [username, setUsername] = useState('EcoChampion');
  
  // Onboarding answers state (Rupee and km units)
  const [answers, setAnswers] = useState({
    transport: { carType: 'gasoline', kmPerWeek: 200, transitHours: 2 },
    energy: { electricBill: 2000, solarPercent: 0, gasBill: 1000 },
    diet: { type: 'vegetarian' },
    travel: { shortFlights: 2, longFlights: 1 },
    shopping: { type: 'medium', recyclePercent: 50 }
  });

  const [calculatedResult, setCalculatedResult] = useState(null);

  const currentStep = STEPS[currentStepIdx];
  const progressPercent = Math.round((currentStepIdx / (STEPS.length - 2)) * 100);

  const handleNext = () => {
    if (currentStep.id === 'welcome' && !username.trim()) return;

    if (currentStep.id === 'waste') {
      setDirection(1);
      setCurrentStepIdx(currentStepIdx + 1);
      
      const res = calculateFootprint(answers);
      setCalculatedResult(res);

      setTimeout(() => {
        setCurrentStepIdx(prev => prev + 1);
      }, 2500);
    } else {
      setDirection(1);
      setCurrentStepIdx(currentStepIdx + 1);
    }
  };

  const handleBack = () => {
    if (currentStepIdx > 0) {
      setDirection(-1);
      setCurrentStepIdx(currentStepIdx - 1);
    }
  };

  const handleFinish = () => {
    onboardUser({
      username,
      ...answers
    });
    router.push('/dashboard');
  };

  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 100 : -100,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.3, ease: 'easeInOut' }
    },
    exit: (dir) => ({
      x: dir > 0 ? -100 : 100,
      opacity: 0,
      transition: { duration: 0.25, ease: 'easeInOut' }
    })
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center items-center py-8">
      
      {currentStepIdx < STEPS.length - 2 && (
        <div className="w-full max-w-2xl mb-8">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-400 mb-2">
            <span>STEP {currentStepIdx + 1} of {STEPS.length - 2}</span>
            <span>{progressPercent}% COMPLETE</span>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
            <motion.div 
              className="h-full bg-gradient-to-r from-brand-emerald via-brand-teal to-brand-sky"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}

      <div className="w-full max-w-2xl min-h-[460px] flex">
        <AnimatePresence custom={direction} mode="wait">
          <motion.div
            key={currentStep.id}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="w-full flex"
          >
            <GlassCard className="w-full flex flex-col justify-between p-8 md:p-10 border-brand-emerald/10 shadow-xl shadow-brand-emerald/5">
              
              <div className="flex-1">
                
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-12 rounded-xl bg-brand-emerald/10 border border-brand-emerald/20 flex items-center justify-center text-brand-emerald">
                    <currentStep.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white md:text-2xl">{currentStep.title}</h2>
                    <p className="text-sm text-slate-400">Specify your lifestyle parameters</p>
                  </div>
                </div>

                {currentStep.id === 'welcome' && (
                  <div className="space-y-6 py-4">
                    <div className="rounded-2xl bg-gradient-to-tr from-brand-emerald/10 to-brand-sky/10 border border-brand-emerald/20 p-5 leading-relaxed text-sm text-slate-300">
                      <p className="font-semibold text-white mb-1 flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-brand-sky" /> Carbon Footprint Assessment
                      </p>
                      We'll analyze your daily transportation, diet, home energy utility costs, and waste habits in India to calculate a precise carbon footprint score and build a custom reduction checklist.
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                        What is your name?
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your name"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full glass-input px-4 py-3.5 text-base focus:border-brand-emerald"
                      />
                    </div>
                  </div>
                )}

                {currentStep.id === 'transport' && (
                  <div className="space-y-6 py-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
                        What is your primary commuting vehicle?
                      </label>
                      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {[
                          { key: 'gasoline', name: 'Petrol/Diesel', desc: 'Gasoline Engine car/bike' },
                          { key: 'hybrid', name: 'Hybrid', desc: 'Strong Hybrid engine' },
                          { key: 'electric', name: 'EV', desc: 'Electric scooter or car' },
                          { key: 'none', name: 'No Car', desc: 'Walk, cycle, metro only' }
                        ].map(mode => (
                          <button
                            key={mode.key}
                            onClick={() => setAnswers({
                              ...answers,
                              transport: { ...answers.transport, carType: mode.key }
                            })}
                            className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                              answers.transport.carType === mode.key
                                ? 'bg-brand-emerald/10 border-brand-emerald text-white'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                            }`}
                          >
                            <Car className="h-6 w-6 mb-2" />
                            <span className="text-sm font-semibold">{mode.name}</span>
                            <span className="text-[10px] text-slate-500 mt-1">{mode.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {answers.transport.carType !== 'none' && (
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                            Kilometers driven per week
                          </label>
                          <span className="text-sm font-bold text-brand-emerald">{answers.transport.kmPerWeek} km</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="600"
                          step="20"
                          value={answers.transport.kmPerWeek}
                          onChange={(e) => setAnswers({
                            ...answers,
                            transport: { ...answers.transport, kmPerWeek: Number(e.target.value) }
                          })}
                          className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-emerald"
                        />
                      </div>
                    )}

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                          Public transit (metro, local trains, local buses)
                        </label>
                        <span className="text-sm font-bold text-brand-sky">{answers.transport.transitHours} hours/week</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="30"
                        step="1"
                        value={answers.transport.transitHours}
                        onChange={(e) => setAnswers({
                          ...answers,
                          transport: { ...answers.transport, transitHours: Number(e.target.value) }
                        })}
                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-sky"
                      />
                    </div>
                  </div>
                )}

                {currentStep.id === 'energy' && (
                  <div className="space-y-6 py-2">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                          Average Monthly Electric Bill
                        </label>
                        <span className="text-sm font-bold text-white">₹{answers.energy.electricBill.toLocaleString()}/mo</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="10000"
                        step="250"
                        value={answers.energy.electricBill}
                        onChange={(e) => setAnswers({
                          ...answers,
                          energy: { ...answers.energy, electricBill: Number(e.target.value) }
                        })}
                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-emerald"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                          Clean Renewable Energy offset (Rooftop Solar PV)
                        </label>
                        <span className="text-sm font-bold text-brand-emerald">{answers.energy.solarPercent}% clean energy</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={answers.energy.solarPercent}
                        onChange={(e) => setAnswers({
                          ...answers,
                          energy: { ...answers.energy, solarPercent: Number(e.target.value) }
                        })}
                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-emerald"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                          Average Monthly Gas Bill (LPG Cylinder / PNG)
                        </label>
                        <span className="text-sm font-bold text-white">₹{answers.energy.gasBill.toLocaleString()}/mo</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="4000"
                        step="100"
                        value={answers.energy.gasBill}
                        onChange={(e) => setAnswers({
                          ...answers,
                          energy: { ...answers.energy, gasBill: Number(e.target.value) }
                        })}
                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-sky"
                      />
                    </div>
                  </div>
                )}

                {currentStep.id === 'diet' && (
                  <div className="space-y-4 py-2">
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Which option best describes your eating habits?
                    </label>
                    <div className="space-y-2">
                      {[
                        { key: 'heavy-meat', title: 'Non-Vegetarian (Heavy)', desc: 'Frequent chicken, mutton, or beef dishes' },
                        { key: 'medium-meat', title: 'Non-Vegetarian (Medium)', desc: 'Regular poultry, eggs, and seafood' },
                        { key: 'low-meat', title: 'Occasional Non-Vegetarian', desc: 'Flexitarian diet with occasional meat' },
                        { key: 'vegetarian', title: 'Vegetarian', desc: 'Standard Indian lacto-vegetarian (common)' },
                        { key: 'vegan', title: 'Vegan', desc: 'Strictly plant-based (no dairy or honey)' }
                      ].map(diet => (
                        <button
                          key={diet.key}
                          onClick={() => setAnswers({
                            ...answers,
                            diet: { type: diet.key }
                          })}
                          className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all ${
                            answers.diet.type === diet.key
                              ? 'bg-brand-emerald/10 border-brand-emerald text-white'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/20'
                          }`}
                        >
                          <div>
                            <span className="text-sm font-semibold block">{diet.title}</span>
                            <span className="text-xs text-slate-400">{diet.desc}</span>
                          </div>
                          <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${answers.diet.type === diet.key ? 'border-brand-emerald' : 'border-slate-500'}`}>
                            {answers.diet.type === diet.key && (
                              <div className="h-2 w-2 rounded-full bg-brand-emerald" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {currentStep.id === 'travel' && (
                  <div className="space-y-6 py-2">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                          Domestic flights per year (under 3 hours)
                        </label>
                        <span className="text-sm font-bold text-white">{answers.travel.shortFlights} round trips</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="20"
                        step="1"
                        value={answers.travel.shortFlights}
                        onChange={(e) => setAnswers({
                          ...answers,
                          travel: { ...answers.travel, shortFlights: Number(e.target.value) }
                        })}
                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-emerald"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                          International flights per year (over 3 hours)
                        </label>
                        <span className="text-sm font-bold text-brand-sky">{answers.travel.longFlights} round trips</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        step="1"
                        value={answers.travel.longFlights}
                        onChange={(e) => setAnswers({
                          ...answers,
                          travel: { ...answers.travel, longFlights: Number(e.target.value) }
                        })}
                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-sky"
                      />
                    </div>
                  </div>
                )}

                {currentStep.id === 'waste' && (
                  <div className="space-y-6 py-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                        How would you rate your retail goods shopping habits?
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { key: 'high', title: 'Frequent shopper', desc: 'Regular online purchases' },
                          { key: 'medium', title: 'Average shopper', desc: 'Buy replacements primarily' },
                          { key: 'low', title: 'Minimalist shopper', desc: 'Rarely purchase brand-new items' }
                        ].map(shopping => (
                          <button
                            key={shopping.key}
                            onClick={() => setAnswers({
                              ...answers,
                              shopping: { ...answers.shopping, type: shopping.key }
                            })}
                            className={`flex flex-col justify-center items-center p-4 rounded-xl border text-center transition-all ${
                              answers.shopping.type === shopping.key
                                ? 'bg-brand-emerald/10 border-brand-emerald text-white'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                            }`}
                          >
                            <span className="text-sm font-semibold">{shopping.title}</span>
                            <span className="text-[10px] text-slate-500 mt-2">{shopping.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                          Recycled / composted percentage of your household waste
                        </label>
                        <span className="text-sm font-bold text-brand-emerald">{answers.shopping.recyclePercent}% recycle rate</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={answers.shopping.recyclePercent}
                        onChange={(e) => setAnswers({
                          ...answers,
                          shopping: { ...answers.shopping, recyclePercent: Number(e.target.value) }
                        })}
                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-emerald"
                      />
                    </div>
                  </div>
                )}

                {currentStep.id === 'calculating' && (
                  <div className="flex flex-col items-center justify-center py-10 space-y-6">
                    <div className="relative flex items-center justify-center">
                      <div className="absolute h-24 w-24 rounded-full border border-brand-emerald/40 animate-ping" />
                      <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-brand-emerald to-brand-sky flex items-center justify-center shadow-lg shadow-brand-emerald/30 animate-pulse">
                        <Sparkles className="h-9 w-9 text-white animate-spin-slow" />
                      </div>
                    </div>
                    <div className="text-center">
                      <h4 className="text-lg font-bold text-white">Analyzing Indian Ecological Data...</h4>
                      <p className="text-sm text-slate-400 mt-1 max-w-sm">
                        Calculating annual CO2e totals and comparing values with India national averages.
                      </p>
                    </div>
                  </div>
                )}

                {currentStep.id === 'results' && calculatedResult && (
                  <div className="space-y-6 py-2">
                    <div className="grid grid-cols-2 gap-4">
                      
                      <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col items-center justify-center text-center">
                        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Carbon Score</span>
                        <span className="text-4xl font-extrabold text-brand-emerald mt-2 text-glow">{calculatedResult.score}</span>
                        <span className="text-xs text-slate-500 mt-1">out of 100</span>
                      </div>

                      <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col items-center justify-center text-center">
                        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Annual Footprint</span>
                        <span className="text-4xl font-extrabold text-brand-sky mt-2 text-glow-blue">{calculatedResult.total}</span>
                        <span className="text-xs text-slate-500 mt-1">metric tons CO2e</span>
                      </div>

                    </div>

                    <div className="p-4 rounded-xl bg-brand-emerald/10 border border-brand-emerald/20 flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-brand-emerald/20 flex items-center justify-center text-brand-emerald">
                        <TrendingDown className="h-5 w-5" />
                      </div>
                      <div className="text-sm leading-relaxed text-slate-200">
                        {calculatedResult.total < 2.2 ? (
                          <span>
                            Awesome! Your footprint is **{(2.2 - calculatedResult.total).toFixed(1)} tons below** the average Indian citizen (**2.2 tons**). Excellent work!
                          </span>
                        ) : (
                          <span>
                            Your footprint is **{(calculatedResult.total - 2.2).toFixed(1)} tons above** the average Indian citizen (**2.2 tons**). The AI Coach will help you target reductions.
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-4 space-y-2">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Equivalency Impact</span>
                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                        <div>🌳 Takes **{getEcologicalEquivalents(calculatedResult.total).treesPlanted} mature trees** to offset per year.</div>
                        <div>📱 Equal to **{getEcologicalEquivalents(calculatedResult.total).smartphonesCharged.toLocaleString()} smartphone** charges.</div>
                      </div>
                    </div>

                  </div>
                )}

              </div>

              {/* Action Controls */}
              {currentStep.id !== 'calculating' && (
                <div className="flex items-center justify-between border-t border-white/10 pt-6 mt-6">
                  {currentStep.id !== 'welcome' && currentStep.id !== 'results' ? (
                    <button
                      onClick={handleBack}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/15 hover:bg-white/5 text-sm font-semibold text-slate-300 cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                  ) : (
                    <div />
                  )}

                  {currentStep.id === 'results' ? (
                    <button
                      onClick={handleFinish}
                      className="flex items-center gap-1.5 px-6 py-3 rounded-xl bg-gradient-to-r from-brand-emerald via-brand-teal to-brand-sky hover:opacity-95 text-sm font-bold text-white shadow-lg shadow-brand-emerald/20 cursor-pointer"
                    >
                      Enter EcoSphere AI <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleNext}
                      className="flex items-center gap-1.5 px-6 py-3 rounded-xl bg-brand-emerald hover:bg-brand-emerald/90 text-sm font-bold text-white shadow-lg shadow-brand-emerald/20 cursor-pointer"
                    >
                      {currentStep.id === 'waste' ? 'Complete Assessment' : 'Next Step'} <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}

            </GlassCard>
          </motion.div>
        </AnimatePresence>
      </div>

    </div>
  );
}
