const YahooFinance = require('yahoo-finance2').default;
const axios = require('axios');
const db = require('../db');

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

// 40 Global & Indian Cereals — 1,00,000 kg capacity per variety
const CEREAL_DEFINITIONS = [
  // Row 1 (1-10)
  { id: 'wheat', symbol: 'WHT', name: 'Wheat', category: 'Staple & Ancient Wheats', yahooSymbol: 'ZW=F', proxyType: 'wheat', baseINR: 28.50, capacityKg: 100000 },
  { id: 'rye', symbol: 'RYE', name: 'Rye', category: 'Maize, Oats & Pseudocereals', proxyType: 'wheat', baseINR: 42.00, capacityKg: 100000 },
  { id: 'semolina', symbol: 'SEM', name: 'Semolina', category: 'Staple & Ancient Wheats', proxyType: 'wheat', baseINR: 48.00, capacityKg: 100000 },
  { id: 'jowar', symbol: 'JWR', name: 'Jowar', category: 'Millets & Sorghums', proxyType: 'corn', baseINR: 38.00, capacityKg: 100000 },
  { id: 'khorasan', symbol: 'KHR', name: 'Khorasan', category: 'Staple & Ancient Wheats', proxyType: 'wheat', baseINR: 165.00, capacityKg: 100000 },
  { id: 'freekeh', symbol: 'FRK', name: 'Freekeh', category: 'Millets & Sorghums', proxyType: 'wheat', baseINR: 190.00, capacityKg: 100000 },
  { id: 'wildrice', symbol: 'WLD', name: 'Wildrice', category: 'Rice Varieties', proxyType: 'rice', baseINR: 320.00, capacityKg: 100000 },
  { id: 'kamut', symbol: 'KMT', name: 'Kamut', category: 'Staple & Ancient Wheats', proxyType: 'wheat', baseINR: 175.00, capacityKg: 100000 },
  { id: 'fonio', symbol: 'FON', name: 'Fonio', category: 'Millets & Sorghums', proxyType: 'rice', baseINR: 240.00, capacityKg: 100000 },
  { id: 'emmer', symbol: 'EMR', name: 'Emmer', category: 'Staple & Ancient Wheats', proxyType: 'wheat', baseINR: 95.00, capacityKg: 100000 },

  // Row 2 (11-20)
  { id: 'rice', symbol: 'RIC', name: 'Rice', category: 'Rice Varieties', yahooSymbol: 'ZR=F', proxyType: 'rice', baseINR: 54.00, capacityKg: 100000 },
  { id: 'barley', symbol: 'BRL', name: 'Barley', category: 'Maize, Oats & Pseudocereals', proxyType: 'oats', baseINR: 34.00, capacityKg: 100000 },
  { id: 'ragi', symbol: 'RAG', name: 'Ragi', category: 'Millets & Sorghums', proxyType: 'corn', baseINR: 44.50, capacityKg: 100000 },
  { id: 'farro', symbol: 'FAR', name: 'Farro', category: 'Staple & Ancient Wheats', proxyType: 'wheat', baseINR: 155.00, capacityKg: 100000 },
  { id: 'bajra', symbol: 'BJR', name: 'Bajra', category: 'Millets & Sorghums', proxyType: 'corn', baseINR: 31.00, capacityKg: 100000 },
  { id: 'jobstears', symbol: 'JBT', name: 'Jobstears', category: 'Millets & Sorghums', proxyType: 'rice', baseINR: 145.00, capacityKg: 100000 },
  { id: 'basmati', symbol: 'BAS', name: 'Basmati', category: 'Rice Varieties', proxyType: 'rice', baseINR: 115.00, capacityKg: 100000 },
  { id: 'calrose', symbol: 'CLR', name: 'Calrose', category: 'Rice Varieties', proxyType: 'rice', baseINR: 140.00, capacityKg: 100000 },
  { id: 'sativa', symbol: 'SAT', name: 'Sativa', category: 'Rice Varieties', proxyType: 'rice', baseINR: 78.00, capacityKg: 100000 },
  { id: 'spelt', symbol: 'SPT', name: 'Spelt', category: 'Staple & Ancient Wheats', proxyType: 'wheat', baseINR: 135.00, capacityKg: 100000 },

  // Row 3 (21-30)
  { id: 'maize', symbol: 'MZE', name: 'Maize', category: 'Maize, Oats & Pseudocereals', yahooSymbol: 'ZC=F', proxyType: 'corn', baseINR: 25.50, capacityKg: 100000 },
  { id: 'sorghum', symbol: 'SRG', name: 'Sorghum', category: 'Millets & Sorghums', proxyType: 'corn', baseINR: 36.50, capacityKg: 100000 },
  { id: 'durum', symbol: 'DRM', name: 'Durum', category: 'Staple & Ancient Wheats', proxyType: 'wheat', baseINR: 35.00, capacityKg: 100000 },
  { id: 'coix', symbol: 'COX', name: 'Coix', category: 'Millets & Sorghums', proxyType: 'rice', baseINR: 150.00, capacityKg: 100000 },
  { id: 'bulgur', symbol: 'BLG', name: 'Bulgur', category: 'Rice Varieties', proxyType: 'wheat', baseINR: 72.00, capacityKg: 100000 },
  { id: 'arborio', symbol: 'ARB', name: 'Arborio', category: 'Rice Varieties', proxyType: 'rice', baseINR: 210.00, capacityKg: 100000 },
  { id: 'indica', symbol: 'IND', name: 'Indica', category: 'Rice Varieties', proxyType: 'rice', baseINR: 62.00, capacityKg: 100000 },
  { id: 'chia', symbol: 'CHA', name: 'Chia', category: 'Maize, Oats & Pseudocereals', proxyType: 'oats', baseINR: 295.00, capacityKg: 100000 },
  { id: 'avena', symbol: 'AVN', name: 'Avena', category: 'Maize, Oats & Pseudocereals', proxyType: 'oats', baseINR: 82.00, capacityKg: 100000 },
  { id: 'teff', symbol: 'TEF', name: 'Teff', category: 'Millets & Sorghums', proxyType: 'corn', baseINR: 265.00, capacityKg: 100000 },

  // Row 4 (31-40)
  { id: 'oats', symbol: 'OAT', name: 'Oats', category: 'Maize, Oats & Pseudocereals', yahooSymbol: 'ZO=F', proxyType: 'oats', baseINR: 68.00, capacityKg: 100000 },
  { id: 'millet', symbol: 'MLT', name: 'Millet', category: 'Millets & Sorghums', proxyType: 'corn', baseINR: 49.00, capacityKg: 100000 },
  { id: 'valencia', symbol: 'VAL', name: 'Valencia', category: 'Rice Varieties', proxyType: 'rice', baseINR: 185.00, capacityKg: 100000 },
  { id: 'glutinous', symbol: 'GLT', name: 'Glutinous', category: 'Rice Varieties', proxyType: 'rice', baseINR: 130.00, capacityKg: 100000 },
  { id: 'spelz', symbol: 'SPZ', name: 'Spelz', category: 'Staple & Ancient Wheats', proxyType: 'wheat', baseINR: 132.00, capacityKg: 100000 },
  { id: 'secale', symbol: 'SEC', name: 'Secale', category: 'Maize, Oats & Pseudocereals', proxyType: 'wheat', baseINR: 45.00, capacityKg: 100000 },
  { id: 'zea', symbol: 'ZEA', name: 'Zea', category: 'Maize, Oats & Pseudocereals', proxyType: 'corn', baseINR: 27.00, capacityKg: 100000 },
  { id: 'einkorn', symbol: 'ENK', name: 'Einkorn', category: 'Staple & Ancient Wheats', proxyType: 'wheat', baseINR: 195.00, capacityKg: 100000 },
  { id: 'quinoa', symbol: 'QUN', name: 'Quinoa', category: 'Maize, Oats & Pseudocereals', proxyType: 'oats', baseINR: 280.00, capacityKg: 100000 },
  { id: 'corn', symbol: 'CRN', name: 'Corn', category: 'Maize, Oats & Pseudocereals', proxyType: 'corn', baseINR: 26.00, capacityKg: 100000 },
];

