const YahooFinance = require('yahoo-finance2').default;
const axios = require('axios');
const db = require('../db');

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

// 19 Essential Groceries — 1,00,000 kg capacity each, linked to live commodity proxy feeds
const GROCERY_DEFINITIONS = [
  { id: 'ghee', symbol: 'GHE', name: 'Ghee', category: 'Oils & Dairy', proxyType: 'oil', baseINR: 620.00, capacityKg: 100000 },
  { id: 'turmeric', symbol: 'TRM', name: 'Turmeric', category: 'Spices & Herbs', proxyType: 'spice', baseINR: 185.00, capacityKg: 100000 },
  { id: 'coriander', symbol: 'COR', name: 'Coriander', category: 'Spices & Herbs', proxyType: 'spice', baseINR: 145.00, capacityKg: 100000 },
  { id: 'cumin', symbol: 'CMN', name: 'Cumin', category: 'Spices & Herbs', proxyType: 'spice', baseINR: 310.00, capacityKg: 100000 },
  { id: 'cinnamon', symbol: 'CIN', name: 'Cinnamon', category: 'Spices & Herbs', proxyType: 'spice', baseINR: 420.00, capacityKg: 100000 },
  { id: 'cardamom', symbol: 'CRD', name: 'Cardamom', category: 'Spices & Herbs', proxyType: 'spice', baseINR: 2450.00, capacityKg: 100000 },
  { id: 'nutmeg', symbol: 'NTM', name: 'Nutmeg', category: 'Spices & Herbs', proxyType: 'spice', baseINR: 890.00, capacityKg: 100000 },
  { id: 'clove', symbol: 'CLV', name: 'Clove', category: 'Spices & Herbs', proxyType: 'spice', baseINR: 980.00, capacityKg: 100000 },
  { id: 'cumin-seeds', symbol: 'CMS', name: 'Cumin Seeds', category: 'Spices & Herbs', proxyType: 'spice', baseINR: 295.00, capacityKg: 100000 },
  { id: 'saffron', symbol: 'SFR', name: 'Saffron', category: 'Spices & Herbs', proxyType: 'spice', baseINR: 185000.00, capacityKg: 100000 },
  { id: 'basmati-rice', symbol: 'BSR', name: 'Basmati Rice', category: 'Staples & Pulses', proxyType: 'rice', baseINR: 118.00, capacityKg: 100000 },
  { id: 'moong-dal', symbol: 'MNG', name: 'Moong Dal', category: 'Staples & Pulses', proxyType: 'rice', baseINR: 112.00, capacityKg: 100000 },
  { id: 'dried-chilis', symbol: 'DCH', name: 'Dried Chilis', category: 'Spices & Herbs', proxyType: 'spice', baseINR: 245.00, capacityKg: 100000 },
  { id: 'fresh-ginger', symbol: 'FGN', name: 'Fresh Ginger', category: 'Fresh Produce', proxyType: 'produce', baseINR: 120.00, capacityKg: 100000 },
  { id: 'onions', symbol: 'ONI', name: 'Onions', category: 'Fresh Produce', proxyType: 'produce', baseINR: 42.00, capacityKg: 100000 },
  { id: 'fresh-cilantro', symbol: 'FCL', name: 'Fresh Cilantro', category: 'Fresh Produce', proxyType: 'produce', baseINR: 85.00, capacityKg: 100000 },
  { id: 'tamarind-paste', symbol: 'TMR', name: 'Tamarind Paste', category: 'Staples & Pulses', proxyType: 'rice', baseINR: 160.00, capacityKg: 100000 },
  { id: 'curry-leaves', symbol: 'CRL', name: 'Curry Leaves', category: 'Fresh Produce', proxyType: 'produce', baseINR: 130.00, capacityKg: 100000 },
  { id: 'coconut-oil', symbol: 'COC', name: 'Coconut Oil', category: 'Oils & Dairy', proxyType: 'oil', baseINR: 225.00, capacityKg: 100000 },
];

