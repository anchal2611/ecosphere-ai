// Eco-Map Page for EcoSphere AI
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Map, MapPin } from 'lucide-react';
import { useAppState } from '../../context/AppState';
import MapFallback from '../../components/MapFallback';

export default function EcoMapPage() {
  const router = useRouter();
  const { profile } = useAppState();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!profile.isOnboarded) {
      router.push('/onboarding');
    } else {
      setMounted(true);
    }
  }, [profile.isOnboarded, router]);

  if (!mounted) return null;

  return (
    <div className="space-y-6 py-6">
      
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <Map className="h-8 w-8 text-brand-emerald" /> EcoSphere Local Grid Map
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Explore environmental facilities, green charging docks, bike lanes, and recycling hubs in your vicinity.
        </p>
      </div>

      {/* Renders custom SVG City Map Grid */}
      <MapFallback />

    </div>
  );
}
