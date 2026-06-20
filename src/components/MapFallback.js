// Interactive SVG City Map for EcoSphere AI
'use client';

import React, { useState } from 'react';
import { 
  Zap, 
  Trash2, 
  ShoppingBag, 
  Bike, 
  Calendar,
  Search, 
  MapPin, 
  Navigation2, 
  Check, 
  Maximize2 
} from 'lucide-react';
import GlassCard from './GlassCard';

const MOCK_LOCATIONS = [
  {
    id: 'loc_ev1',
    name: 'GreenLoop DC Fast Chargers',
    category: 'ev',
    x: 250,
    y: 160,
    address: '148 Spruce Ave, Metro Area',
    distance: '0.8 miles',
    hours: '24/7',
    info: 'Two 150kW CCS chargers. 100% powered by regional wind offset contracts.'
  },
  {
    id: 'loc_ev2',
    name: 'VoltCenter Public Charging',
    category: 'ev',
    x: 520,
    y: 350,
    address: '880 Broadway Blvd, Metro Area',
    distance: '2.1 miles',
    hours: '6 AM - 10 PM',
    info: 'Level 2 chargers (J1772). Free charging while shopping.'
  },
  {
    id: 'loc_recycle1',
    name: 'Metro Recycling & Compost Center',
    category: 'recycle',
    x: 430,
    y: 190,
    address: '700 Main St, Industrial Sector',
    distance: '1.4 miles',
    hours: '8 AM - 5 PM',
    info: 'Accepts electronics, paint, aluminum, glass, and household organic compost scraps.'
  },
  {
    id: 'loc_recycle2',
    name: 'E-Waste Pick-up Hub',
    category: 'recycle',
    x: 180,
    y: 310,
    address: '42 Greenway Dr, Metro Area',
    distance: '2.8 miles',
    hours: 'Saturday 9 AM - 2 PM',
    info: 'Drop-off site for old smartphones, laptops, and batteries.'
  },
  {
    id: 'loc_market1',
    name: 'WholeEarth Co-Op Market',
    category: 'market',
    x: 320,
    y: 420,
    address: '320 Pine St, Downtown',
    distance: '1.1 miles',
    hours: '8 AM - 9 PM',
    info: 'Zero-waste local organic grocery. 10% discount if bringing reusable canvas bags.'
  },
  {
    id: 'loc_market2',
    name: 'GreenValley Produce Bazaar',
    category: 'market',
    x: 610,
    y: 130,
    address: '1090 North Ave, Suburbs',
    distance: '3.4 miles',
    hours: 'Daily 9 AM - 7 PM',
    info: '100% locally sourced fruits, vegetables, and bulk grains. Plastic-free wrapping.'
  },
  {
    id: 'loc_bike1',
    name: 'RiverSide Bicycle Trailhead',
    category: 'bike',
    x: 650,
    y: 280,
    address: 'River Park Trail, Metro Area',
    distance: '1.9 miles',
    hours: 'Sunrise - Sunset',
    info: '12-mile scenic paved bike path connecting suburbs directly to downtown office towers.'
  },
  {
    id: 'loc_event1',
    name: 'Community Composting Masterclass',
    category: 'event',
    x: 380,
    y: 280,
    address: 'Greenway Community Gardens',
    distance: '1.6 miles',
    hours: 'June 25, 10 AM',
    info: 'Free 1-hour workshop on backyard composting, organic fertilizer, and soil management.'
  }
];

