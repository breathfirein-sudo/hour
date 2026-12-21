/** 40 Global & Indian Cereals — each maps to a tradeable asset id with 1,00,000 kg pool capacity. */
export const cereals = [
  // Row 1 (1-10)
  { no: 1, symbol: 'WHT', name: 'Wheat', type: 'Staple & Ancient Wheats', group: 'gold', assetId: 'wheat', basePriceINR: 28.50, capacityKg: 100000 },
  { no: 2, symbol: 'RYE', name: 'Rye', type: 'Maize, Oats & Pseudocereals', group: 'bronze', assetId: 'rye', basePriceINR: 42.00, capacityKg: 100000 },
  { no: 3, symbol: 'SEM', name: 'Semolina', type: 'Staple & Ancient Wheats', group: 'silver', assetId: 'semolina', basePriceINR: 48.00, capacityKg: 100000 },
  { no: 4, symbol: 'JWR', name: 'Jowar', type: 'Millets & Sorghums', group: 'bronze', assetId: 'jowar', basePriceINR: 38.00, capacityKg: 100000 },
  { no: 5, symbol: 'KHR', name: 'Khorasan', type: 'Staple & Ancient Wheats', group: 'gold', assetId: 'khorasan', basePriceINR: 165.00, capacityKg: 100000 },
  { no: 6, symbol: 'FRK', name: 'Freekeh', type: 'Millets & Sorghums', group: 'green', assetId: 'freekeh', basePriceINR: 190.00, capacityKg: 100000 },
  { no: 7, symbol: 'WLD', name: 'Wildrice', type: 'Rice Varieties', group: 'dark', assetId: 'wildrice', basePriceINR: 320.00, capacityKg: 100000 },
  { no: 8, symbol: 'KMT', name: 'Kamut', type: 'Staple & Ancient Wheats', group: 'gold', assetId: 'kamut', basePriceINR: 175.00, capacityKg: 100000 },
  { no: 9, symbol: 'FON', name: 'Fonio', type: 'Millets & Sorghums', group: 'silver', assetId: 'fonio', basePriceINR: 240.00, capacityKg: 100000 },
  { no: 10, symbol: 'EMR', name: 'Emmer', type: 'Staple & Ancient Wheats', group: 'bronze', assetId: 'emmer', basePriceINR: 95.00, capacityKg: 100000 },

  // Row 2 (11-20)
  { no: 11, symbol: 'RIC', name: 'Rice', type: 'Rice Varieties', group: 'silver', assetId: 'rice', basePriceINR: 54.00, capacityKg: 100000 },
  { no: 12, symbol: 'BRL', name: 'Barley', type: 'Maize, Oats & Pseudocereals', group: 'gold', assetId: 'barley', basePriceINR: 34.00, capacityKg: 100000 },
  { no: 13, symbol: 'RAG', name: 'Ragi', type: 'Millets & Sorghums', group: 'bronze', assetId: 'ragi', basePriceINR: 44.50, capacityKg: 100000 },
  { no: 14, symbol: 'FAR', name: 'Farro', type: 'Staple & Ancient Wheats', group: 'gold', assetId: 'farro', basePriceINR: 155.00, capacityKg: 100000 },
  { no: 15, symbol: 'BJR', name: 'Bajra', type: 'Millets & Sorghums', group: 'dark', assetId: 'bajra', basePriceINR: 31.00, capacityKg: 100000 },
  { no: 16, symbol: 'JBT', name: 'Jobstears', type: 'Millets & Sorghums', group: 'silver', assetId: 'jobstears', basePriceINR: 145.00, capacityKg: 100000 },
  { no: 17, symbol: 'BAS', name: 'Basmati', type: 'Rice Varieties', group: 'gold', assetId: 'basmati', basePriceINR: 115.00, capacityKg: 100000 },
  { no: 18, symbol: 'CLR', name: 'Calrose', type: 'Rice Varieties', group: 'silver', assetId: 'calrose', basePriceINR: 140.00, capacityKg: 100000 },
  { no: 19, symbol: 'SAT', name: 'Sativa', type: 'Rice Varieties', group: 'gold', assetId: 'sativa', basePriceINR: 78.00, capacityKg: 100000 },
  { no: 20, symbol: 'SPT', name: 'Spelt', type: 'Staple & Ancient Wheats', group: 'bronze', assetId: 'spelt', basePriceINR: 135.00, capacityKg: 100000 },

  // Row 3 (21-30)
  { no: 21, symbol: 'MZE', name: 'Maize', type: 'Maize, Oats & Pseudocereals', group: 'gold', assetId: 'maize', basePriceINR: 25.50, capacityKg: 100000 },
  { no: 22, symbol: 'SRG', name: 'Sorghum', type: 'Millets & Sorghums', group: 'bronze', assetId: 'sorghum', basePriceINR: 36.50, capacityKg: 100000 },
  { no: 23, symbol: 'DRM', name: 'Durum', type: 'Staple & Ancient Wheats', group: 'gold', assetId: 'durum', basePriceINR: 35.00, capacityKg: 100000 },
  { no: 24, symbol: 'COX', name: 'Coix', type: 'Millets & Sorghums', group: 'silver', assetId: 'coix', basePriceINR: 150.00, capacityKg: 100000 },
  { no: 25, symbol: 'BLG', name: 'Bulgur', type: 'Rice Varieties', group: 'gold', assetId: 'bulgur', basePriceINR: 72.00, capacityKg: 100000 },
  { no: 26, symbol: 'ARB', name: 'Arborio', type: 'Rice Varieties', group: 'silver', assetId: 'arborio', basePriceINR: 210.00, capacityKg: 100000 },
  { no: 27, symbol: 'IND', name: 'Indica', type: 'Rice Varieties', group: 'gold', assetId: 'indica', basePriceINR: 62.00, capacityKg: 100000 },
  { no: 28, symbol: 'CHA', name: 'Chia', type: 'Maize, Oats & Pseudocereals', group: 'dark', assetId: 'chia', basePriceINR: 295.00, capacityKg: 100000 },
  { no: 29, symbol: 'AVN', name: 'Avena', type: 'Maize, Oats & Pseudocereals', group: 'silver', assetId: 'avena', basePriceINR: 82.00, capacityKg: 100000 },
  { no: 30, symbol: 'TEF', name: 'Teff', type: 'Millets & Sorghums', group: 'bronze', assetId: 'teff', basePriceINR: 265.00, capacityKg: 100000 },

  // Row 4 (31-40)
  { no: 31, symbol: 'OAT', name: 'Oats', type: 'Maize, Oats & Pseudocereals', group: 'silver', assetId: 'oats', basePriceINR: 68.00, capacityKg: 100000 },
  { no: 32, symbol: 'MLT', name: 'Millet', type: 'Millets & Sorghums', group: 'gold', assetId: 'millet', basePriceINR: 49.00, capacityKg: 100000 },
  { no: 33, symbol: 'VAL', name: 'Valencia', type: 'Rice Varieties', group: 'silver', assetId: 'valencia', basePriceINR: 185.00, capacityKg: 100000 },
  { no: 34, symbol: 'GLT', name: 'Glutinous', type: 'Rice Varieties', group: 'silver', assetId: 'glutinous', basePriceINR: 130.00, capacityKg: 100000 },
  { no: 35, symbol: 'SPZ', name: 'Spelz', type: 'Staple & Ancient Wheats', group: 'bronze', assetId: 'spelz', basePriceINR: 132.00, capacityKg: 100000 },
  { no: 36, symbol: 'SEC', name: 'Secale', type: 'Maize, Oats & Pseudocereals', group: 'bronze', assetId: 'secale', basePriceINR: 45.00, capacityKg: 100000 },
  { no: 37, symbol: 'ZEA', name: 'Zea', type: 'Maize, Oats & Pseudocereals', group: 'green', assetId: 'zea', basePriceINR: 27.00, capacityKg: 100000 },
  { no: 38, symbol: 'ENK', name: 'Einkorn', type: 'Staple & Ancient Wheats', group: 'bronze', assetId: 'einkorn', basePriceINR: 195.00, capacityKg: 100000 },
  { no: 39, symbol: 'QUN', name: 'Quinoa', type: 'Maize, Oats & Pseudocereals', group: 'gold', assetId: 'quinoa', basePriceINR: 280.00, capacityKg: 100000 },
  { no: 40, symbol: 'CRN', name: 'Corn', type: 'Maize, Oats & Pseudocereals', group: 'gold', assetId: 'corn', basePriceINR: 26.00, capacityKg: 100000 },
];