let currentRates = {};
let lastApiSyncStatus = 'INITIALIZING';
let globalIo = null;
let liveTickInterval = null;
let marketSyncInterval = null;

function initializeFallbackRates() {
  GROCERY_DEFINITIONS.forEach((g) => {
    currentRates[g.id] = {
      price: g.baseINR,
      change: 0.0,
      pct: 0.0,
      symbol: g.symbol,
      name: g.name,
      category: g.category,
      totalCapacityKg: g.capacityKg,
      sealedKg: 0,
      unsealedKg: g.capacityKg,
      source: 'CALIBRATED_SPOT',
      updatedAt: new Date().toISOString()
    };
  });
}

initializeFallbackRates();

async function syncGroceryInventoryFromDb() {
  try {
    for (const g of GROCERY_DEFINITIONS) {
      await db.query(
        `INSERT INTO grocery_inventory (grocery_id, name, symbol, category, total_capacity_kg, sealed_kg, unsealed_kg, market_price_inr)
         VALUES ($1, $2, $3, $4, $5, 0, $5, $6)
         ON CONFLICT (grocery_id) DO NOTHING`,
        [g.id, g.name, g.symbol, g.category, g.capacityKg, g.baseINR]
      );
    }

    const res = await db.query(
      `SELECT grocery_id, total_capacity_kg, sealed_kg, unsealed_kg FROM grocery_inventory`
    );
    res.rows.forEach((row) => {
      if (currentRates[row.grocery_id]) {
        currentRates[row.grocery_id].totalCapacityKg = parseFloat(row.total_capacity_kg) || 100000;
        currentRates[row.grocery_id].sealedKg = parseFloat(row.sealed_kg) || 0;
        currentRates[row.grocery_id].unsealedKg = parseFloat(row.unsealed_kg) || 0;
      }
    });
  } catch (err) {
    console.warn('[GroceryPriceService] Inventory DB sync warning:', err.message);
  }
}

