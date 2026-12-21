import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Search,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Clock,
  Lock,
  Sparkles,
  Wheat,
  CheckCircle2,
  AlertCircle,
  Wallet,
  ArrowUpRight
} from 'lucide-react';
import { io } from 'socket.io-client';
import './AboutUs.css';
import { cereals, HOLDING_PLANS, CEREAL_PLATFORM_FEE_PCT, createAllCerealRates } from './cereals';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const CATEGORIES = [
  'All Cereals',
  'Staple & Ancient Wheats',
  'Rice Varieties',
  'Millets & Sorghums',
  'Maize, Oats & Pseudocereals'
];

function formatCountdown(settlesAt) {
  const diff = new Date(settlesAt).getTime() - Date.now();
  if (diff <= 0) return 'Settling now...';
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export default function AboutUs({
  walletBalance = 0,
  isLoggedIn = false,
  onRequireAuth,
  onWalletSync
}) {
  const [cerealRates, setCerealRates] = useState(() => createAllCerealRates());
  const [liveApiEnabled, setLiveApiEnabled] = useState(true);
  const [apiStatus, setApiStatus] = useState('CONNECTING');
  const [activeCategory, setActiveCategory] = useState('All Cereals');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('no');
  const [activeTab, setActiveTab] = useState('market'); // 'market' | 'lots'
  const [selectedCereal, setSelectedCereal] = useState(null);
  const [investAmount, setInvestAmount] = useState('10000');
  const [inputMode, setInputMode] = useState('inr'); // 'inr' | 'kg'
  const [holdingPlan, setHoldingPlan] = useState(''); // optional: '' | '1m' | '6m' | '1y'
  const [tradeMode, setTradeMode] = useState('buy'); // 'buy' | 'sell'
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [userLots, setUserLots] = useState([]);
  const [localWallet, setLocalWallet] = useState(walletBalance);
  const [gstPercentage, setGstPercentage] = useState(0);
  const [, setTick] = useState(0);

  useEffect(() => {
    setLocalWallet(walletBalance);
  }, [walletBalance]);

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const fetchRates = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/cereals/live-rates`);
      const data = await res.json();
      if (data.success && data.rates) {
        setCerealRates(prev => ({ ...prev, ...data.rates }));
        setLiveApiEnabled(Boolean(data.liveApiEnabled));
        setApiStatus(data.apiStatus || 'LIVE_MARKET_FEED');
      }
    } catch {
      setApiStatus('CALIBRATED_SPOT');
    }
  };

  const fetchUserLots = async () => {
    const token = localStorage.getItem('vb_jwt_token') || localStorage.getItem('token');
    if (!token || !isLoggedIn) return;
    try {
      const res = await fetch(`${BACKEND_URL}/api/cereals/lots`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setUserLots(data.lots || []);
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    fetchRates();
    fetchUserLots();
    fetch(`${BACKEND_URL}/api/admin/platform-settings`)
      .then(r => r.json())
      .then(d => {
        if (d.success && d.settings) {
          setGstPercentage(Number(d.settings.gstPercentage) || 0);
        }
      })
      .catch(() => {});

    const socket = io(BACKEND_URL, { transports: ['websocket', 'polling'] });
    socket.on('cereal_rates_update', (payload) => {
      if (payload?.rates) {
        setCerealRates(prev => ({ ...prev, ...payload.rates }));
        setLiveApiEnabled(Boolean(payload.liveApiEnabled));
        setApiStatus(payload.apiStatus || 'LIVE_MARKET_FEED');
      }
    });
    socket.on('cereal_lot_settled', () => {
      fetchUserLots();
      fetchRates();
      if (onWalletSync) onWalletSync();
    });

    return () => socket.disconnect();
  }, [isLoggedIn]);

  const handleToggleLiveApi = async () => {
    const next = !liveApiEnabled;
    try {
      const res = await fetch(`${BACKEND_URL}/api/cereals/toggle-live-api`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: next })
      });
      const data = await res.json();
      if (data.success) {
        setLiveApiEnabled(Boolean(data.liveApiEnabled));
        setApiStatus(data.apiStatus || (next ? 'LIVE_MARKET_FEED' : 'MANUAL_FALLBACK_ACTIVE'));
      }
    } catch {
      // Ignore
    }
  };

  const filteredCereals = useMemo(() => {
    return cereals
      .filter((c) => {
        if (activeCategory !== 'All Cereals' && c.type !== activeCategory) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q) || c.type.toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        const ra = cerealRates[a.assetId] || { price: a.basePriceINR, unsealedKg: 100000 };
        const rb = cerealRates[b.assetId] || { price: b.basePriceINR, unsealedKg: 100000 };
        if (sortBy === 'price-desc') return rb.price - ra.price;
        if (sortBy === 'price-asc') return ra.price - rb.price;
        if (sortBy === 'stock-desc') return (rb.unsealedKg ?? 100000) - (ra.unsealedKg ?? 100000);
        return a.no - b.no;
      });
  }, [activeCategory, searchQuery, sortBy, cerealRates]);

  const handleBuyAndSeal = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      if (onRequireAuth) onRequireAuth();
      return;
    }
    const token = localStorage.getItem('vb_jwt_token') || localStorage.getItem('token');
    const rawVal = Number(investAmount);
    const activePrice = selectedCereal ? ((cerealRates[selectedCereal.assetId] || { price: selectedCereal.basePriceINR }).price || 0) : 0;
    const amount = inputMode === 'kg' ? rawVal * activePrice : rawVal;
    if (!rawVal || rawVal <= 0 || !amount || amount <= 0) {
      setFeedback({ type: 'error', text: inputMode === 'kg' ? 'Please enter a valid quantity in kg.' : 'Please enter a valid INR amount.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/cereals/buy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          cerealId: selectedCereal.assetId,
          amountInr: amount,
          holdingPlan: holdingPlan || 'none'
        })
      });
      const data = await res.json();
      if (!data.success) {
        setFeedback({ type: 'error', text: data.error || 'Purchase failed.' });
      } else {
        setFeedback({ type: 'success', text: data.message });
        if (typeof data.newWalletBalance === 'number') {
          setLocalWallet(data.newWalletBalance);
        }
        fetchUserLots();
        fetchRates();
        if (onWalletSync) onWalletSync(data.newWalletBalance);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while placing cereal order.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSellNow = async (lotId, cerealId) => {
    if (!isLoggedIn) {
      if (onRequireAuth) onRequireAuth();
      return;
    }
    const token = localStorage.getItem('vb_jwt_token') || localStorage.getItem('token');
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/cereals/sell`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || ''}`
        },
        body: JSON.stringify({ lotId, cerealId })
      });
      const data = await res.json();
      if (!data.success) {
        setFeedback({ type: 'error', text: data.error || 'Could not sell order.' });
      } else {
        setFeedback({ type: 'success', text: data.message });
        if (typeof data.newWalletBalance === 'number') setLocalWallet(data.newWalletBalance);
        fetchUserLots();
        fetchRates();
        if (onWalletSync) onWalletSync(data.newWalletBalance);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while selling order.' });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedPlanObj = HOLDING_PLANS.find(p => p.key === holdingPlan) || null;
  const selectedRate = selectedCereal ? (cerealRates[selectedCereal.assetId] || { price: selectedCereal.basePriceINR, unsealedKg: 100000, sealedKg: 0 }) : null;
  const numInput = Math.max(0, Number(investAmount) || 0);
  const pricePerKg = selectedRate && selectedRate.price > 0 ? selectedRate.price : 0;
  const numAmount = inputMode === 'kg' ? numInput * pricePerKg : numInput;
  const estKg = inputMode === 'kg' ? numInput : (pricePerKg > 0 ? numAmount / pricePerKg : 0);
  const estGrossMaturity = numAmount * (selectedPlanObj ? selectedPlanObj.multiplier : 1);
  const estFee = (numAmount * CEREAL_PLATFORM_FEE_PCT) / 100;
  const estNetMaturity = estGrossMaturity - estFee;
  const estGst = (numAmount * gstPercentage) / 100;
  const estTotalDebit = numAmount + estGst;

  const sealedLotsCount = userLots.filter(l => l.status === 'SEALED').length;

  return (
    <div className="about-us-exact-container" style={{ paddingTop: '36px', paddingBottom: '72px' }}>
      {/* Hero Section */}
      <section className="elements-hero" style={{ maxWidth: '1100px', marginBottom: '28px' }}>
        <span className="hero-tagline" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '5px 14px', borderRadius: '999px', background: 'rgba(217, 175, 86, 0.08)', border: '1px solid rgba(217, 175, 86, 0.25)' }}>
          <Wheat size={14} /> INSTITUTIONAL AGRICULTURAL EXCHANGE
        </span>
        <h1 className="hero-title" style={{ fontSize: 'clamp(28px, 4vw, 42px)', marginTop: '12px', marginBottom: '12px' }}>
          The World&apos;s Most Valuable Cereals
        </h1>
        <p className="hero-subtitle" style={{ maxWidth: '680px', fontSize: '14.5px', lineHeight: '1.6', color: '#b4acc2', textWrap: 'balance' }}>
          Buy &amp; sell 40 verified grain varieties anytime — each backed by a <strong>1,00,000 kg</strong> pool.
          Hold for <strong>Every Month (+2%)</strong>, <strong>6 Months (+5%)</strong>, or <strong>1 Year (+10%)</strong> above purchase price.
        </p>

        {/* Unified Action & Wallet Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '24px' }}>
          {isLoggedIn && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 20px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(217, 175, 86, 0.14) 0%, rgba(217, 175, 86, 0.04) 100%)',
              border: '1px solid rgba(217, 175, 86, 0.38)',
              color: '#e6c273',
              fontWeight: 700,
              fontSize: '13.5px',
              minHeight: '44px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
              fontVariantNumeric: 'tabular-nums'
            }}>
              <Wallet size={16} />
              <span>Available Wallet: ₹{Number(localWallet || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('market')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 22px',
              borderRadius: '12px',
              background: activeTab === 'market' ? 'linear-gradient(135deg, #d9af56, #b88a2e)' : 'rgba(255, 255, 255, 0.06)',
              color: activeTab === 'market' ? '#060309' : '#ffffff',
              border: '1px solid rgba(217, 175, 86, 0.35)',
              fontWeight: 700,
              fontSize: '13.5px',
              cursor: 'pointer',
              minHeight: '44px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
              transition: 'all 0.2s ease'
            }}
          >
            <Wheat size={16} />
            <span>40 Cereals</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('lots')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 22px',
              borderRadius: '12px',
              background: activeTab === 'lots' ? 'linear-gradient(135deg, #d9af56, #b88a2e)' : 'rgba(255, 255, 255, 0.06)',
              color: activeTab === 'lots' ? '#060309' : '#ffffff',
              border: '1px solid rgba(217, 175, 86, 0.35)',
              fontWeight: 700,
              fontSize: '13.5px',
              cursor: 'pointer',
              minHeight: '44px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
              transition: 'all 0.2s ease'
            }}
          >
            <Clock size={16} />
            <span>My Active Orders ({sealedLotsCount})</span>
          </button>
        </div>
      </section>

      {/* 4-Column Institutional Metrics Strip */}
      <section className="highlights-grid" style={{ maxWidth: '1400px', gap: '18px', marginBottom: '34px' }}>
        <div className="highlight-card" style={{ padding: '18px 20px', borderRadius: '14px', background: 'linear-gradient(180deg, rgba(22, 14, 34, 0.78) 0%, rgba(10, 6, 18, 0.92) 100%)', borderTop: '2px solid rgba(217, 175, 86, 0.55)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', color: '#9c93a8', textTransform: 'uppercase' }}>Reserve Pool</span>
            <div className="highlight-icon-wrapper">
              <ShieldCheck size={16} />
            </div>
          </div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.3px', fontVariantNumeric: 'tabular-nums' }}>
            1,00,000 kg <span style={{ fontSize: '12px', fontWeight: 600, color: '#d9af56' }}>/ Variety</span>
          </div>
          <p className="highlight-desc" style={{ fontSize: '12px', lineHeight: '1.5' }}>
            Dedicated commodity allocation per grain. Pools lock automatically once 100% subscribed.
          </p>
        </div>

        <div className="highlight-card" style={{ padding: '18px 20px', borderRadius: '14px', background: 'linear-gradient(180deg, rgba(22, 14, 34, 0.78) 0%, rgba(10, 6, 18, 0.92) 100%)', borderTop: '2px solid rgba(16, 185, 129, 0.6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', color: '#9c93a8', textTransform: 'uppercase' }}>1 Year Hold</span>
            <div className="highlight-icon-wrapper" style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.25)' }}>
              <TrendingUp size={16} />
            </div>
          </div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: '#10b981', letterSpacing: '-0.3px', fontVariantNumeric: 'tabular-nums' }}>
            +10% Return <span style={{ fontSize: '12px', fontWeight: 600, color: '#6ee7b7' }}>(1.10×)</span>
          </div>
          <p className="highlight-desc" style={{ fontSize: '12px', lineHeight: '1.5' }}>
            Hold for 1 year (365 days) to earn 10% higher than your purchase price.
          </p>
        </div>

        <div className="highlight-card" style={{ padding: '18px 20px', borderRadius: '14px', background: 'linear-gradient(180deg, rgba(22, 14, 34, 0.78) 0%, rgba(10, 6, 18, 0.92) 100%)', borderTop: '2px solid rgba(245, 158, 11, 0.55)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', color: '#9c93a8', textTransform: 'uppercase' }}>6 Months Hold</span>
            <div className="highlight-icon-wrapper" style={{ color: '#f59e0b', background: 'rgba(245, 158, 11, 0.12)', borderColor: 'rgba(245, 158, 11, 0.25)' }}>
              <Clock size={16} />
            </div>
          </div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: '#f59e0b', letterSpacing: '-0.3px', fontVariantNumeric: 'tabular-nums' }}>
            +5% Return <span style={{ fontSize: '12px', fontWeight: 600, color: '#fcd34d' }}>(1.05×)</span>
          </div>
          <p className="highlight-desc" style={{ fontSize: '12px', lineHeight: '1.5' }}>
            Hold for 6 months (180 days) to earn 5% higher than your purchase price.
          </p>
        </div>

        <div className="highlight-card" style={{ padding: '18px 20px', borderRadius: '14px', background: 'linear-gradient(180deg, rgba(22, 14, 34, 0.78) 0%, rgba(10, 6, 18, 0.92) 100%)', borderTop: '2px solid rgba(217, 175, 86, 0.55)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', color: '#9c93a8', textTransform: 'uppercase' }}>Every Month Hold</span>
            <div className="highlight-icon-wrapper">
              <Sparkles size={16} />
            </div>
          </div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: '#d9af56', letterSpacing: '-0.3px', fontVariantNumeric: 'tabular-nums' }}>
            +2% Return <span style={{ fontSize: '12px', fontWeight: 600, color: '#f5d380' }}>(1.02×)</span>
          </div>
          <p className="highlight-desc" style={{ fontSize: '12px', lineHeight: '1.5' }}>
            Hold every month (30 days) for +2%, or buy &amp; sell anytime with 0.01% flat fee.
          </p>
        </div>
      </section>

      {activeTab === 'lots' ? (
        <section style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <h2 style={{ color: '#ffffff', fontSize: '20px', fontWeight: 800, marginBottom: '18px' }}>
            My Active &amp; Auto-Settled Cereal Orders
          </h2>
          {!isLoggedIn ? (
            <div style={{ background: 'rgba(16, 12, 24, 0.85)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '40px', textAlign: 'center', color: '#9c93a8' }}>
              Please sign in to view your active cereal orders and 24-hour auto-settlement countdowns.
            </div>
          ) : userLots.length === 0 ? (
            <div style={{ background: 'rgba(16, 12, 24, 0.85)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '40px', textAlign: 'center', color: '#9c93a8' }}>
              No cereal orders yet. Click any cereal card in the market to place your first order!
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '18px' }}>
              {userLots.map((lot) => {
                const isSealed = lot.status === 'SEALED';
                return (
                  <div
                    key={lot.id}
                    style={{
                      background: 'linear-gradient(180deg, rgba(16, 12, 24, 0.92) 0%, rgba(7, 4, 12, 0.98) 100%)',
                      border: `1px solid ${isSealed ? 'rgba(245, 158, 11, 0.35)' : 'rgba(16, 185, 129, 0.35)'}`,
                      borderRadius: '14px',
                      padding: '18px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                          src={`/cereals/${lot.cereal_id}.png`}
                          alt={lot.cereal_name}
                          style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontWeight: 800, color: '#ffffff', fontSize: '15px' }}>{lot.cereal_name}</div>
                          <div style={{ fontSize: '12px', color: '#9c93a8' }}>
                            {Number(lot.quantity_kg).toFixed(2)} kg @ ₹{Number(lot.buy_price_inr).toFixed(2)}/kg
                          </div>
                        </div>
                      </div>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        padding: '4px 10px',
                        borderRadius: '999px',
                        background: isSealed ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                        color: isSealed ? '#f59e0b' : '#10b981'
                      }}>
                        {isSealed ? `${lot.holding_plan === '1y' ? '1 YR (+10%)' : lot.holding_plan === '6m' ? '6 MO (+5%)' : '1 MO (+2%)'}` : 'SOLD / SETTLED'}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12.5px', background: 'rgba(0,0,0,0.35)', padding: '12px', borderRadius: '10px', marginBottom: '12px' }}>
                      <div>
                        <div style={{ color: '#9c93a8', fontSize: '11px' }}>Invested</div>
                        <div style={{ color: '#ffffff', fontWeight: 700 }}>₹{Number(lot.invested_amount_inr).toLocaleString('en-IN')}</div>
                      </div>
                      <div>
                        <div style={{ color: '#9c93a8', fontSize: '11px' }}>Target Payout (+{lot.bonus_pct || 10}%)</div>
                        <div style={{ color: '#10b981', fontWeight: 700 }}>₹{Number(lot.gross_sale_inr).toLocaleString('en-IN')}</div>
                      </div>
                      <div>
                        <div style={{ color: '#9c93a8', fontSize: '11px' }}>Platform Fee (0.01%)</div>
                        <div style={{ color: '#f59e0b', fontWeight: 700 }}>-₹{Number(lot.fee_inr).toFixed(2)}</div>
                      </div>
                      <div>
                        <div style={{ color: '#9c93a8', fontSize: '11px' }}>Net Wallet Credit</div>
                        <div style={{ color: '#d9af56', fontWeight: 800 }}>₹{Number(lot.net_credit_inr).toLocaleString('en-IN')}</div>
                      </div>
                    </div>

                    {isSealed ? (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', fontSize: '12px', color: '#f59e0b', fontWeight: 700 }}>
                        <span>Matures: {new Date(lot.settles_at).toLocaleDateString('en-IN')}</span>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleSellNow(lot.id, lot.cereal_id)}
                          style={{
                            padding: '6px 14px',
                            borderRadius: '8px',
                            border: 'none',
                            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                            color: '#060309',
                            fontWeight: 800,
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          Sell Now
                        </button>
                      </div>
                    ) : (
                      <div style={{ fontSize: '12px', color: '#10b981', fontWeight: 700 }}>
                        <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                        Credited to wallet on {new Date(lot.settled_at).toLocaleString()}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Sleek Glassmorphic Controls Bar */}
          <section className="controls-container">
            <div className="filter-tabs">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-tab-btn ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="search-sort-box">
              <div className="search-input-wrapper">
                <Search size={16} className="search-icon" />
                <input
                  type="text"
                  className="search-bar-input"
                  placeholder="Search cereal name or symbol..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="sort-select-wrapper">
                <span className="sort-label">Sort</span>
                <select
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="no">Catalog (1–40)</option>
                  <option value="price-desc">Price: High → Low</option>
                  <option value="price-asc">Price: Low → High</option>
                  <option value="stock-desc">Available Stock</option>
                </select>
              </div>
            </div>
          </section>

          {/* 40 Cereals Symmetrical Luxury Grid */}
          <section className="cereals-pro-grid">
            {filteredCereals.map((c) => {
              const rate = cerealRates[c.assetId] || { price: c.basePriceINR, pct: 0, unsealedKg: 100000, sealedKg: 0 };
              const unsealed = rate.unsealedKg ?? 100000;
              const capacity = rate.totalCapacityKg || 100000;
              const pctAvailable = Math.max(0, Math.min(100, (unsealed / capacity) * 100));
              const isUp = (rate.pct || 0) >= 0;
              const isSoldOut = unsealed <= 0;

              return (
                <div
                  key={c.assetId}
                  className={`metal-grid-card group-${c.group}`}
                  onClick={() => {
                    setSelectedCereal(c);
                    setTradeMode('buy');
                    setFeedback(null);
                  }}
                  style={{ padding: '16px 14px', minHeight: '268px', justifyContent: 'space-between' }}
                >
                  {/* Top Meta Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#7c748a', fontVariantNumeric: 'tabular-nums' }}>
                      #{String(c.no).padStart(2, '0')}
                    </span>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      padding: '3px 8px',
                      borderRadius: '999px',
                      background: isSoldOut ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.14)',
                      color: isSoldOut ? '#ef4444' : '#10b981',
                      border: `1px solid ${isSoldOut ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.28)'}`
                    }}>
                      {isSoldOut ? 'SOLD OUT' : 'UP TO +10%'}
                    </span>
                  </div>

                  {/* Symbol & Name */}
                  <div>
                    <div className="card-symbol" style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '0.8px', lineHeight: 1.1 }}>
                      {c.symbol}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', marginTop: '2px' }}>
                      {c.name}
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#8f869e', marginTop: '2px' }}>
                      {c.type}
                    </div>
                  </div>

                  {/* Circular Grain Photo with Ambient Pedestal Halo */}
                  <div className="card-ore-container" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '10px auto' }}>
                    <img
                      src={`/cereals/${c.assetId}.png`}
                      alt={c.name}
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        width: '82px',
                        height: '82px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        boxShadow: '0 8px 22px rgba(0, 0, 0, 0.65)'
                      }}
                    />
                  </div>

                  {/* Live Price & Delta */}
                  <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px', fontVariantNumeric: 'tabular-nums' }}>
                      <span style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff' }}>
                        ₹{Number(rate.price).toFixed(2)}<span style={{ fontSize: '11px', color: '#9c93a8', fontWeight: 500 }}>/kg</span>
                      </span>
                      <span style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: isUp ? '#10b981' : '#ef4444',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '2px'
                      }}>
                        {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {isUp ? '+' : ''}{Number(rate.pct || 0).toFixed(2)}%
                      </span>
                    </div>

                    {/* 1,00,000 kg Unsealed Pool Bar */}
                    <div style={{ textAlign: 'left', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#8f869e', marginBottom: '4px' }}>
                        <span>Pool</span>
                        <span style={{ color: isSoldOut ? '#ef4444' : '#d9af56', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                          {Math.round(unsealed).toLocaleString('en-IN')} / 1,00,000 kg
                        </span>
                      </div>
                      <div style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.07)', borderRadius: '999px', overflow: 'hidden' }}>
                        <div style={{
                          width: `${pctAvailable}%`,
                          height: '100%',
                          background: isSoldOut ? '#ef4444' : 'linear-gradient(90deg, #d9af56, #10b981)',
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                    </div>

                    <div style={{
                      width: '100%',
                      padding: '7px 10px',
                      borderRadius: '8px',
                      background: 'rgba(217, 175, 86, 0.1)',
                      border: '1px solid rgba(217, 175, 86, 0.25)',
                      color: '#d9af56',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px'
                    }}>
                      <span>{isSoldOut ? 'Pool Locked' : 'Buy Now'}</span>
                      {!isSoldOut && <ArrowUpRight size={13} />}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        </>
      )}

      {/* Buy Now / Same-Day Lock Modal */}
      {selectedCereal && selectedRate && (
        <div
          className="cereal-buy-overlay"
          onClick={() => setSelectedCereal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100000,
            background: 'rgba(4, 2, 10, 0.84)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '14px',
            boxSizing: 'border-box'
          }}
        >
          <div
            className="cereal-buy-modal"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '460px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxSizing: 'border-box',
              background: 'linear-gradient(145deg, #160d24 0%, #090510 100%)',
              border: '1px solid rgba(217, 175, 86, 0.38)',
              borderRadius: '18px',
              padding: '20px',
              color: '#ffffff',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img
                  src={`/cereals/${selectedCereal.assetId}.png`}
                  alt={selectedCereal.name}
                  style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <h3 style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>
                    {selectedCereal.name} <span style={{ color: '#d9af56', fontSize: '13px' }}>({selectedCereal.symbol})</span>
                  </h3>
                  <div style={{ fontSize: '12px', color: '#9c93a8' }}>{selectedCereal.type}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCereal(null)}
                style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: '#fff', borderRadius: '8px', width: '36px', height: '36px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
              <div style={{ background: 'rgba(0,0,0,0.35)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '11px', color: '#9c93a8' }}>Live Market Price</div>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>₹{Number(selectedRate.price).toFixed(2)}/kg</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.35)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '11px', color: '#9c93a8' }}>Available Pool</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#d9af56' }}>
                  {Math.round(selectedRate.unsealedKg ?? 100000).toLocaleString('en-IN')} kg
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
              <button
                type="button"
                onClick={() => { setTradeMode('buy'); setFeedback(null); }}
                style={{
                  padding: '10px',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  border: 'none',
                  background: tradeMode === 'buy' ? '#d9af56' : 'rgba(255,255,255,0.06)',
                  color: tradeMode === 'buy' ? '#060309' : '#9c93a8'
                }}
              >
                Buy Now (Wallet)
              </button>
              <button
                type="button"
                onClick={() => { setTradeMode('sell'); setFeedback(null); }}
                style={{
                  padding: '10px',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  border: 'none',
                  background: tradeMode === 'sell' ? '#f59e0b' : 'rgba(255,255,255,0.06)',
                  color: tradeMode === 'sell' ? '#060309' : '#9c93a8'
                }}
              >
                Sell Anytime
              </button>
            </div>

            {tradeMode === 'buy' ? (
              <form onSubmit={handleBuyAndSeal}>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', color: '#9c93a8', marginBottom: '6px' }}>
                    Holding Period Bonus <span style={{ color: '#6f677d' }}>(Optional)</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px', marginBottom: '12px' }}>
                    {HOLDING_PLANS.map((plan) => (
                      <button
                        key={plan.key}
                        type="button"
                        onClick={() => setHoldingPlan(holdingPlan === plan.key ? '' : plan.key)}
                        style={{
                          padding: '9px 6px',
                          borderRadius: '10px',
                          border: holdingPlan === plan.key ? '1px solid #d9af56' : '1px solid rgba(255,255,255,0.1)',
                          background: holdingPlan === plan.key ? 'rgba(217, 175, 86, 0.2)' : 'rgba(255,255,255,0.04)',
                          color: holdingPlan === plan.key ? '#f5d380' : '#b4acc2',
                          cursor: 'pointer',
                          textAlign: 'center'
                        }}
                      >
                        <div style={{ fontSize: '11.5px', fontWeight: 700 }}>{plan.shortLabel}</div>
                        <div style={{ fontSize: '12px', fontWeight: 900, color: '#10b981' }}>+{plan.bonusPct}%</div>
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#9c93a8', marginBottom: '6px', gap: '8px' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <span>{inputMode === 'kg' ? 'Quantity (kg)' : 'Amount (INR)'}</span>
                      <div style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.06)', borderRadius: '6px', padding: '2px', border: '1px solid rgba(217, 175, 86, 0.25)' }}>
                        <button
                          type="button"
                          onClick={() => {
                            if (inputMode !== 'inr') {
                              const next = pricePerKg > 0 ? (numInput * pricePerKg).toFixed(2) : '0';
                              setInvestAmount(Number(next) > 0 ? String(Number(next)) : '');
                              setInputMode('inr');
                            }
                          }}
                          style={{
                            padding: '2px 8px',
                            borderRadius: '4px',
                            border: 'none',
                            fontSize: '10.5px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            background: inputMode === 'inr' ? '#d9af56' : 'transparent',
                            color: inputMode === 'inr' ? '#060309' : '#9c93a8'
                          }}
                        >
                          ₹ INR
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (inputMode !== 'kg') {
                              const next = pricePerKg > 0 ? (numInput / pricePerKg).toFixed(2) : '0';
                              setInvestAmount(Number(next) > 0 ? String(Number(next)) : '');
                              setInputMode('kg');
                            }
                          }}
                          style={{
                            padding: '2px 8px',
                            borderRadius: '4px',
                            border: 'none',
                            fontSize: '10.5px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            background: inputMode === 'kg' ? '#d9af56' : 'transparent',
                            color: inputMode === 'kg' ? '#060309' : '#9c93a8'
                          }}
                        >
                          kg
                        </button>
                      </div>
                    </div>
                    <span>Wallet: ₹{Number(localWallet || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={investAmount}
                    placeholder={inputMode === 'kg' ? 'Enter quantity (kg)' : 'Enter amount (₹)'}
                    onChange={(e) => setInvestAmount(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(217, 175, 86, 0.35)',
                      borderRadius: '10px',
                      color: '#ffffff',
                      fontSize: '16px',
                      fontWeight: 700,
                      boxSizing: 'border-box'
                    }}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px', marginTop: '8px' }}>
                    {(inputMode === 'kg' ? [1, 5, 10, 50] : [1000, 5000, 10000, 25000]).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setInvestAmount(String(preset))}
                        style={{
                          padding: '8px 4px',
                          borderRadius: '8px',
                          border: '1px solid rgba(255,255,255,0.1)',
                          background: Number(investAmount) === preset ? 'rgba(217, 175, 86, 0.25)' : 'rgba(255,255,255,0.04)',
                          color: '#d9af56',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {inputMode === 'kg' ? `${preset} kg` : `₹${preset.toLocaleString('en-IN')}`}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '12px', padding: '14px', marginBottom: '16px', fontSize: '13px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: '#9c93a8' }}>Quantity Purchased Today:</span>
                    <span style={{ fontWeight: 700 }}>{estKg.toFixed(2)} kg</span>
                  </div>
                  {selectedPlanObj && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ color: '#9c93a8' }}>{selectedPlanObj.label} Target (+{selectedPlanObj.bonusPct}%):</span>
                      <span style={{ color: '#10b981', fontWeight: 700 }}>₹{estGrossMaturity.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: '#9c93a8' }}>Platform Fee (0.01%):</span>
                    <span style={{ color: '#f59e0b', fontWeight: 700 }}>-₹{estFee.toFixed(2)}</span>
                  </div>
                  {gstPercentage > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#9c93a8' }}>GST ({gstPercentage}%):</span>
                      <span style={{ color: '#f59e0b', fontWeight: 700 }}>+₹{estGst.toFixed(2)}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed rgba(255,255,255,0.12)', paddingTop: '8px', fontSize: '14px' }}>
                    <span style={{ fontWeight: 800 }}>{selectedPlanObj ? `Net Payout at ${selectedPlanObj.shortLabel}:` : 'Est. Value (Sell Anytime):'}</span>
                    <span style={{ color: '#10b981', fontWeight: 900 }}>₹{estNetMaturity.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>

                {feedback && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    marginBottom: '14px',
                    fontSize: '12.5px',
                    background: feedback.type === 'error' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                    color: feedback.type === 'error' ? '#fca5a5' : '#6ee7b7',
                    border: `1px solid ${feedback.type === 'error' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`
                  }}>
                    {feedback.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || (selectedRate.unsealedKg ?? 100000) <= 0}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #d9af56, #b88a2e)',
                    color: '#060309',
                    fontWeight: 900,
                    fontSize: '14px',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    opacity: submitting ? 0.7 : 1
                  }}
                >
                  {submitting
                    ? 'Placing Order & Debiting Wallet...'
                    : (selectedRate.unsealedKg ?? 100000) <= 0
                      ? 'Pool Sold Out (0 kg Left)'
                      : `Buy ₹${estTotalDebit.toLocaleString('en-IN', { maximumFractionDigits: 2 })} from Wallet`}
                </button>
              </form>
            ) : (
              <div>
                <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '12px', padding: '14px', marginBottom: '16px', fontSize: '13px', color: '#d1fae5', lineHeight: '1.55' }}>
                  <div style={{ fontWeight: 800, marginBottom: '6px', color: '#10b981' }}>
                    Flexible Sell — Bonus Based on Holding Time
                  </div>
                  <div>• <strong>Every Month (30+ days):</strong> +2% higher than purchase price</div>
                  <div>• <strong>6 Months (180+ days):</strong> +5% higher than purchase price</div>
                  <div>• <strong>1 Year (365+ days):</strong> +10% higher than purchase price</div>
                  <div style={{ fontSize: '11.5px', color: '#9c93a8', marginTop: '6px' }}>Selling before 30 days returns your invested amount minus 0.01% platform fee.</div>
                </div>

                {feedback && (
                  <div style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    marginBottom: '14px',
                    fontSize: '12.5px',
                    background: feedback.type === 'error' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                    color: feedback.type === 'error' ? '#fca5a5' : '#6ee7b7'
                  }}>
                    {feedback.text}
                  </div>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSellNow(null, selectedCereal?.assetId)}
                  style={{
                    width: '100%',
                    padding: '13px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    color: '#060309',
                    fontWeight: 800,
                    fontSize: '13.5px',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    opacity: submitting ? 0.7 : 1
                  }}
                >
                  {submitting ? 'Selling Order...' : `Sell Active ${selectedCereal.name} Order Now`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
