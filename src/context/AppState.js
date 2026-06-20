// Global AppState Context for EcoSphere AI (Indian Standards)
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { calculateFootprint } from '../utils/carbonCalculator';

const AppStateContext = createContext();

const INITIAL_PROFILE = {
  isOnboarded: false,
  username: 'EcoChampion',
  transport: {
    carType: 'gasoline',
    kmPerWeek: 200,
    transitHours: 2
  },
  energy: {
    electricBill: 2000, // INR ₹
    solarPercent: 0,
    gasBill: 1000      // INR ₹
  },
  diet: {
    type: 'vegetarian' // Set vegetarian as standard default for India context
  },
  travel: {
    shortFlights: 2,
    longFlights: 1
  },
  shopping: {
    type: 'medium',
    recyclePercent: 50
  }
};

const DEFAULT_CHALLENGES = [
  { id: 'ch_transit', title: 'Take local metro or cycle', points: 100, category: 'transport', completed: false, description: 'Avoid driving gasoline car/two-wheeler for your daily commute.' },
  { id: 'ch_meatless', title: 'Go dairy-free / vegan today', points: 150, category: 'diet', completed: false, description: 'Try plant-based alternatives instead of dairy (milk, butter, paneer) for one day.' },
  { id: 'ch_unplug', title: 'Turn off active AC slabs', points: 80, category: 'energy', completed: false, description: 'Run ceiling fans on medium speed and limit high load air conditioners when not needed.' },
  { id: 'ch_recycle', title: 'Segregate dry and wet waste', points: 100, category: 'waste', completed: false, description: 'Separate kitchen organics for home composting and paper/plastic for recycling.' },
  { id: 'ch_cold_wash', title: 'Wash laundry by hand/cold cycle', points: 80, category: 'energy', completed: false, description: 'Avoid water heating cycles which consume high electricity.' },
  { id: 'ch_reusable', title: 'Say no to plastic carry bags', points: 100, category: 'waste', completed: false, description: 'Carry a cotton/jute bag for local grocery shopping at the mandi.' }
];

const DEFAULT_LEADERBOARD = [
  { rank: 1, name: 'Aarav Sharma', points: 2850, footprint: 0.9, level: 12 },
  { rank: 2, name: 'Priya Patel', points: 2420, footprint: 1.4, level: 10 },
  { rank: 3, name: 'Rohan Mehta', points: 1980, footprint: 1.9, level: 8 },
  { rank: 4, name: 'You (EcoChampion)', points: 450, footprint: 2.8, level: 2, isUser: true },
  { rank: 5, name: 'Aditi Rao', points: 350, footprint: 3.5, level: 1 }
];

