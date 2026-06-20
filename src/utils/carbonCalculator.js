// Carbon Calculator Utility for EcoSphere AI (Indian Standards)
// Calculates emissions in metric tons of CO2 equivalent (t CO2e) per year

export const CARBON_FACTORS = {
  // Transport emissions per kilometer (kg CO2e / km)
  carType: {
    gasoline: 0.25,  // Approx 15 km/l petrol engine
    hybrid: 0.12,    // Efficient strong hybrid
    electric: 0.05,  // Charged on Indian Grid
    none: 0
  },
  publicTransitHour: 1.0, // kg CO2e per hour in typical local buses/metro

  // Energy emissions per Rupee spent (based on Indian grid and fuel prices)
  electricityRupee: 0.10, // kg CO2e per INR (₹7-10/kWh, 0.8kg CO2/kWh grid intensity)
  gasRupee: 0.04,         // kg CO2e per INR (LPG cylinder / PNG heating cost)

  // Diet emissions per year (t CO2e) - reflecting Indian diet styles
  diet: {
    'heavy-meat': 2.8,    // High non-veg (chicken/mutton regularly)
    'medium-meat': 1.8,   // Regular non-veg (poultry/fish)
    'low-meat': 1.2,      // Occasional non-veg
    vegetarian: 0.8,      // Lacto-vegetarian (common Indian diet)
    vegan: 0.6            // Pure plant-based (no dairy/meat)
  },

  // Flight emissions per single flight (t CO2e)
  flightShort: 0.12, // Domestic flights (e.g. Delhi to Mumbai)
  flightLong: 0.70,  // International flights

  // Shopping & waste emissions per year (t CO2e)
  shopping: {
    high: 1.5,
    medium: 0.8,
    low: 0.3
  },
  wasteBase: 0.3 // t CO2e base municipal waste per year in India
};

export const INDIA_AVERAGE_FOOTPRINT = {
  total: 2.2,
  transport: 0.5,
  energy: 0.7,
  diet: 0.4,
  flights: 0.3,
  waste: 0.3
};

/**
 * Calculates user's annual carbon footprint in metric tons CO2e.
 * @param {Object} inputs User's onboarding or dashboard profile data
 * @returns {Object} Divided carbon metrics and overall score
 */
export function calculateFootprint(inputs) {
  // Ensure default inputs exist
  const transportData = inputs.transport || { carType: 'gasoline', kmPerWeek: 200, transitHours: 2 };
  const energyData = inputs.energy || { electricBill: 2000, solarPercent: 0, gasBill: 1000 };
  const dietData = inputs.diet || { type: 'vegetarian' };
  const travelData = inputs.travel || { shortFlights: 2, longFlights: 1 };
  const shoppingData = inputs.shopping || { type: 'medium', recyclePercent: 50 };

  // 1. Transportation Carbon (t CO2e/year)
  const carFactor = CARBON_FACTORS.carType[transportData.carType] || 0;
  const carAnnualEmissions = (transportData.kmPerWeek * carFactor * 52) / 1000;
  const transitAnnualEmissions = (transportData.transitHours * CARBON_FACTORS.publicTransitHour * 52) / 1000;
  const transport = Number((carAnnualEmissions + transitAnnualEmissions).toFixed(2));

  // 2. Energy Carbon (t CO2e/year)
  // Solar offset reduces electric emissions
  const cleanEnergyMultiplier = 1 - (energyData.solarPercent / 100);
  const electricAnnualEmissions = (energyData.electricBill * CARBON_FACTORS.electricityRupee * cleanEnergyMultiplier * 12) / 1000;
  const gasAnnualEmissions = (energyData.gasBill * CARBON_FACTORS.gasRupee * 12) / 1000;
  const energy = Number((electricAnnualEmissions + gasAnnualEmissions).toFixed(2));

  // 3. Diet Carbon (t CO2e/year)
  const diet = CARBON_FACTORS.diet[dietData.type] || 0.8;

  // 4. Flights Carbon (t CO2e/year)
  const shortFlightsEmissions = travelData.shortFlights * CARBON_FACTORS.flightShort;
  const longFlightsEmissions = travelData.longFlights * CARBON_FACTORS.flightLong;
  const flights = Number((shortFlightsEmissions + longFlightsEmissions).toFixed(2));

  // 5. Waste & Shopping Carbon (t CO2e/year)
  const shoppingEmissions = CARBON_FACTORS.shopping[shoppingData.type] || 0.8;
  const wasteEmissions = CARBON_FACTORS.wasteBase * (1 - (0.8 * (shoppingData.recyclePercent / 100)));
  const waste = Number((shoppingEmissions + wasteEmissions).toFixed(2));

  // Totals
  const total = Number((transport + energy + diet + flights + waste).toFixed(2));

  // Calculate score (1-100 scale, higher is better/more sustainable)
  // For India: average total is 2.2t (score ~70). > 6.0t is very high (score <= 20).
  const score = Math.max(1, Math.min(100, Math.round(100 - (total / 6) * 80)));

  return {
    total,
    transport,
    energy,
    diet,
    flights,
    waste,
    score
  };
}

/**
 * Calculates the ecological equivalency metrics for a given CO2 value (in tons)
 * @param {number} co2SavedTons 
 * @returns {Object} Tree, gas, trash equivalents
 */
export function getEcologicalEquivalents(co2SavedTons) {
  return {
    treesPlanted: Math.round(co2SavedTons * 46),
    smartphonesCharged: Math.round(co2SavedTons * 113000),
    carKmAvoided: Math.round(co2SavedTons * 4000),
    homesElectricityYear: Number((co2SavedTons * 1.5).toFixed(1)) // Higher multiplier reflecting Indian household averages
  };
}