export const CEREAL_HIKE_MULTIPLIER = 1.1;
export const CEREAL_PLATFORM_FEE_PCT = 0.01; // 0.01%

export const HOLDING_PLANS = [
  { key: '1m', label: 'Every Month', shortLabel: '1 Month', days: 30, bonusPct: 2, multiplier: 1.02 },
  { key: '6m', label: '6 Months', shortLabel: '6 Months', days: 180, bonusPct: 5, multiplier: 1.05 },
  { key: '1y', label: '1 Year', shortLabel: '1 Year', days: 365, bonusPct: 10, multiplier: 1.10 },
];

export function createAllCerealRates(baseRates = {}) {
  const rates = { ...baseRates };
  cereals.forEach((c) => {
    if (rates[c.assetId]) return;
    rates[c.assetId] = {
      price: c.basePriceINR || 30.0,
      change: 0.0,
      pct: 0.0,
      totalCapacityKg: c.capacityKg || 100000,
      sealedKg: 0,
      unsealedKg: c.capacityKg || 100000,
    };
  });
  return rates;
}

export function createInitialCerealHoldings(seed = {}) {
  const holdings = { ...seed };
  cereals.forEach((c) => {
    if (holdings[c.assetId] === undefined) {
      holdings[c.assetId] = 0;
    }
  });
  return holdings;
}