export function AppStateProvider({ children }) {
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [footprint, setFootprint] = useState({ total: 0, transport: 0, energy: 0, diet: 0, flights: 0, waste: 0, score: 65 });
  const [points, setPoints] = useState(450);
  const [streak, setStreak] = useState(3);
  const [level, setLevel] = useState(2);
  const [badges, setBadges] = useState([
    { id: 'badge_rookie', title: 'Eco Rookie', icon: '🌱', description: 'Completed carbon questionnaire onboarding', unlocked: true },
    { id: 'badge_transit', title: 'Transit Hero', icon: '🚆', description: 'Commute using carbon-free transit or EV', unlocked: false },
    { id: 'badge_solar', title: 'Solar Pioneer', icon: '☀️', description: 'Generate solar energy for home utilities', unlocked: false },
    { id: 'badge_gourmet', title: 'Green Gourmet', icon: '🥑', description: 'Adopt a vegan or vegetarian diet', unlocked: false },
    { id: 'badge_carbon', title: 'Carbon Cutter', icon: '✂️', description: 'Maintain carbon score above 85', unlocked: false },
    { id: 'badge_streak', title: 'Streak Master', icon: '🔥', description: 'Achieve a 5-day sustainability streak', unlocked: false }
  ]);
  const [challenges, setChallenges] = useState(DEFAULT_CHALLENGES);
  const [leaderboard, setLeaderboard] = useState(DEFAULT_LEADERBOARD);
  const [uploadedBills, setUploadedBills] = useState([]);
  const [geminiKey, setGeminiKey] = useState('');
  const [triggerConfettiEvent, setTriggerConfettiEvent] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    { sender: 'coach', text: "Welcome to EcoSphere AI! I'm your digital sustainability coach in India. How can I help you reduce your carbon footprint today?" }
  ]);

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('eco_profile');
      const savedPoints = localStorage.getItem('eco_points');
      const savedStreak = localStorage.getItem('eco_streak');
      const savedLevel = localStorage.getItem('eco_level');
      const savedBadges = localStorage.getItem('eco_badges');
      const savedChallenges = localStorage.getItem('eco_challenges');
      const savedKey = localStorage.getItem('eco_gemini_key');
      const savedBills = localStorage.getItem('eco_bills');

      if (savedProfile) setProfile(JSON.parse(savedProfile));
      if (savedPoints) setPoints(Number(savedPoints));
      if (savedStreak) setStreak(Number(savedStreak));
      if (savedLevel) setLevel(Number(savedLevel));
      if (savedBadges) setBadges(JSON.parse(savedBadges));
      if (savedChallenges) setChallenges(JSON.parse(savedChallenges));
      if (savedKey) setGeminiKey(savedKey);
      if (savedBills) setUploadedBills(JSON.parse(savedBills));
    } catch (e) {
      console.error('Failed to load localStorage', e);
    }
  }, []);

  useEffect(() => {
    const results = calculateFootprint(profile);
    setFootprint(results);
    
    let badgesUpdated = false;
    const updatedBadges = badges.map(badge => {
      if (badge.id === 'badge_rookie' && profile.isOnboarded && !badge.unlocked) {
        badgesUpdated = true;
        return { ...badge, unlocked: true };
      }
      if (badge.id === 'badge_solar' && profile.energy.solarPercent >= 50 && !badge.unlocked) {
        badgesUpdated = true;
        return { ...badge, unlocked: true };
      }
      if (badge.id === 'badge_gourmet' && (profile.diet.type === 'vegetarian' || profile.diet.type === 'vegan') && !badge.unlocked) {
        badgesUpdated = true;
        return { ...badge, unlocked: true };
      }
      if (badge.id === 'badge_transit' && (profile.transport.carType === 'electric' || profile.transport.transitHours >= 10) && !badge.unlocked) {
        badgesUpdated = true;
        return { ...badge, unlocked: true };
      }
      if (badge.id === 'badge_carbon' && results.score >= 85 && !badge.unlocked) {
        badgesUpdated = true;
        return { ...badge, unlocked: true };
      }
      return badge;
    });

    if (badgesUpdated) {
      setBadges(updatedBadges);
      localStorage.setItem('eco_badges', JSON.stringify(updatedBadges));
      triggerCelebration();
    }

    localStorage.setItem('eco_profile', JSON.stringify(profile));

    setLeaderboard(prev => prev.map(player => {
      if (player.isUser) {
        return {
          ...player,
          footprint: results.total,
          points: points,
          level: level,
          name: `You (${profile.username})`
        };
      }
      return player;
    }).sort((a, b) => b.points - a.points).map((item, idx) => ({ ...item, rank: idx + 1 })));

  }, [profile, points, level]);

  const triggerCelebration = () => {
    setTriggerConfettiEvent(true);
    setTimeout(() => setTriggerConfettiEvent(false), 2000);
  };

  const onboardUser = (onboardingData) => {
    const newProfile = {
      ...profile,
      ...onboardingData,
      isOnboarded: true
    };
    setProfile(newProfile);
    addPoints(100);
  };

  const updateProfile = (newProfileData) => {
    setProfile(prev => ({
      ...prev,
      ...newProfileData
    }));
  };

  const addPoints = (amount) => {
    setPoints(prev => {
      const newPoints = prev + amount;
      localStorage.setItem('eco_points', String(newPoints));
      
      const newLevel = Math.floor(newPoints / 500) + 1;
      if (newLevel > level) {
        setLevel(newLevel);
        localStorage.setItem('eco_level', String(newLevel));
        triggerCelebration();
      }
      return newPoints;
    });
  };

  const completeChallenge = (challengeId) => {
    const updated = challenges.map(ch => {
      if (ch.id === challengeId && !ch.completed) {
        addPoints(ch.points);
        setStreak(prev => {
          const newStreak = prev + 1;
          localStorage.setItem('eco_streak', String(newStreak));
          
          if (newStreak >= 5) {
            setBadges(prevBadges => prevBadges.map(b => b.id === 'badge_streak' ? { ...b, unlocked: true } : b));
          }
          return newStreak;
        });
        triggerCelebration();
        return { ...ch, completed: true };
      }
      return ch;
    });
    setChallenges(updated);
    localStorage.setItem('eco_challenges', JSON.stringify(updated));
  };

  const setApiKey = (key) => {
    setGeminiKey(key);
    localStorage.setItem('eco_gemini_key', key);
  };

  const addScannedBill = (bill) => {
    const newBills = [bill, ...uploadedBills];
    setUploadedBills(newBills);
    localStorage.setItem('eco_bills', JSON.stringify(newBills));

    if (bill.utilityType === 'electricity') {
      updateProfile({
        energy: {
          ...profile.energy,
          electricBill: bill.cost
        }
      });
    } else if (bill.utilityType === 'gas') {
      updateProfile({
        energy: {
          ...profile.energy,
          gasBill: bill.cost
        }
      });
    } else if (bill.utilityType === 'receipt' && bill.cost > 0) {
      addPoints(50);
    }
  };

  const addChatMessage = (sender, text) => {
    setChatHistory(prev => [...prev, { sender, text }]);
  };

  return (
    <AppStateContext.Provider value={{
      profile,
      footprint,
      points,
      streak,
      level,
      badges,
      challenges,
      leaderboard,
      uploadedBills,
      geminiKey,
      chatHistory,
      triggerConfettiEvent,
      onboardUser,
      updateProfile,
      completeChallenge,
      setApiKey,
      addScannedBill,
      addChatMessage,
      triggerCelebration
    }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return context;
}