let currentRates = {};
let liveApiEnabled = process.env.CEREALS_LIVE_API_ENABLED !== 'false';
let lastApiSyncStatus = 'INITIALIZING';
let globalIo = null;
let liveTickInterval = null;
let marketSyncInterval = null;

function initializeFallbackRates() {
  CEREAL_DEFINITIONS.forEach((c) => {
    currentRates[c.id] = {
      price: c.baseINR,
      change: 0.0,
      pct: 0.0,
      symbol: c.symbol,
      name: c.name,
      category: c.category,
      totalCapacityKg: c.capacityKg,
      sealedKg: 0,
      unsealedKg: c.capacityKg,
      source: 'CALIBRATED_SPOT',
      updatedAt: new Date().toISOString()
    };
  });
}

initializeFallbackRates();

// Ensure all 40 cereals exist in PostgreSQL cereal_inventory with 1,00,000 kg pool
async function syncInventoryFromDb() {
  try {
    for (const c of CEREAL_DEFINITIONS) {
      await db.query(
        `INSERT INTO cereal_inventory (cereal_id, name, symbol, category, total_capacity_kg, sealed_kg, unsealed_kg, market_price_inr)
         VALUES ($1, $2, $3, $4, $5, 0, $5, $6)
         ON CONFLICT (cereal_id) DO NOTHING`,
        [c.id, c.name, c.symbol, c.category, c.capacityKg, c.baseINR]
      );
    }

    const res = await db.query(
      `SELECT cereal_id, total_capacity_kg, sealed_kg, unsealed_kg, market_price_inr FROM cereal_inventory`
    );
    res.rows.forEach((row) => {
      if (currentRates[row.cereal_id]) {
        currentRates[row.cereal_id].totalCapacityKg = parseFloat(row.total_capacity_kg) || 100000;
        currentRates[row.cereal_id].sealedKg = parseFloat(row.sealed_kg) || 0;
        currentRates[row.cereal_id].unsealedKg = parseFloat(row.unsealed_kg) || 0;
      }
    });
  } catch (err) {
    console.warn('[CerealPriceService] Inventory DB sync warning:', err.message);
  }
}