// Fetch live market fluctuations from Yahoo Finance agricultural futures + FX (+ optional AGMARKNET key)
async function fetchLiveGroceryMarketRates() {
  const benchmarkPct = { oil: 0, spice: 0, rice: 0, produce: 0 };
  let liveCount = 0;

  // Optional Indian Mandi AGMARKNET API (if user configures DATA_GOV_AGMARKNET_KEY in .env)
  const agmarknetKey = process.env.DATA_GOV_AGMARKNET_KEY;
  if (agmarknetKey && !agmarknetKey.startsWith('demo_')) {
    try {
      const resp = await axios.get(
        `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${encodeURIComponent(agmarknetKey)}&format=json&limit=50`,
        { timeout: 5000 }
      );
      if (Array.isArray(resp.data?.records) && resp.data.records.length > 0) {
        lastApiSyncStatus = 'LIVE_AGMARKNET_MANDI';
        resp.data.records.forEach((rec) => {
          const commodity = (rec.commodity || '').toLowerCase();
          const modalPricePerKg = parseFloat(rec.modal_price) / 100; // quintal -> kg
          if (!modalPricePerKg || modalPricePerKg <= 0) return;
          const match = GROCERY_DEFINITIONS.find((g) => commodity.includes(g.name.toLowerCase()));
          if (match) {
            const diff = Number((modalPricePerKg - match.baseINR).toFixed(2));
            const pct = Number(((diff / match.baseINR) * 100).toFixed(2));
            currentRates[match.id] = {
              ...currentRates[match.id],
              price: Number(modalPricePerKg.toFixed(2)),
              change: diff,
              pct,
              source: 'LIVE_AGMARKNET',
              updatedAt: new Date().toISOString()
            };
          }
        });
      }
    } catch {
      // Fall through cleanly to Yahoo Finance live agricultural futures
    }
  }

  // Live agricultural commodity futures proxies via Yahoo Finance
  const benchmarks = [
    { key: 'oil', symbol: 'ZL=F' },      // Soybean Oil futures
    { key: 'spice', symbol: 'KC=F' },    // Coffee/Soft agri commodity index proxy
    { key: 'rice', symbol: 'ZR=F' },     // Rough Rice futures
    { key: 'produce', symbol: 'ZC=F' }   // Corn/Produce agri futures
  ];

  for (const b of benchmarks) {
    try {
      const q = await yahooFinance.quote(b.symbol);
      if (q && q.regularMarketPrice) {
        benchmarkPct[b.key] = parseFloat(q.regularMarketChangePercent || 0);
        liveCount++;
      }
    } catch {
      // Keep 0% change if symbol temporarily unreachable
    }
  }

  if (lastApiSyncStatus !== 'LIVE_AGMARKNET_MANDI') {
    lastApiSyncStatus = liveCount > 0 ? 'LIVE_MARKET_FEED' : 'CALIBRATED_SPOT';
  }

  const nowIso = new Date().toISOString();
  for (const g of GROCERY_DEFINITIONS) {
    const prev = currentRates[g.id];
    if (prev.source === 'LIVE_AGMARKNET') continue;

    const pctMove = benchmarkPct[g.proxyType] || 0;
    const adjustedPrice = Math.max(1, Number((g.baseINR * (1 + pctMove / 100)).toFixed(2)));
    const diff = Number((adjustedPrice - g.baseINR).toFixed(2));

    currentRates[g.id] = {
      ...prev,
      price: adjustedPrice,
      change: diff,
      pct: Number(pctMove.toFixed(2)),
      source: liveCount > 0 ? 'LIVE_API' : 'CALIBRATED_SPOT',
      updatedAt: nowIso
    };

    try {
      await db.query(
        `UPDATE grocery_inventory SET market_price_inr = $1, updated_at = NOW() WHERE grocery_id = $2`,
        [adjustedPrice, g.id]
      );
    } catch {
      // Non-fatal
    }
  }

  await syncGroceryInventoryFromDb();
  if (globalIo) {
    globalIo.emit('grocery_rates_update', getLiveGroceryPayload());
  }
}

function getLiveGroceryRates() {
  return currentRates;
}

function getLiveGroceryPayload() {
  return {
    rates: currentRates,
    apiStatus: lastApiSyncStatus,
    timestamp: Date.now()
  };
}

function startGroceryPriceEngine(io) {
  globalIo = io;
  if (marketSyncInterval) clearInterval(marketSyncInterval);
  if (liveTickInterval) clearInterval(liveTickInterval);

  setTimeout(() => {
    syncGroceryInventoryFromDb().then(() => fetchLiveGroceryMarketRates());
  }, 2000);

  // Sync live commodity market feed every 60 seconds
  marketSyncInterval = setInterval(() => {
    fetchLiveGroceryMarketRates();
  }, 60000);

  // Real-time micro market pulse every 3 seconds over Socket.IO
  liveTickInterval = setInterval(() => {
    if (!globalIo) return;
    const nowIso = new Date().toISOString();
    GROCERY_DEFINITIONS.forEach((g) => {
      const cur = currentRates[g.id];
      const jitter = (Math.random() - 0.5) * 0.002; // +/- 0.10% live tick around fetched market anchor
      const nextPrice = Math.max(1, Number((cur.price * (1 + jitter)).toFixed(2)));
      const change = Number((nextPrice - g.baseINR).toFixed(2));
      const pct = Number((((nextPrice - g.baseINR) / g.baseINR) * 100).toFixed(2));
      currentRates[g.id] = {
        ...cur,
        price: nextPrice,
        change,
        pct,
        updatedAt: nowIso
      };
    });
    globalIo.emit('grocery_rates_update', getLiveGroceryPayload());
  }, 3000);
}

module.exports = {
  GROCERY_DEFINITIONS,
  getLiveGroceryRates,
  getLiveGroceryPayload,
  syncGroceryInventoryFromDb,
  fetchLiveGroceryMarketRates,
  startGroceryPriceEngine
};
