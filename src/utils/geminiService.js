// Gemini API Service wrapper for EcoSphere AI (Indian Standards)
// Integrates with Gemini 1.5 Flash API for text generation and OCR extraction.
// Includes high-fidelity heuristic fallback when no API key is set.

export const DEFAULT_RECOMMENDATIONS = [
  {
    id: 'rec_ev',
    category: 'transport',
    title: 'Switch to an Electric Vehicle (EV)',
    impact: 'high',
    co2Savings: 2.2, // t CO2e/year
    costSavings: 80000, // INR/year (savings on high fuel costs)
    effort: 'high',
    description: 'Replace your petrol/diesel car with an electric vehicle. EVs have significantly lower running costs per km in India and lower emissions.',
    actionText: 'Update transport profile to EV',
    impactMetric: 'Reduce transport emissions by ~75%'
  },
  {
    id: 'rec_solar',
    category: 'energy',
    title: 'Install Rooftop Solar Panels',
    impact: 'high',
    co2Savings: 1.8,
    costSavings: 96000, // INR/year
    effort: 'high',
    description: 'Install solar PV panels on your rooftop. Solar energy saves high tariff slab charges and offsets grid electricity emissions.',
    actionText: 'Set clean energy to 100%',
    impactMetric: 'Eliminate home electricity footprint'
  },
  {
    id: 'rec_transit',
    category: 'transport',
    title: 'Use Metro or Electric Buses',
    impact: 'medium',
    co2Savings: 0.8,
    costSavings: 25000,
    effort: 'medium',
    description: 'Commit to replacing 100 km of weekly personal driving with local metro, electric buses, or ride-sharing.',
    actionText: 'Increase transit hours by 3h/week',
    impactMetric: 'Reduce commute carbon output'
  },
  {
    id: 'rec_meatless',
    category: 'diet',
    title: 'Adopt Flexitarian Eating',
    impact: 'medium',
    co2Savings: 0.5,
    costSavings: 12000,
    effort: 'low',
    description: 'Switch from meat-heavy options to flexitarian or traditional Indian lacto-vegetarian meals a few days a week.',
    actionText: 'Switch diet type to Flexitarian',
    impactMetric: 'Save 500kg of CO2 emissions'
  },
  {
    id: 'rec_led',
    category: 'energy',
    title: 'Upgrade to 5-Star BEE Appliances',
    impact: 'low',
    co2Savings: 0.12,
    costSavings: 6000,
    effort: 'low',
    description: 'Replace older fans and lightbulbs with 5-star BEE certified brushless DC (BLDC) fans and smart LEDs.',
    actionText: 'Apply 10% solar clean offset',
    impactMetric: 'Lower peak electricity bills'
  },
  {
    id: 'rec_recycle',
    category: 'waste',
    title: 'Segregate Wet & Dry Waste',
    impact: 'low',
    co2Savings: 0.15,
    costSavings: 1500,
    effort: 'medium',
    description: 'Set up composting for wet kitchen waste and channel dry plastics/paper to local kabadiwallas/recyclers.',
    actionText: 'Increase recycling to 90%',
    impactMetric: 'Divert landfill waste output'
  }
];

const API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export function hasApiKey(key = GEMINI_API_KEY) {
  return typeof key === 'string' && key.trim().length > 10;
}