export default function MapFallback() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState({
    ev: true,
    recycle: true,
    market: true,
    bike: true,
    event: true
  });
  const [activeLocation, setActiveLocation] = useState(MOCK_LOCATIONS[0]);
  const [routeRequested, setRouteRequested] = useState(false);

  // Toggle category filters
  const handleCategoryToggle = (category) => {
    setSelectedCategory(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  // Filter locations based on search and selected categories
  const filteredLocations = MOCK_LOCATIONS.filter(loc => {
    const matchesCategory = selectedCategory[loc.category];
    const matchesSearch = loc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          loc.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (filteredLocations.length > 0) {
      setActiveLocation(filteredLocations[0]);
      setRouteRequested(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      
      {/* Filters & Details Side Pane */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        
        {/* Search & Filters */}
        <GlassCard className="space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search city eco-spots..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full glass-input pl-10 pr-4 py-2.5 text-xs focus:border-brand-emerald"
            />
            <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
          </form>

          {/* Filter Toggles */}
          <div className="space-y-2 border-t border-white/5 pt-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Toggle Categories
            </span>
            <div className="flex flex-col gap-2">
              {[
                { key: 'ev', label: 'EV Charging Hubs', icon: Zap, color: 'text-brand-sky border-brand-sky/20 bg-brand-sky/5' },
                { key: 'recycle', label: 'Recycling & Compost Centers', icon: Trash2, color: 'text-brand-emerald border-brand-emerald/20 bg-brand-emerald/5' },
                { key: 'market', label: 'Organic Cooperatives', icon: ShoppingBag, color: 'text-brand-teal border-brand-teal/20 bg-brand-teal/5' },
                { key: 'bike', label: 'Bicycle Paths', icon: Bike, color: 'text-brand-sky border-brand-sky/20 bg-brand-sky/5' },
                { key: 'event', label: 'Climate Events', icon: Calendar, color: 'text-yellow-400 border-yellow-500/20 bg-yellow-500/5' }
              ].map(cat => {
                const Icon = cat.icon;
                const isSelected = selectedCategory[cat.key];
                return (
                  <button
                    key={cat.key}
                    onClick={() => handleCategoryToggle(cat.key)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-left text-xs font-semibold transition cursor-pointer ${
                      isSelected ? cat.color + ' border-opacity-60 text-white' : 'bg-white/2 border-white/5 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      <span>{cat.label}</span>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-brand-emerald" />}
                  </button>
                );
              })}
            </div>
          </div>
        </GlassCard>

        {/* Selected Spot Details Card */}
        {activeLocation ? (
          <GlassCard className="border-brand-emerald/20 flex flex-col justify-between min-h-[220px] animate-fadeIn">
            <div>
              <div className="flex items-center justify-between">
                <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  activeLocation.category === 'ev' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' : 
                  activeLocation.category === 'recycle' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                  'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                }`}>
                  {activeLocation.category}
                </span>
                <span className="text-[10px] text-slate-500">{activeLocation.distance} away</span>
              </div>
              <h3 className="text-sm font-bold text-white mt-2 flex items-center gap-1">
                <MapPin className="h-4 w-4 text-brand-emerald shrink-0" /> {activeLocation.name}
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-normal">{activeLocation.address}</p>
              <p className="text-xs text-slate-300 mt-3 leading-relaxed bg-white/3 border border-white/5 p-3 rounded-lg">
                {activeLocation.info}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-4">
              <span className="text-[10px] text-slate-500">Hours: {activeLocation.hours}</span>
              <button
                onClick={() => setRouteRequested(true)}
                className="px-4 py-1.5 bg-gradient-to-r from-brand-emerald to-brand-teal text-white rounded-lg text-xs font-bold transition shadow-md shadow-brand-emerald/10 cursor-pointer flex items-center gap-1"
              >
                <Navigation2 className="h-3.5 w-3.5 fill-white" /> Get Directions
              </button>
            </div>
          </GlassCard>
        ) : null}

      </div>

      {/* City Map SVG Container */}
      <div className="lg:col-span-8">
        <GlassCard className="h-[520px] p-2 relative overflow-hidden flex items-center justify-center">
          
          {/* Map Overlay HUD */}
          <div className="absolute top-4 left-4 z-10 bg-brand-dark/80 backdrop-blur border border-white/10 rounded-lg p-2.5 text-[10px] text-slate-400 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-emerald animate-ping" />
            <span>Interactive Eco-Mesh Active ({filteredLocations.length} locations mapped)</span>
          </div>

          <div className="absolute top-4 right-4 z-10 flex gap-2">
            <div className="bg-brand-dark/80 backdrop-blur border border-white/10 rounded-lg p-2 text-[10px] text-slate-400">
              City Center Grid • Scale 1:2400
            </div>
          </div>

          {/* Directions HUD modal */}
          {routeRequested && activeLocation && (
            <div className="absolute bottom-4 left-4 right-4 z-10 bg-brand-dark/95 border border-brand-emerald/40 rounded-xl p-4 animate-fadeIn flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-brand-emerald uppercase tracking-wider block">Eco-Route Computed</span>
                <h4 className="text-xs font-bold text-white">Directions to {activeLocation.name}</h4>
                <p className="text-[10px] text-slate-400">Head North on Spruce Ave towards Central Blvd. Distance: {activeLocation.distance} (10 min cycle / 4 min drive).</p>
              </div>
              <button
                onClick={() => setRouteRequested(false)}
                className="text-[10px] bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold py-1.5 px-3 rounded-lg"
              >
                Close
              </button>
            </div>
          )}

          {/* SVG Map Graphics */}
          <svg
            viewBox="0 0 800 500"
            className="w-full h-full rounded-xl bg-[#090e18]"
          >
            {/* Grid Line Coordinates */}
            <defs>
              <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#map-grid)" />

            {/* Simulated River/Canal (Blue path) */}
            <path
              d="M -10,120 C 150,130 200,240 380,260 C 560,280 620,380 810,400"
              fill="none"
              stroke="#0369a1"
              strokeWidth="24"
              strokeLinecap="round"
              opacity="0.45"
            />
            
            {/* Simulated Parks (Green zones) */}
            <rect x="50" y="50" width="120" height="90" rx="8" fill="#14532d" opacity="0.4" />
            <circle cx="700" cy="200" r="60" fill="#14532d" opacity="0.4" />
            <path d="M 350,380 L 450,420 L 400,480 Z" fill="#14532d" opacity="0.4" />

            {/* City Streets (Gray paths) */}
            <g stroke="rgba(255,255,255,0.05)" strokeWidth="4" strokeLinecap="round" fill="none">
              {/* Main horizontal arteries */}
              <path d="M 0,220 L 800,220" />
              <path d="M 0,100 L 800,100" />
              <path d="M 0,390 L 800,390" />
              {/* Main vertical arteries */}
              <path d="M 300,0 L 300,500" />
              <path d="M 120,0 L 120,500" />
              <path d="M 600,0 L 600,500" />
              {/* Secondary avenues */}
              <path d="M 120,220 C 240,280 240,320 300,390" strokeWidth="2.5" />
              <path d="M 600,100 C 650,200 550,280 600,390" strokeWidth="2.5" />
            </g>

            {/* Map markers representation */}
            {filteredLocations.map(loc => {
              const isEV = loc.category === 'ev';
              const isRecycle = loc.category === 'recycle';
              const isMarket = loc.category === 'market';
              const isBike = loc.category === 'bike';
              const isEvent = loc.category === 'event';

              let markerColor = '#f59e0b'; // Event (yellow)
              if (isEV) markerColor = '#0ea5e9'; // Blue
              if (isRecycle) markerColor = '#10b981'; // Green
              if (isMarket) markerColor = '#0d9488'; // Teal
              if (isBike) markerColor = '#38bdf8'; // Sky

              const isActive = activeLocation && activeLocation.id === loc.id;

              return (
                <g 
                  key={loc.id}
                  onClick={() => {
                    setActiveLocation(loc);
                    setRouteRequested(false);
                  }}
                  className="cursor-pointer group"
                >
                  {/* Bouncing/pulsing outer glow */}
                  <circle
                    cx={loc.x}
                    cy={loc.y}
                    r={isActive ? 16 : 8}
                    fill={markerColor}
                    opacity={isActive ? 0.3 : 0.1}
                    className={isActive ? 'animate-pulse' : 'group-hover:opacity-20 transition'}
                  />

                  {/* Outer pointer ring */}
                  <circle
                    cx={loc.x}
                    cy={loc.y}
                    r={isActive ? 8 : 4.5}
                    fill="none"
                    stroke={markerColor}
                    strokeWidth="1.5"
                  />

                  {/* Central Dot */}
                  <circle
                    cx={loc.x}
                    cy={loc.y}
                    r="3.5"
                    fill={markerColor}
                  />

                  {/* Floating tooltip label (visible on hover) */}
                  <g className="opacity-0 group-hover:opacity-100 transition duration-200 pointer-events-none">
                    <rect
                      x={loc.x - 60}
                      y={loc.y - 32}
                      width="120"
                      height="20"
                      rx="4"
                      fill="rgba(15, 23, 42, 0.95)"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1"
                    />
                    <text
                      x={loc.x}
                      y={loc.y - 18}
                      textAnchor="middle"
                      fill="#fff"
                      fontSize="9"
                      fontWeight="bold"
                    >
                      {loc.name.length > 20 ? loc.name.substring(0, 18) + '...' : loc.name}
                    </text>
                  </g>
                </g>
              );
            })}

          </svg>
        </GlassCard>
      </div>

    </div>
  );
}
