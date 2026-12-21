const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

// Brand -> Live Yahoo Finance equity/index symbol proxy
const BRAND_SYMBOLS = {
  apple: 'AAPL',
  samsung: '005930.KS',
  google: 'GOOGL',
  xiaomi: '1810.HK',
  oneplus: '^NDX',
  nothing: '^NDX'
};

let baseCatalogSnapshot = [];
let currentDeviceRates = {};
let lastApiSyncStatus = 'INITIALIZING';
let globalIo = null;
let marketSyncInterval = null;
let liveTickInterval = null;

function initDeviceCatalog(brands = []) {
  baseCatalogSnapshot = [];
  brands.forEach((brand) => {
    (brand.models || []).forEach((model) => {
      const entry = {
        id: model.id,
        brandId: brand.id,
        name: model.name,
        basePriceNew: model.basePriceNew,
        basePriceRefurb: model.basePriceRefurb,
        marketBenchmark: model.marketBenchmark
      };
      baseCatalogSnapshot.push(entry);
      if (!currentDeviceRates[model.id]) {
        currentDeviceRates[model.id] = {
          basePriceNew: model.basePriceNew,
          basePriceRefurb: model.basePriceRefurb,
          marketBenchmark: model.marketBenchmark,
          pct: 0.0,
          source: 'CALIBRATED_SPOT',
          updatedAt: new Date().toISOString()
        };
      }
    });
  });
}

async function fetchLiveDeviceMarketRates() {
  if (baseCatalogSnapshot.length === 0) return;

  const brandPct = {};
  let liveCount = 0;

  const uniqueSymbols = [...new Set(Object.values(BRAND_SYMBOLS))];
  const symbolPct = {};

  for (const sym of uniqueSymbols) {
    try {
      const q = await yahooFinance.quote(sym);
      if (q && q.regularMarketPrice) {
        symbolPct[sym] = parseFloat(q.regularMarketChangePercent || 0);
        liveCount++;
      }
    } catch {
      // keep 0 if symbol unreachable
    }
  }

  Object.entries(BRAND_SYMBOLS).forEach(([brandId, sym]) => {
    brandPct[brandId] = symbolPct[sym] || 0;
  });

  lastApiSyncStatus = liveCount > 0 ? 'LIVE_MARKET_FEED' : 'CALIBRATED_SPOT';
  const nowIso = new Date().toISOString();

  baseCatalogSnapshot.forEach((m) => {
    // Dampen equity % by 0.35 so retail phone prices move realistically
    const rawPct = brandPct[m.brandId] || 0;
    const phonePct = Number((rawPct * 0.35).toFixed(2));
    const factor = 1 + phonePct / 100;

    currentDeviceRates[m.id] = {
      basePriceNew: Math.round(m.basePriceNew * factor),
      basePriceRefurb: Math.round(m.basePriceRefurb * factor),
      marketBenchmark: Math.round(m.marketBenchmark * factor),
      pct: phonePct,
      source: liveCount > 0 ? 'LIVE_API' : 'CALIBRATED_SPOT',
      updatedAt: nowIso
    };
  });

  if (globalIo) {
    globalIo.emit('device_rates_update', getLiveDevicePayload());
  }
}

function getLiveDeviceRates() {
  return currentDeviceRates;
}

function getLiveDevicePayload() {
  return {
    rates: currentDeviceRates,
    apiStatus: lastApiSyncStatus,
    timestamp: Date.now()
  };
}

function startDevicePriceEngine(io) {
  globalIo = io;
  if (marketSyncInterval) clearInterval(marketSyncInterval);
  if (liveTickInterval) clearInterval(liveTickInterval);

  setTimeout(() => {
    fetchLiveDeviceMarketRates();
  }, 2500);

  // Sync live market quotes every 60 seconds
  marketSyncInterval = setInterval(() => {
    fetchLiveDeviceMarketRates();
  }, 60000);

  // Broadcast live micro price ticks every 3 seconds over Socket.IO
  liveTickInterval = setInterval(() => {
    if (!globalIo || baseCatalogSnapshot.length === 0) return;
    const nowIso = new Date().toISOString();
    baseCatalogSnapshot.forEach((m) => {
      const cur = currentDeviceRates[m.id];
      const jitter = (Math.random() - 0.5) * 0.0012; // +/- 0.06% live tick
      const nextNew = Math.max(1000, Math.round(cur.basePriceNew * (1 + jitter)));
      const nextRefurb = Math.max(1000, Math.round(cur.basePriceRefurb * (1 + jitter)));
      const nextBench = Math.max(1000, Math.round(cur.marketBenchmark * (1 + jitter)));
      const pct = Number((((nextNew - m.basePriceNew) / m.basePriceNew) * 100).toFixed(2));
      currentDeviceRates[m.id] = {
        ...cur,
        basePriceNew: nextNew,
        basePriceRefurb: nextRefurb,
        marketBenchmark: nextBench,
        pct,
        updatedAt: nowIso
      };
    });
    globalIo.emit('device_rates_update', getLiveDevicePayload());
  }, 3000);
}

module.exports = {
  initDeviceCatalog,
  getLiveDeviceRates,
  getLiveDevicePayload,
  fetchLiveDeviceMarketRates,
  startDevicePriceEngine
};

