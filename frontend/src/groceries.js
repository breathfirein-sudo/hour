/** 19 Essential Groceries — each maps to a tradeable asset id with 1,00,000 kg pool capacity. */
export const groceries = [
  { no: 1, symbol: 'GHE', name: 'Ghee', type: 'Oils & Dairy', group: 'gold', assetId: 'ghee', basePriceINR: 620.00, capacityKg: 100000, icon: '🧈', color: '#f5b041' },
  { no: 2, symbol: 'TRM', name: 'Turmeric', type: 'Spices & Herbs', group: 'gold', assetId: 'turmeric', basePriceINR: 185.00, capacityKg: 100000, icon: '🟡', color: '#f4c430' },
  { no: 3, symbol: 'COR', name: 'Coriander', type: 'Spices & Herbs', group: 'green', assetId: 'coriander', basePriceINR: 145.00, capacityKg: 100000, icon: '🌿', color: '#52be80' },
  { no: 4, symbol: 'CMN', name: 'Cumin', type: 'Spices & Herbs', group: 'bronze', assetId: 'cumin', basePriceINR: 310.00, capacityKg: 100000, icon: '🟤', color: '#ca8a53' },
  { no: 5, symbol: 'CIN', name: 'Cinnamon', type: 'Spices & Herbs', group: 'bronze', assetId: 'cinnamon', basePriceINR: 420.00, capacityKg: 100000, icon: '🪵', color: '#b86b3a' },
  { no: 6, symbol: 'CRD', name: 'Cardamom', type: 'Spices & Herbs', group: 'green', assetId: 'cardamom', basePriceINR: 2450.00, capacityKg: 100000, icon: '🫛', color: '#45b39d' },
  { no: 7, symbol: 'NTM', name: 'Nutmeg', type: 'Spices & Herbs', group: 'bronze', assetId: 'nutmeg', basePriceINR: 890.00, capacityKg: 100000, icon: '🌰', color: '#a06a45' },
  { no: 8, symbol: 'CLV', name: 'Clove', type: 'Spices & Herbs', group: 'dark', assetId: 'clove', basePriceINR: 980.00, capacityKg: 100000, icon: '✨', color: '#8d5524' },
  { no: 9, symbol: 'CMS', name: 'Cumin Seeds', type: 'Spices & Herbs', group: 'bronze', assetId: 'cumin-seeds', basePriceINR: 295.00, capacityKg: 100000, icon: '🌾', color: '#d49a6a' },
  { no: 10, symbol: 'SFR', name: 'Saffron', type: 'Spices & Herbs', group: 'gold', assetId: 'saffron', basePriceINR: 185000.00, capacityKg: 100000, icon: '🌸', color: '#e74c3c' },
  { no: 11, symbol: 'BSR', name: 'Basmati Rice', type: 'Staples & Pulses', group: 'silver', assetId: 'basmati-rice', basePriceINR: 118.00, capacityKg: 100000, icon: '🍚', color: '#e5e7eb' },
  { no: 12, symbol: 'MNG', name: 'Moong Dal', type: 'Staples & Pulses', group: 'gold', assetId: 'moong-dal', basePriceINR: 112.00, capacityKg: 100000, icon: '🫘', color: '#f1c40f' },
  { no: 13, symbol: 'DCH', name: 'Dried Chilis', type: 'Spices & Herbs', group: 'dark', assetId: 'dried-chilis', basePriceINR: 245.00, capacityKg: 100000, icon: '🌶️', color: '#e11d48' },
  { no: 14, symbol: 'FGN', name: 'Fresh Ginger', type: 'Fresh Produce', group: 'bronze', assetId: 'fresh-ginger', basePriceINR: 120.00, capacityKg: 100000, icon: '🫚', color: '#d4a373' },
  { no: 15, symbol: 'ONI', name: 'Onions', type: 'Fresh Produce', group: 'bronze', assetId: 'onions', basePriceINR: 42.00, capacityKg: 100000, icon: '🧅', color: '#a855f7' },
  { no: 16, symbol: 'FCL', name: 'Fresh Cilantro', type: 'Fresh Produce', group: 'green', assetId: 'fresh-cilantro', basePriceINR: 85.00, capacityKg: 100000, icon: '🍃', color: '#10b981' },
  { no: 17, symbol: 'TMR', name: 'Tamarind Paste', type: 'Staples & Pulses', group: 'dark', assetId: 'tamarind-paste', basePriceINR: 160.00, capacityKg: 100000, icon: '🫙', color: '#92400e' },
  { no: 18, symbol: 'CRL', name: 'Curry Leaves', type: 'Fresh Produce', group: 'green', assetId: 'curry-leaves', basePriceINR: 130.00, capacityKg: 100000, icon: '🌱', color: '#22c55e' },
  { no: 19, symbol: 'COC', name: 'Coconut Oil', type: 'Oils & Dairy', group: 'silver', assetId: 'coconut-oil', basePriceINR: 225.00, capacityKg: 100000, icon: '🥥', color: '#cbd5e1' },
];

export const GROCERY_PLATFORM_FEE_PCT = 0.01; // 0.01%

export const GROCERY_HOLDING_PLANS = [
  { key: '1m', label: 'Every Month', shortLabel: '1 Month', days: 30, bonusPct: 2, multiplier: 1.02 },
  { key: '6m', label: '6 Months', shortLabel: '6 Months', days: 180, bonusPct: 5, multiplier: 1.05 },
  { key: '1y', label: '1 Year', shortLabel: '1 Year', days: 365, bonusPct: 10, multiplier: 1.10 },
];

export function getEarnedBonusPct(purchasedAt) {
  const days = (Date.now() - new Date(purchasedAt).getTime()) / (1000 * 60 * 60 * 24);
  if (days >= 365) return 10;
  if (days >= 180) return 5;
  if (days >= 30) return 2;
  return 0;
}

export function createAllGroceryRates(baseRates = {}) {
  const rates = { ...baseRates };
  groceries.forEach((g) => {
    if (rates[g.assetId]) return;
    rates[g.assetId] = {
      price: g.basePriceINR || 100.0,
      change: 0.0,
      pct: 0.0,
      totalCapacityKg: g.capacityKg || 100000,
      sealedKg: 0,
      unsealedKg: g.capacityKg || 100000,
    };
  });
  return rates;
}