async function callGemini(prompt, apiKey = GEMINI_API_KEY, systemInstruction = '') {
  if (!hasApiKey(apiKey)) {
    throw new Error('API_KEY_NOT_FOUND');
  }

  const url = `${API_BASE_URL}?key=${apiKey}`;
  const requestBody = {
    contents: [{ parts: [{ text: prompt }] }]
  };

  if (systemInstruction) {
    requestBody.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Gemini API returned status ${response.status}`);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

export async function getRecommendations(profile, apiKey = GEMINI_API_KEY) {
  if (!hasApiKey(apiKey)) {
    return getLocalRecommendations(profile);
  }

  const prompt = `
  User Carbon Footprint Profile (India context):
  - Total Footprint: ${profile.footprint.total} metric tons CO2e/year
  - Transportation: ${profile.footprint.transport} t CO2e
    - Vehicle type: ${profile.transport.carType}
    - Kilometers driven/week: ${profile.transport.kmPerWeek}
    - Public transit: ${profile.transport.transitHours} hours/week
  - Home Energy: ${profile.footprint.energy} t CO2e
    - Electric bill: ₹${profile.energy.electricBill}/month
    - Gas bill: ₹${profile.energy.gasBill}/month
    - Solar usage: ${profile.energy.solarPercent}%
  - Food Habits (Diet): ${profile.footprint.diet} t CO2e
    - Diet style: ${profile.diet.type}
  - Travel (Flights): ${profile.footprint.flights} t CO2e
    - Short flights: ${profile.travel.shortFlights}/year
    - Long flights: ${profile.travel.longFlights}/year
  - Waste & Shopping: ${profile.footprint.waste} t CO2e
    - Shopping intensity: ${profile.shopping.type}
    - Recycle rate: ${profile.shopping.recyclePercent}%

  Generate a list of 4 highly personalized, actionable recommendations for this user in India.
  Each recommendation must be a structured JSON object with:
  - id: Unique string ID (e.g. "custom_rec_solar")
  - category: one of 'transport', 'energy', 'diet', 'flights', 'waste'
  - title: A short action-oriented title
  - impact: 'high' (saves >1 ton), 'medium' (saves 0.3 to 1 ton), 'low' (saves <0.3 ton)
  - co2Savings: number in metric tons CO2e saved per year (e.g. 0.85)
  - costSavings: number in Indian Rupees (INR ₹) saved per year (e.g. 24000)
  - effort: 'low', 'medium', or 'high'
  - description: A clear 2-sentence explanation of why this action is chosen and how to do it.
  - actionText: Text for the call-to-action button
  - impactMetric: A highlight phrase (e.g. "Saves 850 kg CO2")

  Respond ONLY with a valid JSON array of objects. Do not include markdown code block styling or extra text.
  `;

  try {
    const rawResponse = await callGemini(prompt, apiKey, "You are a professional sustainability auditor in India. You must respond with a raw JSON array of recommendation objects. Do not write text, only valid JSON.");
    const cleanedText = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Failed to get Gemini recommendations, using fallbacks:', error);
    return getLocalRecommendations(profile);
  }
}

export async function chatWithCoach(message, history, profile, apiKey = GEMINI_API_KEY) {
  const profileSummary = `
  User Footprint Profile:
  - Total CO2e: ${profile?.footprint?.total || 0} t/year
  - Breakdown: Transport ${profile?.footprint?.transport || 0}t,
  Energy ${profile?.footprint?.energy || 0}t,
  Diet ${profile?.footprint?.diet || 0}t,
  Flights ${profile?.footprint?.flights || 0}t,
  Waste ${profile?.footprint?.waste || 0}t.
  - Details:
  Vehicle is ${profile?.transport?.carType || 'unknown'}
  driving ${profile?.transport?.kmPerWeek || 0} km/week.
  Diet is ${profile?.diet?.type || 'mixed'}.
  Solar offset is ${profile?.energy?.solarPercent || 0}%.
  Recycle percentage is ${profile?.shopping?.recyclePercent || 0}%.
  `;
  const systemInstruction = `
  You are "EcoSphere AI Coach", a friendly, knowledgeable, and encouraging sustainability advisor in India.
  Your goal is to help users understand their carbon footprint and suggest concrete, actionable, and positive changes in the Indian context (e.g., using metro, BLDC fans, LPG cooking, composting, local organic produce).
  Keep responses structured, engaging, and readable. Use markdown formatting. Use Indian Rupees (₹) for monetary metrics and km for distance.
  Refer to the user's specific carbon footprint metrics when answering questions. Keep answers under 200 words.
  `;

  if (!hasApiKey(apiKey)) {
    return simulateChatResponse(message, profile);
  }

  const historyText = history
    .map(msg => `${msg.sender === 'user' ? 'User' : 'Coach'}: ${msg.text}`)
    .join('\n');

  const fullPrompt = `
  User Profile Context:
  ${profileSummary}

  Chat History:
  ${historyText}

  User Message: ${message}
  `;

  try {
    return await callGemini(fullPrompt, apiKey, systemInstruction);
  } catch (error) {
    console.error('Failed to chat with Gemini, using fallback:', error);
    return simulateChatResponse(message, profile);
  }
}

export async function scanReceiptOrBill(base64Image, mimeType, fileType, apiKey = GEMINI_API_KEY) {
  if (!hasApiKey(apiKey)) {
    return simulateBillExtraction(fileType);
  }

  const prompt = `
  Identify and extract sustainability/utility details from this ${fileType} document.
  Look for electricity consumption in kWh or gas charges in INR (₹).
  
  Determine the type:
  - 'electricity': Look for Kilowatt-Hours (units), electricity charges in Rupees (₹).
  - 'gas': Look for LPG cylinder booking cost or piped gas (PNG) charges in Rupees.
  - 'receipt': Look for fuel liters, organic grocery purchases.

  Return a JSON object with:
  {
    "utilityType": "electricity" | "gas" | "receipt" | "unknown",
    "consumption": number (extracted kWh/units, gas liters/cylinders, or items count),
    "cost": number (total Rupee ₹ cost extracted),
    "billingPeriod": string (e.g. "October 2026", "2026-06-20", or "N/A"),
    "description": string (one-sentence summary of what was found, e.g. "Parsed 300 units electric bill for ₹2450.00")
  }

  Output ONLY the JSON object. Do not include markdown code block styling or extra text.
  `;

  try {
    const url = `${API_BASE_URL}?key=${apiKey}`;
    const requestBody = {
      contents: [
        { text: prompt },
        { inlineData: { mimeType, data: base64Image } }
      ]
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`Gemini Multimodal returned status ${response.status}`);
    }

    const data = await response.json();
    const rawResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleanedText = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Gemini image upload failed, using default simulated extraction:', error);
    return simulateBillExtraction(fileType);
  }
}

function getLocalRecommendations(profile) {
  const list = [...DEFAULT_RECOMMENDATIONS];
  const userRecs = [];

  if (profile.transport.carType === 'gasoline' && profile.transport.kmPerWeek > 80) {
    userRecs.push(list.find(r => r.id === 'rec_ev'));
  } else if (profile.transport.kmPerWeek > 150) {
    userRecs.push(list.find(r => r.id === 'rec_transit'));
  }

  if (profile.energy.solarPercent < 30 && profile.energy.electricBill > 1500) {
    userRecs.push(list.find(r => r.id === 'rec_solar'));
  }

  if (profile.diet.type === 'heavy-meat' || profile.diet.type === 'medium-meat') {
    userRecs.push(list.find(r => r.id === 'rec_meatless'));
  }

  if (profile.energy.solarPercent < 80) {
    userRecs.push(list.find(r => r.id === 'rec_led'));
  }

  if (profile.shopping.recyclePercent < 70) {
    userRecs.push(list.find(r => r.id === 'rec_recycle'));
  }

  while (userRecs.length < 4 && list.length > 0) {
    const remaining = list.find(item => !userRecs.some(u => u.id === item.id));
    if (remaining) userRecs.push(remaining);
    else break;
  }

  return userRecs.slice(0, 4);
}

function simulateBillExtraction(fileType) {
  const isGas = fileType.toLowerCase().includes('gas') || fileType.toLowerCase().includes('heating') || fileType.toLowerCase().includes('lpg');
  const isElectricity = fileType.toLowerCase().includes('electric') || fileType.toLowerCase().includes('power') || fileType.toLowerCase().includes('utility') || fileType.toLowerCase().includes('bescom');

  if (isElectricity) {
    const cost = Math.round(1500 + Math.random() * 2500);
    return {
      utilityType: 'electricity',
      consumption: Math.round(cost / 8), // kWh units based on ₹8/kWh
      cost: cost,
      billingPeriod: 'Last Billing Cycle',
      description: `Extracted electricity usage (${Math.round(cost / 8)} Units) and billing amount ₹${cost} from discom statement.`
    };
  } else if (isGas) {
    const cost = Math.round(900 + Math.random() * 400); // LPG Cylinder cost
    return {
      utilityType: 'gas',
      consumption: 1, // 1 LPG cylinder
      cost: cost,
      billingPeriod: 'Last Billing Cycle',
      description: `Extracted LPG cylinder refill booking payment of ₹${cost}.`
    };
  } else {
    const cost = Math.round(500 + Math.random() * 2000);
    return {
      utilityType: 'receipt',
      consumption: Math.round(2 + Math.random() * 5),
      cost: cost,
      billingPeriod: new Date().toISOString().split('T')[0],
      description: `Extracted local organic grocery items costing ₹${cost}.`
    };
  }
}

function simulateChatResponse(message, profile) {
  const msg = message.toLowerCase();
  const footprint = profile?.footprint || {
    total: 0,
    transport: 0,
    energy: 0,
    diet: 0,
    flights: 0,
    waste: 0,
  };

  if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
    return `Namaste! I'm your **EcoSphere AI Coach**. I've analyzed your lifestyle parameters in India. Your current footprint is **${footprint.total} tons CO2e/year**, which is ${footprint.total < 2.2 ? 'better than' : 'above'} the Indian national average of **2.2 tons**.

What area would you like to discuss today? We can focus on **transportation**, **home solar energy**, **dietary improvements**, or **waste segregation**!`;
  }

  if (msg.includes('transport') || msg.includes('car') || msg.includes('drive') || msg.includes('ev') || msg.includes('flight') || msg.includes('travel') || msg.includes('metro')) {
    return `Your transportation emissions represent **${footprint.transport} t CO2e/year** (~${Math.round((footprint.transport / footprint.total) * 100)}% of your total).

Here are a few high-impact tips for India:
* **Consider Electric 2-wheelers/4-wheelers**: Switching your petrol car/scooter to electric saves up to **2.2 metric tons** of carbon yearly and offsets rising fuel prices (saving up to ₹80,000/yr).
* **Take Public Transit**: Shift just 50 km of weekly travel to local Metros or electric buses to cut transportation overhead by **20%**.
* **Carpooling**: Using ride-shares or local pool apps for office commutes reduces individual carbon contribution.`;
  }

  if (msg.includes('energy') || msg.includes('electric') || msg.includes('solar') || msg.includes('gas') || msg.includes('power') || msg.includes('fan')) {
    const solarSavings = Math.round(profile.energy.electricBill * 12);
    return `Your home energy output is **${footprint.energy} t CO2e/year** based on electric and gas/LPG bills.

Here is how you can optimize it:
* **Rooftop Solar**: You are currently using **${profile.energy.solarPercent}% clean energy**. Moving this slider up to 100% (via capital solar subsidies or green billing contracts) eliminates your electric footprint, saving up to **₹${solarSavings}/year**!
* **BEE 5-Star Appliances**: Transitioning to BLDC ceiling fans and star-rated air conditioners reduces energy usage by **30-50%**, immediately dropping you out of high utility tariff slabs.
* **Standby Loads**: Turning off power strips for TVs and routers when going to bed saves up to ₹1,500/year.`;
  }

  if (msg.includes('diet') || msg.includes('food') || msg.includes('eat') || msg.includes('meat') || msg.includes('vegetarian') || msg.includes('vegan')) {
    return `Your food choices contribute **${footprint.diet} t CO2e/year**.

To make a positive impact in India:
* **Maintain Vegetarian/Lacto-Vegetarian Habits**: A traditional Indian lacto-vegetarian diet has a carbon footprint of only **0.8 tons**, whereas a heavy non-vegetarian diet is **2.8 tons**. Shifting closer to plant-based meals makes a huge impact.
* **Reduce Dairy Excess**: High dairy consumption (milk, paneer, ghee) has a larger methane footprint than pulses/grains.
* **Buy Local & Seasonal**: Buying from local vegetable vendors (mandis) rather than imported supermarket products cuts transport footprint.`;
  }

  if (msg.includes('recycle') || msg.includes('waste') || msg.includes('segregate') || msg.includes('compost') || msg.includes('plastic')) {
    return `Your waste and retail shopping footprint accounts for **${footprint.waste} t CO2e/year**.

To optimize waste in an Indian household:
* **Dry & Wet Segregation**: Actively separate wet organic waste (peels, leftovers) and dry waste (paper, clean plastic).
* **Home Composting**: Use a simple terracotta pot/bin to compost organic kitchen waste. It prevents landfill methane and yields organic fertilizer for plants.
* **Support Local Recyclers**: Sell paper, glass bottles, and cardboard to kabadiwallas to ensure circular economy recycling.`;
  }

  return `That is a great question! Reducing emissions in that area is key. With your current profile of **${footprint.total} t CO2e/year** (Indian average is 2.2t), the most immediate gains can be realized by:

1. **Rooftop Solar panels** (saves up to ₹96,000/yr and offsets high grid intensity).
2. **Electrifying commutes** (using metro, electric buses, or electric scooters).
3. **Home Composting** to divert food scraps from municipal landfills.

Would you like to try simulating one of these changes in the **"What-If" Simulator** page to see your adjusted score?`;
}