// Fetch live market prices via COMMODITY_API_KEY + Yahoo Finance Agricultural Futures
async function fetchLiveMarketRates() {
  if (!liveApiEnabled) {
    lastApiSyncStatus = 'MANUAL_FALLBACK_ACTIVE';
    return;
  }

  let usdInr = 84.5;
  const benchmarkPct = { wheat: 0, rice: 0, corn: 0, oats: 0 };

  try {
    const fx = await yahooFinance.quote('INR=X');
    if (fx?.regularMarketPrice) {
      usdInr = fx.regularMarketPrice;
    }
  } catch {
    // Use fallback USDINR
  }

  // Optional external Commodity API Key check (if configured with a real key)
  const apiKey = process.env.COMMODITY_API_KEY;
  if (apiKey && !apiKey.startsWith('demo_')) {
    try {
      const resp = await axios.get('https://api.api-ninjas.com/v1/commodityprice?name=wheat', {
        headers: { 'X-Api-Key': apiKey },
        timeout: 4000
      });
      if (resp.data?.price) {
        lastApiSyncStatus = 'LIVE_API_KEY_CONNECTED';
      }
    } catch {
      // Fall through cleanly to Yahoo Finance agricultural futures
    }
  }

  const benchmarkQuotes = [
    { key: 'wheat', symbol: 'ZW=F' },
    { key: 'rice', symbol: 'ZR=F' },
    { key: 'corn', symbol: 'ZC=F' },
    { key: 'oats', symbol: 'ZO=F' }
  ];

  let liveCount = 0;
  for (const b of benchmarkQuotes) {
    try {
      const q = await yahooFinance.quote(b.symbol);
      if (q && q.regularMarketPrice) {
        const pct = parseFloat(q.regularMarketChangePercent || 0);
        benchmarkPct[b.key] = pct;
        liveCount++;
      }
    } catch {
      // Keep 0% fallback
    }
  }

  lastApiSyncStatus = liveCount > 0 ? 'LIVE_MARKET_FEED' : 'CALIBRATED_SPOT';

  const nowIso = new Date().toISOString();
  for (const c of CEREAL_DEFINITIONS) {
    const prev = currentRates[c.id];
    const pctMove = benchmarkPct[c.proxyType] || 0;
    const adjustedPrice = Number((c.baseINR * (1 + pctMove / 100)).toFixed(2));
    const diff = Number((adjustedPrice - c.baseINR).toFixed(2));

    currentRates[c.id] = {
      ...prev,
      price: adjustedPrice,
      change: diff,
      pct: Number(pctMove.toFixed(2)),
      source: liveCount > 0 ? 'LIVE_API' : 'CALIBRATED_SPOT',
      updatedAt: nowIso
    };

    try {
      await db.query(
        `UPDATE cereal_inventory SET market_price_inr = $1, updated_at = NOW() WHERE cereal_id = $2`,
        [adjustedPrice, c.id]
      );
    } catch {
      // Non-fatal
    }
  }

  await syncInventoryFromDb();
  if (globalIo) {
    globalIo.emit('cereal_rates_update', getLiveCerealPayload());
  }
}

function getLiveCerealRates() {
  return currentRates;
}

function getLiveCerealPayload() {
  return {
    rates: currentRates,
    liveApiEnabled,
    apiStatus: lastApiSyncStatus,
    apiKeyConfigured: Boolean(process.env.COMMODITY_API_KEY),
    timestamp: Date.now()
  };
}

function setLiveApiEnabled(enabled) {
  liveApiEnabled = Boolean(enabled);
  if (liveApiEnabled) {
    fetchLiveMarketRates().catch(() => {});
  } else {
    lastApiSyncStatus = 'MANUAL_FALLBACK_ACTIVE';
    Object.keys(currentRates).forEach((id) => {
      currentRates[id].source = 'CALIBRATED_SPOT';
    });
    if (globalIo) {
      globalIo.emit('cereal_rates_update', getLiveCerealPayload());
    }
  }
  return getLiveCerealPayload();
}

function startCerealPriceEngine(io) {
  globalIo = io;
  if (marketSyncInterval) clearInterval(marketSyncInterval);
  if (liveTickInterval) clearInterval(liveTickInterval);

  setTimeout(() => {
    syncInventoryFromDb().then(() => fetchLiveMarketRates());
  }, 1500);

  // Sync live commodity API every 60 seconds
  marketSyncInterval = setInterval(() => {
    fetchLiveMarketRates();
  }, 60000);

  // Micro live market pulse every 3 seconds when liveApiEnabled is true
  liveTickInterval = setInterval(() => {
    if (!globalIo) return;
    const nowIso = new Date().toISOString();
    CEREAL_DEFINITIONS.forEach((c) => {
      const cur = currentRates[c.id];
      const jitter = liveApiEnabled ? (Math.random() - 0.5) * 0.0025 : 0; // +/- 0.125%
      const nextPrice = Math.max(1, Number((cur.price * (1 + jitter)).toFixed(2)));
      const change = Number((nextPrice - c.baseINR).toFixed(2));
      const pct = Number((((nextPrice - c.baseINR) / c.baseINR) * 100).toFixed(2));
      currentRates[c.id] = {
        ...cur,
        price: nextPrice,
        change,
        pct,
        updatedAt: nowIso
      };
    });
    globalIo.emit('cereal_rates_update', getLiveCerealPayload());
  }, 3000);
}

module.exports = {
  CEREAL_DEFINITIONS,
  getLiveCerealRates,
  getLiveCerealPayload,
  setLiveApiEnabled,
  syncInventoryFromDb,
  fetchLiveMarketRates,
  startCerealPriceEngine
};

