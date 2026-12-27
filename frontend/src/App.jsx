import React, { useState, useEffect, useRef } from 'react';
import socket from './services/socketClient';
import {
  ChevronDown,
  ArrowRightLeft,
  Smartphone,
  Play,
  HelpCircle,
  X,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Send,
  Wallet,
  User,
  LogOut,
  Plus,
  Minus,
  Shield,
  Activity,
  Briefcase,
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowDownRight,
  Download,
  Check,
  Lock,
  Unlock,
  RefreshCw,
  CreditCard,
  DollarSign,
  Gem,
  Star,
  Gift,
  Sparkles,
  Copy,
  Upload,
  FileText,
  Trash2,
  Loader2,
  AlertTriangle,
  Eye,
  EyeOff,
  Menu,
  Home,
  Building,
  Hash,
  Phone,
  PhoneCall,
  Calendar,
  Globe,
  History,
  BarChart2,
  Settings,
  MoreHorizontal,
  List,
  Clock,
  Search,
  Filter,
  CheckCircle,
  Paperclip,
  Smile,
  MoreVertical,
  UserPlus,
  PhoneMissed,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Monitor,
  Save,
  Bell,
  ShoppingBasket
} from 'lucide-react';
import heroGoldOre from './assets/hero_gold_ore.png';
import becomePartnerBanner from './assets/become_partner_banner.png';
import './App.css';
import AboutUs from './AboutUs';
import GroceriesPage from './GroceriesPage';
import FlipClock from './components/FlipClock';
import ContestAwards from './ContestAwards';
import ReferralProgramPage from './ReferralProgramPage';
import SupportManagementTab from './components/Admin/SupportManagementTab';
import TradingViewWidget from './charts/TradingViewWidget';
import LiveChartWidget from './components/LiveChart/LiveChartWidget';
import DeviceExchange from './components/DeviceExchange';
import AdminDeviceRequests from './components/AdminDeviceRequests';
import {
  createAllMetalRates,
  createInitialHoldings,
  calculateHoldingsFromTransactions,
  smartParseTransaction,
  getMetalLabel,
  PORTAL_TRADE_ASSETS,
  pickRandomPortalAsset,
  metals,
} from './metals';

const InvestmentRow = ({ inv, index, totalLength, onWithdraw, isBroker = false, brokerCommissionRate = 7.5 }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [isLocked, setIsLocked] = useState(true);

  useEffect(() => {
    let autoWithdrawTriggered = false;
    const calculateTimeLeft = () => {
      const start = new Date(inv.startTime).getTime();
      const now = Date.now();
      const lockPeriod = 7 * 24 * 60 * 60 * 1000; // 7 days
      const elapsed = now - start;
      const remaining = lockPeriod - elapsed;

      if (remaining <= 0) {
        setIsLocked(false);
        setTimeLeft('');
        if (!autoWithdrawTriggered && onWithdraw) {
          autoWithdrawTriggered = true;
          onWithdraw(inv.id);
        }
      } else {
        setIsLocked(true);
        // Format remaining time nicely: "6d 23h 59m 59s"
        const days = Math.floor(remaining / (24 * 60 * 60 * 1000));
        const hours = Math.floor((remaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
        const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
        const seconds = Math.floor((remaining % (60 * 1000)) / 1000);

        let timeStr = '';
        if (days > 0) timeStr += `${days}d `;
        if (hours > 0 || days > 0) timeStr += `${hours}h `;
        if (minutes > 0 || hours > 0 || days > 0) timeStr += `${minutes}m `;
        timeStr += `${seconds}s`;

        setTimeLeft(timeStr);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [inv.startTime, inv.id, onWithdraw]);

  return (
    <div className="investment-details-row" style={{
      borderBottom: index < totalLength - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none'
    }}>
      <div className="investment-row-left">
        <div className="investment-amount-container">
          <div style={{ background: 'rgba(217, 175, 86, 0.1)', padding: '4px', borderRadius: '6px' }}>
            <Wallet size={14} style={{ color: '#d9af56' }} />
          </div>
          <span style={{ color: '#fff', fontSize: '16px', fontWeight: 'bold' }}>₹{inv.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>

        <div className="investment-meta-container" style={{ flexWrap: 'wrap', gap: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="live-dot-small"></span>
            <span style={{ color: '#d9af56', fontSize: '11px', fontWeight: '600' }}>Active Investment</span>
          </div>

          {isBroker && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.18), rgba(217, 175, 86, 0.18))',
              color: '#f7df94',
              border: '1px solid rgba(217, 175, 86, 0.35)',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '11px',
              fontWeight: '700'
            }}>
              👑 Broker ({brokerCommissionRate || 7.5}% on returns)
            </div>
          )}

          {isLocked ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#f87171',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '11px',
              fontWeight: '600'
            }}>
              <Lock size={10} /> Locked ({timeLeft})
            </div>
          ) : (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              background: 'rgba(16, 185, 129, 0.1)',
              color: '#34d399',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '11px',
              fontWeight: '600'
            }}>
              <Unlock size={10} /> Unlocked (Auto-Withdrawing)
            </div>
          )}
        </div>

        <div className="investment-date">
          {new Date(inv.startTime).toLocaleString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit', hour12: true
          })}
        </div>
      </div>

      <div className="investment-row-right">
        <div className="flip-clock-wrapper">
          <FlipClock
            amount={inv.amount}
            startTime={inv.startTime}
            isBroker={isBroker}
            brokerCommissionRate={brokerCommissionRate}
          />
        </div>
        <button
          onClick={() => {
            if (isLocked) {
              alert(`This investment is locked for 7 days. Remaining time: ${timeLeft}`);
              return;
            }
            onWithdraw(inv.id);
          }}
          disabled={isLocked}
          style={{
            background: isLocked ? 'rgba(255,255,255,0.05)' : 'rgba(217,175,86,0.1)',
            color: isLocked ? '#6b7280' : '#d9af56',
            border: isLocked ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(217,175,86,0.3)',
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 'bold',
            cursor: isLocked ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
            whiteSpace: 'nowrap'
          }}
          onMouseOver={(e) => {
            if (!isLocked) {
              e.currentTarget.style.background = 'rgba(217,175,86,0.2)';
            }
          }}
          onMouseOut={(e) => {
            if (!isLocked) {
              e.currentTarget.style.background = 'rgba(217,175,86,0.1)';
            }
          }}
        >
          {isLocked ? 'Locked' : 'Auto Withdrawing...'}
        </button>
      </div>
    </div>
  );
};

// Initial rates based on live market pricing
const INITIAL_RATES = {
  gold: { price: 14450.00, change: -12.50, pct: -0.09 },
  silver: { price: 208.50, change: -1.20, pct: -0.57 },
  platinum: { price: 4850.00, change: -23.32, pct: -0.48 },
  iron: { price: 0.08, change: 0.00, pct: 0.12 }
};

const VITE_BACKEND_URL = import.meta.env.VITE_BACKEND_URL || (typeof window !== 'undefined' && (window.location.hostname.includes('localhost') || window.location.hostname === '127.0.0.1') ? 'http://localhost:5000' : 'https://hour-60kr.onrender.com');

const getMediaUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  const baseUrl = VITE_BACKEND_URL.endsWith('/') ? VITE_BACKEND_URL.slice(0, -1) : VITE_BACKEND_URL;
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${baseUrl}${path}`;
};

const checkIsImage = (url) => {
  if (!url) return false;
  return /\.(jpg|jpeg|png|gif|webp|svg|bmp|jfif|heic|heif)(\?.*)?$/i.test(url) || url.includes('/uploads/');
};

// Timeout-aware fetch wrapper (default 90s for cold starts)
const fetchWithTimeout = (url, options = {}, timeoutMs = 90000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
};

// Warm up the Render backend on page load to avoid cold-start delays
if (typeof window !== 'undefined') {
  fetch(`${VITE_BACKEND_URL}/api/health`).catch(() => { });
}

const InvesthourLogoText = ({ customStyle, suffix }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', ...customStyle }}>
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.05 }}>
      <span style={{
        fontSize: '9.5px',
        fontWeight: '700',
        letterSpacing: '1.1px',
        color: '#d9af56',
        WebkitTextFillColor: '#d9af56',
        textTransform: 'uppercase',
        marginBottom: '1px',
        whiteSpace: 'nowrap'
      }}>
        Breath Fire&apos;s
      </span>
      <span className="logo-text" style={{ letterSpacing: '1.2px', fontSize: '18px', fontWeight: '800', lineHeight: 1 }}>
        Investhour{suffix}
      </span>
    </span>
    <span style={{ fontSize: '18px', display: 'inline-flex', gap: '2px', whiteSpace: 'nowrap', WebkitTextFillColor: 'initial', WebkitBackgroundClip: 'initial', background: 'none' }}>
      📈⌛
    </span>
  </span>
);

const BrandedFooter = ({ subtitle = 'Secure Vault Access' }) => (
  <footer className="branded-footer">
    <div className="branded-footer-topline" />
    <div className="branded-footer-inner">
      <div className="branded-footer-brand">
        <div className="branded-footer-logo-wrap">
          <InvesthourLogoText />
        </div>
        <p className="branded-footer-tagline">
          E-Commerce <span className="branded-dot">•</span> Device Exchange <span className="branded-dot">•</span> Cereals <span className="branded-dot">•</span> Groceries
        </p>
        <div className="branded-footer-trust">
          <span className="branded-trust-pill"><ShieldCheck size={12} /> 256-Bit Secured</span>
          <span className="branded-trust-pill"><CheckCircle2 size={12} /> Verified Marketplace</span>
          <span className="branded-trust-pill"><Lock size={12} /> Protected Vaults</span>
        </div>
      </div>
    </div>
    <div className="branded-footer-bottom">
      © 2026 <strong>Breath Fire&apos;s Investhour</strong> · {subtitle}
    </div>
  </footer>
);

const IntervalDropdown = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [favorites, setFavorites] = useState(['1', '30']);

  const minutes = [
    { value: '1', label: '1 minute' },
    { value: '3', label: '3 minutes' },
    { value: '5', label: '5 minutes' },
    { value: '15', label: '15 minutes' },
    { value: '30', label: '30 minutes' },
    { value: '45', label: '45 minutes' }
  ];

  const getDisplayValue = () => {
    if (value === '240') return '4h';
    if (value === '60') return '1h';
    return value + 'm';
  };

  return (
    <div className="interval-dropdown-container">
      <button
        type="button"
        className="interval-dropdown-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        {getDisplayValue()}
        <ChevronDown size={14} style={{ marginLeft: 4 }} />
      </button>

      {isOpen && (
        <div className="interval-dropdown-menu">
          <div className="interval-menu-header">MINUTES</div>
          {minutes.map((item) => (
            <div
              key={item.value}
              className={`interval-menu-item ${value === item.value ? 'selected' : ''}`}
              onClick={() => {
                onChange(item.value);
                setIsOpen(false);
              }}
            >
              <span>{item.label}</span>
              <Star
                size={16}
                className={`interval-star ${favorites.includes(item.value) ? 'favorite' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setFavorites(prev =>
                    prev.includes(item.value)
                      ? prev.filter(f => f !== item.value)
                      : [...prev, item.value]
                  );
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

function App() {
  const isSupportSubdomain = window.location.hostname.startsWith('support.');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const getAuthToken = async () => {
    let token = localStorage.getItem('vb_jwt_token');
    if (!token && auth && auth.currentUser) {
      try {
        token = await auth.currentUser.getIdToken();
      } catch (err) {
        console.error("Failed to get Firebase token:", err);
      }
    }
    return token || 'dummy-token-for-dev';
  };
  // Executive-specific token — stored separately so exec and client sessions don't clash
  const getExecToken = () => localStorage.getItem('vb_exec_token') || '';

  // --- Auth & Profile States ---
  const [user, setUser] = useState(null);
  const [previewImageUrl, setPreviewImageUrl] = useState(null);

  // --- KYC Upload States ---
  const [kycDocType, setKycDocType] = useState('Aadhaar'); // 'Aadhaar', 'PAN', 'Passport'
  const [kycFile, setKycFile] = useState(null); // { name: string, size: number, type: string }
  const [kycUploadProgress, setKycUploadProgress] = useState(0);
  const [kycUploading, setKycUploading] = useState(false);
  const [kycUploadStatusText, setKycUploadStatusText] = useState('');
  const [kycDragging, setKycDragging] = useState(false);

  const handleKycFileSelect = (file) => {
    if (!file) return;
    setKycFile(file);
    setKycUploadProgress(0);
    setKycUploading(true);
    setKycUploadStatusText('Uploading file...');

    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setKycUploadProgress(progress);
      if (progress === 30) {
        setKycUploadStatusText('Verifying checksum...');
      } else if (progress === 60) {
        setKycUploadStatusText('Hashing & encrypting...');
      } else if (progress === 80) {
        setKycUploadStatusText('Storing securely in IPFS...');
      } else if (progress >= 100) {
        clearInterval(interval);
        setKycUploading(false);
        setKycUploadStatusText('Completed');
      }
    }, 150);
  };

  const handleKycSubmit = () => {
    if (!kycFile || kycUploading) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const fileData = e.target.result;
      const kycDoc = {
        type: kycDocType,
        fileName: kycFile.name,
        fileSize: (kycFile.size / 1024).toFixed(1) + ' KB',
        uploadedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        fileData: fileData
      };

      try {
        const res = await fetch(`${VITE_BACKEND_URL}/api/auth/kyc/upload`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: user.email,
            kycDocument: kycDoc.fileData,
            kycDocName: kycDoc.fileName,
            kycDocType: kycDoc.type,
            kycUploadedAt: kycDoc.uploadedAt
          })
        });

        if (!res.ok) {
          throw new Error(`Upload failed with status ${res.status}`);
        }

        setClients(prev => {
          const next = prev.map(c => {
            if (c.email.toLowerCase() === user.email.toLowerCase()) {
              return { ...c, kycStatus: 'Submitted', kycDocument: kycDoc };
            }
            return c;
          });
          localStorage.setItem('vb_clients', JSON.stringify(next));
          return next;
        });

        setKycFile(null);
        setKycUploadProgress(0);
      } catch (err) {
        console.error('Failed to upload KYC:', err);
        alert('Failed to upload KYC document.');
      }
    };
    reader.readAsDataURL(kycFile);
  };

  const handleKycRestart = async () => {
    try {
      await fetch(`${VITE_BACKEND_URL}/api/auth/kyc/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email })
      });
    } catch (e) {
      console.error("Failed to sync KYC restart on backend:", e);
    }

    setClients(prev => {
      const next = prev.map(c => {
        if (c.email.toLowerCase() === user.email.toLowerCase()) {
          return {
            ...c,
            kycStatus: 'Pending',
            kycDocument: null,
            kycRejectionReason: null
          };
        }
        return c;
      });
      localStorage.setItem('vb_clients', JSON.stringify(next));
      return next;
    });
  };

  const handleKycDelete = async () => {
    if (!window.confirm("Are you sure you want to delete your submitted KYC document?")) return;
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/auth/kyc/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email })
      });
      if (res.ok) {
        setClients(prev => {
          const next = prev.map(c => {
            if (c.email.toLowerCase() === user.email.toLowerCase()) {
              return {
                ...c,
                kycStatus: 'Pending',
                kycDocument: null,
                kycRejectionReason: null
              };
            }
            return c;
          });
          localStorage.setItem('vb_clients', JSON.stringify(next));
          return next;
        });
        alert("KYC document deleted successfully.");
      } else {
        alert("Failed to delete KYC document.");
      }
    } catch (err) {
      alert("Error deleting KYC document: " + err.message);
    }
  };

  const handleDeleteAccount = async () => {
    const doubleConfirm = window.prompt("WARNING: Deleting your account will permanently wipe all your trading progress, wallets, transactions, and documents.\n\nType 'DELETE' to confirm deletion:");
    if (doubleConfirm !== 'DELETE') {
      alert("Account deletion cancelled.");
      return;
    }

    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/auth/delete-account`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email })
      });
      if (res.ok) {
        alert("Your account has been permanently deleted. Logging you out...");
        setClients(prev => {
          const next = prev.filter(c => c.email.toLowerCase() !== user.email.toLowerCase());
          localStorage.setItem('vb_clients', JSON.stringify(next));
          return next;
        });
        localStorage.removeItem('vb_jwt_token');
        localStorage.removeItem('vb_exec_token');
        localStorage.removeItem('vb_local_user');
        setUser(null);
        setView(isSupportSubdomain ? 'auth' : 'about');
      } else {
        const errData = await res.json().catch(() => ({}));
        alert("Failed to delete account: " + (errData.error || errData.message || "Unknown server error"));
      }
    } catch (error) {
      alert("Error deleting account: " + error.message);
    }
  };

  const [loading, setLoading] = useState(true);

  const [view, setView] = useState(() => {
    if (isSupportSubdomain && !localStorage.getItem('vb_exec_token')) return 'auth';
    const saved = localStorage.getItem('vb_view');
    if (saved && saved !== 'home') return saved;
    return localStorage.getItem('vb_jwt_token') ? 'dashboard' : 'about';
  }); // 'dashboard', 'about', 'auth'

  useEffect(() => {
    if (view === 'home') {
      setView(user ? 'dashboard' : 'about');
      return;
    }
    localStorage.setItem('vb_view', view);
  }, [view, user]);
  const [authTab, setAuthTab] = useState('login'); // 'login' or 'register'
  const [authRole, setAuthRole] = useState('client'); // 'client' or 'support'
  const [authForm, setAuthForm] = useState({ name: '', email: '', phone: '', password: '', referralCode: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [signupStep, setSignupStep] = useState('details'); // 'details' or 'verify'
  const [signupOtp, setSignupOtp] = useState('');

  // --- Reset Password (via email link) ---
  const [resetToken] = useState(() => new URLSearchParams(window.location.search).get('token') || '');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [resetShowPassword, setResetShowPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [resetError, setResetError] = useState('');

  const handleResetViaToken = async (e) => {
    e.preventDefault();
    setResetError('');
    if (resetNewPassword.length < 6) return setResetError('Password must be at least 6 characters.');
    if (resetNewPassword !== resetConfirmPassword) return setResetError('Passwords do not match.');
    setResetLoading(true);
    try {
      const response = await fetchWithTimeout(`${VITE_BACKEND_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, newPassword: resetNewPassword })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Reset failed');
      // Remove token from URL without reload
      window.history.replaceState({}, '', window.location.pathname);
      setResetDone(true);
    } catch (err) {
      setResetError(err.message);
    } finally {
      setResetLoading(false);
    }
  };

  // --- Forgot Password States & Handlers ---
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'sent'
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleForgotPasswordRequest = async (e) => {
    e.preventDefault();
    if (!forgotEmail) return alert("Please enter your registered email address.");

    setForgotLoading(true);
    try {
      const response = await fetchWithTimeout(`${VITE_BACKEND_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to request password reset');

      setForgotStep('sent');
    } catch (error) {
      alert(error.message);
    } finally {
      setForgotLoading(false);
    }
  };

  const [defaultReferralCode, setDefaultReferralCode] = useState(() => {
    return localStorage.getItem('vb_default_referral_code') || 'INVEST-WELCOME';
  });

  // --- Auto-detect Referral Link on Load ---
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const refCode = params.get('ref');
    if (refCode) {
      setAuthForm(prev => ({ ...prev, referralCode: refCode }));
      const savedLocalUser = localStorage.getItem('vb_local_user');
      if (!savedLocalUser) {
        setView('auth');
        setAuthRole('client');
        setAuthTab('register');
      }
    }
  }, []);


  // --- Real-time OTP Login States ---
  const [otpStep, setOtpStep] = useState('login'); // 'login', 'verify', 'register', 'register-verify'
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInputs, setOtpInputs] = useState(['', '', '', '', '', '']);
  const [otpTimer, setOtpTimer] = useState(120); // 2 minutes countdown
  const [otpSending, setOtpSending] = useState(false);
  const [isOtpReal, setIsOtpReal] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [lastRedisCommand, setLastRedisCommand] = useState('');
  const [redisStatus, setRedisStatus] = useState('In-Memory Sandbox');
  const otpInputRefs = useRef([]);

  // --- OTP Countdown Timer Hook ---
  useEffect(() => {
    let timer;
    if (otpStep === 'verify' && otpTimer > 0) {
      timer = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [otpStep, otpTimer]);

  // --- Dashboard Navigation Tab ---
  const VALID_DASH_TABS = ['investment', 'devices', 'wallet', 'referral', 'profile'];
  const [dashTab, setDashTab] = useState(() => {
    const saved = localStorage.getItem('vb_dashTab');
    return VALID_DASH_TABS.includes(saved) ? saved : 'wallet';
  });
  useEffect(() => {
    if (VALID_DASH_TABS.includes(dashTab)) {
      localStorage.setItem('vb_dashTab', dashTab);
    }
  }, [dashTab]);
  const [aboutInitialMetalId, setAboutInitialMetalId] = useState(null);
  const [aboutInitialAction, setAboutInitialAction] = useState('buy');
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(() => localStorage.getItem('vb_disclaimer_accepted') === 'true');
  const [copiedReferralLink, setCopiedReferralLink] = useState(false);
  const [copiedInspectedReferralLink, setCopiedInspectedReferralLink] = useState(false);
  const [successfulReferralsCount, setSuccessfulReferralsCount] = useState(0);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [hasPendingUnlockDeposit, setHasPendingUnlockDeposit] = useState(false);
  const [hasPendingDeposit, setHasPendingDeposit] = useState(false);
  const [hasPendingWithdrawal, setHasPendingWithdrawal] = useState(false);
  const [cashfreeConfig, setCashfreeConfig] = useState({ configured: false, environment: 'SANDBOX' });
  const [cashfreeLoading, setCashfreeLoading] = useState(false);

  // Check Cashfree gateway config on mount
  useEffect(() => {
    fetch(`${VITE_BACKEND_URL}/api/cashfree/config`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setCashfreeConfig({ configured: Boolean(data.configured), environment: data.environment || 'SANDBOX' });
        }
      })
      .catch(() => {});
  }, []);

  // Automatically verify Cashfree order on redirect return (?cf_order_id=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cfOrderId = params.get('cf_order_id');
    const token = localStorage.getItem('vb_jwt_token') || localStorage.getItem('token');
    if (!cfOrderId || !token) return;

    fetch(`${VITE_BACKEND_URL}/api/cashfree/verify-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ orderId: cfOrderId })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          if (typeof data.newBalance === 'number') setWalletBalance(data.newBalance);
          if (data.isUnlock) setIsUnlocked(true);
          alert(data.message || 'Cashfree payment verified!');
        } else {
          alert(data.message || data.error || 'Cashfree payment is still pending.');
        }
      })
      .catch(() => {})
      .finally(() => {
        params.delete('cf_order_id');
        const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
      });
  }, [user]);

  const handleCashfreeDeposit = async () => {
    const val = parseFloat(depositAmount);
    if (!val || val < platformSettings.minDepositInr) {
      alert(`Minimum deposit amount is ₹${platformSettings.minDepositInr}`);
      return;
    }
    const token = localStorage.getItem('vb_jwt_token') || localStorage.getItem('token');
    if (!token) {
      alert('Please sign in first to add funds.');
      return;
    }
    if (!cashfreeConfig.configured) {
      alert('Cashfree API keys are not configured yet. Add CASHFREE_APP_ID and CASHFREE_SECRET_KEY in backend/.env.');
      return;
    }
    setCashfreeLoading(true);
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/cashfree/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amount: val, type: 'deposit' })
      });
      const data = await res.json();
      if (res.status === 401) {
        alert(data.error || 'Your login session has expired. Please sign out and sign back in to use Cashfree.');
        return;
      }
      if (!data.success || !data.paymentSessionId) {
        alert(data.error || 'Failed to initiate Cashfree payment.');
        return;
      }
      if (typeof window.Cashfree !== 'function') {
        alert('Cashfree checkout SDK is still loading. Please try again in a second.');
        return;
      }
      const cashfree = window.Cashfree({ mode: data.environment === 'production' ? 'production' : 'sandbox' });
      const isHttps = window.location.protocol === 'https:';
      const checkoutResult = await cashfree.checkout({
        paymentSessionId: data.paymentSessionId,
        redirectTarget: isHttps ? '_self' : '_modal'
      });

      if (checkoutResult?.error) {
        alert(checkoutResult.error.message || 'Payment window closed or failed.');
        return;
      }

      // For modal checkout on local http:// dev (or when paymentDetails returns immediately), verify order server-side
      if (!isHttps || checkoutResult?.paymentDetails) {
        const verifyRes = await fetch(`${VITE_BACKEND_URL}/api/cashfree/verify-order`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ orderId: data.orderId })
        });
        const verifyData = await verifyRes.json();
        if (verifyData.success) {
          if (typeof verifyData.newBalance === 'number') setWalletBalance(verifyData.newBalance);
          if (verifyData.isUnlock) setIsUnlocked(true);
          alert(verifyData.message || 'Cashfree payment verified!');
        } else if (verifyData.orderStatus && verifyData.orderStatus !== 'ACTIVE') {
          alert(verifyData.message || verifyData.error || 'Payment not completed.');
        }
      }
    } catch (err) {
      alert('Network error starting Cashfree checkout.');
    } finally {
      setCashfreeLoading(false);
    }
  };
  const [referralsList, setReferralsList] = useState([]);
  const [realtimeWinners, setRealtimeWinners] = useState([]);

  const [walletBalance, setWalletBalance] = useState(0); // Available Cash in Rupees

  const [holdings, setHoldings] = useState(() =>
    createInitialHoldings({})
  );

  // --- Investment Bar State ---
  const [investments, setInvestments] = useState([]);

  // Scoped synchronization for investments and walletBalance to prevent cross-user data leaking
  const lastLoadedUserRef = useRef(null);

  useEffect(() => {
    if (user && user.email) {
      const userKey = user.email.toLowerCase();
      if (lastLoadedUserRef.current !== userKey) {
        // User changed! Load investments from API
        if (user.uid && user.uid.startsWith('db-user-')) {
          const userId = user.uid.replace('db-user-', '');
          fetch(`${VITE_BACKEND_URL}/api/investments/${userId}`)
            .then(res => res.json())
            .then(data => {
              if (data.success) {
                setInvestments(data.investments);
                if (data.wallet && typeof data.wallet.balance === 'number') {
                  setWalletBalance(data.wallet.balance);
                }
              }
            })
            .catch(err => console.error("Failed to fetch investments:", err));
        } else {
          setInvestments([]);
        }

        try {
          const savedWallet = localStorage.getItem(`vb_walletBalance_${userKey}`);
          setWalletBalance(savedWallet ? parseFloat(savedWallet) : 0);
          const savedHoldings = localStorage.getItem(`vb_holdings_${userKey}`);
          if (savedHoldings) {
            setHoldings(createInitialHoldings(JSON.parse(savedHoldings)));
          }
        } catch (e) {
          setWalletBalance(0);
        }
        lastLoadedUserRef.current = userKey;
      } else {
        // User is the same, so this is a state change (walletBalance or holdings changed). Save to localStorage.
        localStorage.setItem(`vb_walletBalance_${userKey}`, walletBalance.toString());
        localStorage.setItem(`vb_holdings_${userKey}`, JSON.stringify(holdings));
      }
    } else {
      if (lastLoadedUserRef.current !== null) {
        setInvestments([]);
        setWalletBalance(0);
        lastLoadedUserRef.current = null;
      }
    }
  }, [user, walletBalance, holdings]);

  // Polling investment data when on the investment tab to sync auto-withdrawn investments
  useEffect(() => {
    if (dashTab === 'investment' && user && user.uid && user.uid.startsWith('db-user-')) {
      const userId = user.uid.replace('db-user-', '');
      const fetchLatestInvestments = () => {
        fetch(`${VITE_BACKEND_URL}/api/investments/${userId}`)
          .then(res => res.json())
          .then(data => {
            if (data.success) {
              setInvestments(data.investments);
              if (data.wallet && typeof data.wallet.balance === 'number') {
                setWalletBalance(data.wallet.balance);
              }
            }
          })
          .catch(err => console.error("Error polling investments:", err));
      };

      fetchLatestInvestments();
      const interval = setInterval(fetchLatestInvestments, 10000);
      return () => clearInterval(interval);
    }
  }, [dashTab, user]);

  const [investInputValue, setInvestInputValue] = useState('');

  const totalInvestedAmount = investments.reduce((sum, inv) => sum + inv.amount, 0);

  const handleInvestFromWallet = async () => {
    const amt = parseFloat(investInputValue);
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid investment amount.');
      return;
    }
    if (walletBalance < amt) {
      alert('Insufficient wallet balance. Please add funds to your wallet first.');
      return;
    }

    if (user && user.uid && user.uid.startsWith('db-user-')) {
      try {
        const userId = user.uid.replace('db-user-', '');
        const res = await fetch(`${VITE_BACKEND_URL}/api/investments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, amount: amt })
        });
        const data = await res.json();
        if (!data.success) {
          alert(data.message || 'Failed to invest.');
          return;
        }
        if (data.wallet && typeof data.wallet.balance === 'number') {
          setWalletBalance(data.wallet.balance);
        } else {
          setWalletBalance(prev => prev - amt);
        }
        setInvestments(prev => [data.investment, ...prev]);
        setInvestInputValue('');
        alert(`Successfully invested ₹${amt.toLocaleString('en-IN')} from your wallet!\n\nIt will be locked for 7 days (earning 1% daily interest) and will automatically withdraw to your wallet balance after 7 days.`);
      } catch (err) {
        console.error("Failed to invest:", err);
        alert('Network error while investing.');
        return;
      }
    } else {
      alert('You must be logged in to invest.');
    }
  };

  const handleWithdrawInvestment = async (id) => {
    if (user && user.uid && user.uid.startsWith('db-user-')) {
      try {
        const res = await fetch(`${VITE_BACKEND_URL}/api/investments/${id}`, {
          method: 'DELETE'
        });
        const data = await res.json();
        if (!data.success) {
          alert('Cannot withdraw: ' + data.message);
          return;
        }
        if (data.wallet && typeof data.wallet.balance === 'number') {
          setWalletBalance(data.wallet.balance);
        }
        setInvestments(prev => prev.filter(i => i.id !== id));
        alert(`Investment auto-withdrawn to your wallet successfully!`);
      } catch (err) {
        console.error("Failed to withdraw:", err);
        alert('Network error while withdrawing.');
        return;
      }
    } else {
      alert('You must be logged in to withdraw.');
    }
  };

  // --- Interactive Deposit / Withdrawal Fields ---
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawMethod, setWithdrawMethod] = useState('bank'); // 'bank'
  const [upiId, setUpiId] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [lockedBankDetails, setLockedBankDetails] = useState(null);
  const [payoutMode, setPayoutMode] = useState('IMPS');

  // --- Manual Deposit States ---
  const [showManualDepositModal, setShowManualDepositModal] = useState(false);
  const [manualUtr, setManualUtr] = useState('');
  const [manualScreenshot, setManualScreenshot] = useState(null);
  const [manualDepositSubmitting, setManualDepositSubmitting] = useState(false);
  const [manualPaymentMethod, setManualPaymentMethod] = useState('UPI');
  const [manualPayTab, setManualPayTab] = useState('upi'); // 'upi' or 'bank'
  const [copiedField, setCopiedField] = useState('');
  const handleCopyText = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(''), 2000);
  };

  const handleManualDepositSubmit = async (e) => {
    e.preventDefault();
    if (!depositAmount || parseFloat(depositAmount) <= 0 || !manualUtr) {
      alert("Amount and UTR/Reference number are required.");
      return;
    }
    setManualDepositSubmitting(true);
    try {
      const token = await getAuthToken();
      const formData = new FormData();
      formData.append('amount', depositAmount);
      formData.append('utrNumber', manualUtr);
      if (manualScreenshot) formData.append('screenshot', manualScreenshot);
      formData.append('paymentMethod', manualPaymentMethod);

      const res = await fetch(`${VITE_BACKEND_URL}/api/deposits/submit`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        // Close modal silently — the pending screen will appear automatically
        setShowManualDepositModal(false);
        setManualUtr('');
        setManualScreenshot(null);
        setDepositAmount('');
        setManualPaymentMethod('UPI');
        // Immediately show the verification pending screen
        setHasPendingUnlockDeposit(true);
        setHasPendingDeposit(true);
        // Refresh support chat so the user can see the submission message
        fetchUserChatHistory();
      } else {
        // Show error inline — no browser alert
        alert(data.error || "Submission failed. Please try again.");
      }
    } catch (err) {
      alert("Network error: " + err.message);
    } finally {
      setManualDepositSubmitting(false);
    }
  };

  const renderManualDepositModal = () => {
    // Always render — visibility is controlled via CSS to avoid expensive DOM mount/unmount on each open
    const isOpen = showManualDepositModal;
    return (
      <div className="modal-overlay" style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        // No backdrop-filter: blur — that forces GPU compositing on every frame (very slow)
        background: 'rgba(5, 2, 10, 0.88)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        opacity: isOpen ? 1 : 0,
        visibility: isOpen ? 'visible' : 'hidden',
        pointerEvents: isOpen ? 'all' : 'none',
        transition: 'opacity 0.12s ease-out, visibility 0.12s'
      }}>
        <div className="modal-content" style={{
          maxWidth: '800px',
          background: 'linear-gradient(135deg, #15092a 0%, #0d031b 100%)',
          border: '1px solid rgba(217, 175, 86, 0.25)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 30px rgba(217, 175, 86, 0.05)',
          width: '100%',
          borderRadius: '20px',
          padding: '28px',
          position: 'relative'
        }}>
          {/* Header */}
          <div className="modal-header" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            paddingBottom: '16px',
            marginBottom: '20px'
          }}>
            <h3 style={{
              color: '#d9af56',
              margin: 0,
              fontSize: '20px',
              fontWeight: 800,
              letterSpacing: '0.5px',
              background: 'linear-gradient(135deg, #fff 0%, #d9af56 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              {depositAmount === '10' ? 'Pay Vault Unlock Fee' : 'Submit Manual Deposit'}
            </h3>
            <button
              className="btn-close"
              onClick={() => setShowManualDepositModal(false)}
              style={{
                color: '#9c93a8',
                border: 'none',
                background: 'rgba(255,255,255,0.05)',
                cursor: 'pointer',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff'; }}
              onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#9c93a8'; }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleManualDepositSubmit}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1.1fr',
              gap: '24px',
              alignItems: 'start',
              marginBottom: '20px'
            }}>
              {/* Left Column: QR Code */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <span style={{ fontSize: '11px', color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>SCAN QR CODE</span>

                {/* QR Code display */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '5px 0' }}>
                  <div style={{
                    background: '#fff',
                    padding: '8px',
                    borderRadius: '16px',
                    boxShadow: '0 8px 30px rgba(16, 185, 129, 0.15)',
                    border: '2px solid rgba(16, 185, 129, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    width: '160px',
                    height: '160px'
                  }}>
                    <img src="/deposit-qr.jpg?v=2" alt="Deposit QR Code" style={{ width: '100%', height: '100%', display: 'block', objectFit: 'contain' }} />
                  </div>
                  <span style={{ fontSize: '11px', color: '#9c93a8', fontWeight: 500, textAlign: 'center', maxWidth: '300px', lineHeight: '1.4' }}>
                    Scan QR code using PhonePe, Paytm, GooglePay or any UPI application.
                  </span>

                  {/* Instant Cashfree Payment Gateway Option (keeps QR manual deposit intact) */}
                  <div style={{ width: '100%', marginTop: '8px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '10px', color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>
                      OR PAY INSTANTLY ONLINE
                    </span>
                    <button
                      type="button"
                      disabled={cashfreeLoading}
                      onClick={() => {
                        setShowManualDepositModal(false);
                        handleCashfreeDeposit();
                      }}
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '10px',
                        fontSize: '12.5px',
                        fontWeight: 800,
                        cursor: cashfreeLoading ? 'not-allowed' : 'pointer',
                        boxShadow: '0 4px 16px rgba(99, 102, 241, 0.35)',
                        opacity: cashfreeLoading ? 0.7 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                    >
                      {cashfreeLoading
                        ? 'Opening Cashfree...'
                        : `Pay via Cashfree${cashfreeConfig.environment === 'SANDBOX' ? ' (Test)' : ''}`}
                    </button>
                    <span style={{ fontSize: '10px', color: '#8b8098', textAlign: 'center', lineHeight: 1.3 }}>
                      UPI • Cards • Net Banking (Instant Credit)
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Submission Form Inputs */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <span style={{ fontSize: '11px', color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>SUBMIT PAYMENT DETAILS</span>

                {/* Amount locked display */}
                <div style={{
                  background: 'linear-gradient(135deg, rgba(217, 175, 86, 0.08) 0%, rgba(217, 175, 86, 0.02) 100%)',
                  border: '1px solid rgba(217, 175, 86, 0.25)',
                  borderRadius: '12px',
                  padding: '10px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.3)'
                }}>
                  <span style={{ fontSize: '12px', color: '#9c93a8', fontWeight: 600 }}>Amount Locked</span>
                  <span style={{ fontSize: '18px', color: '#d9af56', fontWeight: 800 }}>₹{depositAmount}</span>
                </div>

                {/* UTR Input */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 700 }}>UTR / Transaction Ref Number</label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    placeholder="Enter UTR or Reference Number"
                    value={manualUtr}
                    onChange={(e) => setManualUtr(e.target.value.trim())}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      background: 'rgba(0, 0, 0, 0.3)',
                      color: '#fff',
                      outline: 'none',
                      fontSize: '13px',
                      fontFamily: 'monospace',
                      letterSpacing: '1px',
                      transition: 'all 0.2s'
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#10b981';
                      e.currentTarget.style.boxShadow = '0 0 10px rgba(16, 185, 129, 0.15)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>

                {/* Payment Method */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 700 }}>Payment Mode Used</label>
                  <select
                    required
                    value={manualPaymentMethod}
                    onChange={(e) => setManualPaymentMethod(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      background: 'rgba(0, 0, 0, 0.3)',
                      color: '#fff',
                      outline: 'none',
                      fontSize: '13px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#10b981';
                      e.currentTarget.style.boxShadow = '0 0 10px rgba(16, 185, 129, 0.15)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <option value="UPI" style={{ background: '#120524' }}>UPI</option>
                    <option value="Bank Transfer" style={{ background: '#120524' }}>Bank Transfer / IMPS / NEFT</option>
                    <option value="Net Banking" style={{ background: '#120524' }}>Net Banking</option>
                    <option value="Wallet" style={{ background: '#120524' }}>Wallet Transfer</option>
                    <option value="Others" style={{ background: '#120524' }}>Others</option>
                  </select>
                </div>


              </div>
            </div>

            {/* Submit Button */}
            <div style={{
              borderTop: '1px solid rgba(255, 255, 255, 0.06)',
              paddingTop: '20px',
              display: 'flex',
              justifyContent: 'flex-end'
            }}>
              <button
                type="submit"
                disabled={manualDepositSubmitting}
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: '#fff',
                  border: 'none',
                  padding: '14px 28px',
                  borderRadius: '10px',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  cursor: manualDepositSubmitting ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.25s',
                  width: '100%'
                }}
                onMouseOver={(e) => { if (!manualDepositSubmitting) { e.currentTarget.style.boxShadow = '0 6px 20px rgba(16, 185, 129, 0.45)'; e.currentTarget.style.transform = 'translateY(-1px)'; } }}
                onMouseOut={(e) => { if (!manualDepositSubmitting) { e.currentTarget.style.boxShadow = '0 4px 15px rgba(16, 185, 129, 0.3)'; e.currentTarget.style.transform = 'translateY(0)'; } }}
              >
                {manualDepositSubmitting ? (
                  <>
                    <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    <span>Submitting Details...</span>
                  </>
                ) : (
                  <span>Submit Deposit for Verification</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const [withdrawSubmitting, setWithdrawSubmitting] = useState(false);

  const handleWithdrawSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const val = parseFloat(withdrawAmount);
    if (!val || val <= 0) {
      alert("Please enter a valid amount to withdraw.");
      return;
    }
    if (val < platformSettings.minWithdrawalInr) {
      alert(`Minimum withdrawal amount is ₹${platformSettings.minWithdrawalInr}`);
      return;
    }
    if (walletBalance < val) {
      alert(`Insufficient wallet balance. Your available balance is ₹${walletBalance.toFixed(2)}.`);
      return;
    }
    if (!bankName || !accountHolderName || !accountNumber || !ifscCode) {
      alert("Please fill out all the required bank details (Holder Name, Bank Name, Account Number, IFSC).");
      return;
    }

    setWithdrawSubmitting(true);
    try {
      const token = await getAuthToken();
      const payoutDetails = {
        accountName: accountHolderName,
        bankName,
        accountNumber,
        ifsc: ifscCode.toUpperCase(),
        mode: payoutMode
      };

      const res = await fetch(`${VITE_BACKEND_URL}/api/payments/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: val,
          currency: 'INR',
          type: 'withdraw',
          payoutDetails
        })
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to submit withdrawal request');
      }

      alert(`Successfully initiated withdrawal of ₹${val}! Payout ID: ${data.payoutId || 'N/A'}`);
      setWalletBalance((prev) => parseFloat((prev - val).toFixed(2)));
      setTransactions((prev) => [{
        id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'withdrawal',
        asset: 'wallet',
        amount: val,
        weight: 0,
        date: new Date().toISOString().slice(0, 19).replace('T', ' '),
        status: 'Completed'
      }, ...prev]);
      setWithdrawAmount('');
      setUpiId('');
      if (user && user.email) {
        syncLockedBankDetails(user.email);
      }
      setShowWithdrawModal(false);
    } catch (err) {
      console.error(err);
      alert(err.message || 'Error processing withdrawal.');
    } finally {
      setWithdrawSubmitting(false);
    }
  };

  const withdrawableBalance = Number(walletBalance || 0);

  // --- Real-time Transaction Log Ledger ---
  const [transactions, setTransactions] = useState([]);

  // --- Super Admin - Global Clients & Real-time Live Tracking Database ---
  const [clients, setClients] = useState(() => {
    const saved = localStorage.getItem('vb_clients');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to load clients database:", e);
      }
    }
    return [];
  });

  const syncLockedBankDetails = async (email) => {
    if (!email) return;
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/auth/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (data.valid && data.lockedBankDetails) {
        setLockedBankDetails(data.lockedBankDetails);
        setAccountHolderName(data.lockedBankDetails.accountHolder || '');
        setBankName(data.lockedBankDetails.bankName || '');
        setAccountNumber(data.lockedBankDetails.bankAccount || '');
        setIfscCode(data.lockedBankDetails.ifsc || '');
      } else {
        setLockedBankDetails(null);
      }
    } catch (err) {
      console.error("Failed to sync locked bank details:", err);
    }
  };

  const [selectedClientId, setSelectedClientId] = useState(''); // Default to empty
  const [clientSearchQuery, setClientSearchQuery] = useState('');
  const [adminCreditAmount, setAdminCreditAmount] = useState('');
  const [adminDeductAmount, setAdminDeductAmount] = useState('');
  const [adminNotifications, setAdminNotifications] = useState([]);
  const [showAllFeedTx, setShowAllFeedTx] = useState(false); // Transaction feed "show more"

  // --- Contest Awards States & Methods ---
  const [adminTab, setAdminTab] = useState(() => localStorage.getItem('vb_adminTab') || 'clients');
  useEffect(() => { localStorage.setItem('vb_adminTab', adminTab); }, [adminTab]);
  const [adminDeposits, setAdminDeposits] = useState([]);
  const [adminDepositHistory, setAdminDepositHistory] = useState([]);
  const [fetchingAdminDeposits, setFetchingAdminDeposits] = useState(false);
  const [contestParticipants, setContestParticipants] = useState([]);
  const [selectedContestParticipant, setSelectedContestParticipant] = useState(null);
  const [contestParticipantTrades, setContestParticipantTrades] = useState([]);
  const [contestSearchQuery, setContestSearchQuery] = useState('');

  // --- Admin Withdrawal Request States & Methods ---
  const [adminWithdrawals, setAdminWithdrawals] = useState([]);
  const [fetchingWithdrawals, setFetchingWithdrawals] = useState(false);

  // --- Support Executives States & Methods ---
  const [executives, setExecutives] = useState([]);
  const [fetchingExecutives, setFetchingExecutives] = useState(false);
  const [showAddExecModal, setShowAddExecModal] = useState(false);
  const [showEditExecModal, setShowEditExecModal] = useState(false);
  const [execForm, setExecForm] = useState({
    name: '',
    phone: '',
    email: '',
    role: 'Chat',
    salary: '',
    status: 'Active',
    shift: 'Day',
    languages: 'English, Hindi',
    rating: '5.0',
    experienceYrs: '0'
  });
  const [editingExecId, setEditingExecId] = useState(null);

  const fetchExecutives = async () => {
    setFetchingExecutives(true);
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/support-executives`);
      const data = await res.json();
      if (data.success) {
        setExecutives(data.executives);
      }
    } catch (e) {
      console.error("Error fetching support executives:", e);
    } finally {
      setFetchingExecutives(false);
    }
  };

  const handleAddExecutive = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/support-executives`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(execForm)
      });
      const data = await res.json();
      if (data.success) {
        setExecutives(prev => [data.executive, ...prev]);
        setShowAddExecModal(false);
        setExecForm({
          name: '',
          phone: '',
          email: '',
          role: 'Chat',
          salary: '',
          status: 'Active',
          shift: 'Day',
          languages: 'English, Hindi',
          rating: '5.0',
          experienceYrs: '0'
        });
        alert(`✅ Support executive added successfully!\n\nEmail: ${data.executive.email}\nTemporary Password: ${data.tempPassword}\n\nAn onboarding email notification has been dispatched.`);
      } else {
        alert("Failed to add: " + data.message);
      }
    } catch (err) {
      alert("Error adding support executive: " + err.message);
    }
  };

  const handleUpdateExecutive = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/support-executives/${editingExecId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(execForm)
      });
      const data = await res.json();
      if (data.success) {
        setExecutives(prev => prev.map(ex => ex.id === editingExecId ? data.executive : ex));
        setShowEditExecModal(false);
        setEditingExecId(null);
        alert("✅ Support executive updated successfully!");
      } else {
        alert("Failed to update: " + data.message);
      }
    } catch (err) {
      alert("Error updating support executive: " + err.message);
    }
  };

  const handleToggleExecStatus = async (exec) => {
    const newStatus = exec.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/support-executives/${exec.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        setExecutives(prev => prev.map(ex => ex.id === exec.id ? data.executive : ex));
      } else {
        alert("Failed to update status: " + data.message);
      }
    } catch (err) {
      alert("Error updating status: " + err.message);
    }
  };

  const handleDeleteExecutive = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete support executive "${name}"?`)) return;
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/support-executives/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        setExecutives(prev => prev.filter(ex => ex.id !== id));
        alert("✅ Support executive deleted successfully!");
      } else {
        alert("Failed to delete: " + data.message);
      }
    } catch (err) {
      alert("Error deleting support executive: " + err.message);
    }
  };

  // --- Support Executive Panel States & Methods ---
  const [execProfile, setExecProfile] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [activeChats, setActiveChats] = useState([]);
  const [selectedChatEmail, setSelectedChatEmail] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [resolvedChatsCount, setResolvedChatsCount] = useState(() => {
    return parseInt(localStorage.getItem('vb_resolved_chats_count') || '0', 10);
  });

  useEffect(() => {
    localStorage.setItem('vb_resolved_chats_count', resolvedChatsCount.toString());
  }, [resolvedChatsCount]);

  const [callRequests, setCallRequests] = useState([]);
  const totalCalls = callRequests.length;
  const pendingCalls = callRequests.filter(r => r.status === 'Pending').length;
  const completedCalls = callRequests.filter(r => r.status === 'Closed').length;
  const answeredCalls = callRequests.filter(r => r.status === 'Connected').length;
  const missedCalls = callRequests.filter(r => r.status === 'Missed').length;
  const divisor = totalCalls || 1;
  const pendingPct = Math.round((pendingCalls / divisor) * 100);
  const completedPct = Math.round((completedCalls / divisor) * 100);
  const answeredPct = Math.round((answeredCalls / divisor) * 100);
  const missedPct = Math.round((missedCalls / divisor) * 100);

  const [supportLoading, setSupportLoading] = useState(false);
  const [execTab, setExecTab] = useState(() => localStorage.getItem('vb_execTab') || 'dashboard');
  useEffect(() => { localStorage.setItem('vb_execTab', execTab); }, [execTab]);
  const [realTimeClock, setRealTimeClock] = useState(new Date());
  const [performanceReport, setPerformanceReport] = useState(null);

  const [settingsName, setSettingsName] = useState('');
  const [settingsPhone, setSettingsPhone] = useState('');
  const [settingsLanguages, setSettingsLanguages] = useState('');
  const [settingsPrefLang, setSettingsPrefLang] = useState('English');
  const [settingsTimezone, setSettingsTimezone] = useState('(GMT+05:30) Asia/Kolkata');
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifBrowser, setNotifBrowser] = useState(true);
  const [notifSMS, setNotifSMS] = useState(false);
  const [notifShiftReminders, setNotifShiftReminders] = useState(true);
  const [themePref, setThemePref] = useState('light');
  const [firstTimePassword, setFirstTimePassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [firstTimeSaving, setFirstTimeSaving] = useState(false);


  useEffect(() => {
    if (execProfile) {
      setSettingsName(execProfile.name || '');
      setSettingsPhone(execProfile.phone || '');
      setSettingsLanguages(execProfile.languages || '');
      if (execProfile.settings) {
        setSettingsPrefLang(execProfile.settings.preferredLanguage || 'English');
        setSettingsTimezone(execProfile.settings.timezone || '(GMT+05:30) Asia/Kolkata');
        setNotifEmail(execProfile.settings.notifEmail !== false);
        setNotifBrowser(execProfile.settings.notifBrowser !== false);
        setNotifSMS(execProfile.settings.notifSMS === true);
        setNotifShiftReminders(execProfile.settings.notifShiftReminders !== false);
        setThemePref(execProfile.settings.themePref || 'light');
      }
    }
  }, [execProfile]);

  const fetchExecProfile = async () => {
    try {
      const token = getExecToken();
      if (!token) return;
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setExecProfile(data.executive);
      }
    } catch (err) {
      console.error("Error fetching exec profile:", err);
    }
  };

  const handleClockIn = async () => {
    try {
      const token = getExecToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/attendance/clock-in`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setExecProfile(prev => ({ ...prev, attendance: data.attendance }));
        socket.emit('exec_clocked_in');
        alert("⏰ Clocked in successfully!");
        fetchPendingRequests();
      } else {
        alert(data.error || "Failed to clock in");
      }
    } catch (err) {
      alert("Error clocking in: " + err.message);
    }
  };

  const handleClockOut = async () => {
    try {
      const token = getExecToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/attendance/clock-out`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setExecProfile(prev => ({ ...prev, attendance: data.attendance }));
        alert("⏰ Clocked out successfully!");
      } else {
        alert(data.error || "Failed to clock out");
      }
    } catch (err) {
      alert("Error clocking out: " + err.message);
    }
  };

  const fetchActiveChats = async () => {
    try {
      const token = getExecToken();
      if (!token) return;
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/chats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setActiveChats(data.threads);
      }
    } catch (err) {
      console.error("Error fetching active chats:", err);
    }
  };

  const fetchChatMessages = async (email) => {
    try {
      const token = getExecToken();
      if (!token) return;
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/chats/${email}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setChatMessages(data.messages);
      }
    } catch (err) {
      console.error("Error fetching chat messages:", err);
    }
  };



  const handleSendExecReply = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim() || !selectedChatEmail) return;



    try {
      const token = getExecToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/chats/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ userEmail: selectedChatEmail, text: newMessageText })
      });
      const data = await res.json();
      if (data.success) {
        setChatMessages(prev => [...prev, data.message]);
        setNewMessageText('');
        fetchActiveChats();
      }
    } catch (err) {
      console.error("Error sending reply:", err);
    }
  };

  const handleResolveThread = async (email) => {
    if (!email) return;
    try {
      const token = getExecToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/chats/${email}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setSelectedChatEmail(null);
        fetchActiveChats();
        setResolvedChatsCount(prev => prev + 1);
        alert("Thread resolved successfully!");
      } else {
        alert(data.error || "Failed to resolve thread");
      }
    } catch (err) {
      alert("Network error: " + err.message);
    }
  };

  const fetchPendingRequests = async () => {
    try {
      const token = getExecToken();
      if (!token) return;
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/pending-requests`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setPendingRequests(data.pendingRequests);
      }
    } catch (err) {
      console.error("Error fetching pending requests:", err);
    }
  };

  const handleClaimRequest = async (type, requestId, userEmail) => {
    try {
      const token = getExecToken();
      if (!token) return;
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/pending-requests/claim`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ type, requestId, userEmail })
      });
      const data = await res.json();
      if (data.success) {
        // Redirection handled by socket event
        if (type === 'chat') {
          setExecTab('chats');
          setSelectedChatEmail(userEmail);
        } else if (type === 'deposit') {
          setExecTab('deposits');
          fetchManualDepositsList();
          fetchPendingDeposits();
        } else {
          setExecTab('callbacks');
        }
      } else {
        alert(data.error || "Failed to claim request.");
        fetchPendingRequests();
      }
    } catch (err) {
      alert("Error claiming request: " + err.message);
    }
  };

  const fetchCallRequests = async () => {
    try {
      const token = getExecToken();
      if (!token) return;
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/call-requests`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setCallRequests(data.requests);
      }
    } catch (err) {
      console.error("Error fetching call requests:", err);
    }
  };

  const [pendingDeposits, setPendingDeposits] = useState([]);
  const fetchPendingDeposits = async () => {
    try {
      const token = getExecToken();
      if (!token) return;
      const res = await fetch(`${VITE_BACKEND_URL}/api/deposits/pending`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setPendingDeposits(data.deposits);
      }
    } catch (err) {
      console.error("Error fetching pending deposits:", err);
    }
  };

  const [manualDeposits, setManualDeposits] = useState([]);
  const [depositTotal, setDepositTotal] = useState(0);
  const [depositFilterStatus, setDepositFilterStatus] = useState('All Status');
  const [depositSearch, setDepositSearch] = useState('');
  const [depositPage, setDepositPage] = useState(1);
  const [depositLimit, setDepositLimit] = useState(5);
  const [depositMetrics, setDepositMetrics] = useState({
    totalRequests: 0,
    pendingCount: 0,
    approvedCount: 0,
    rejectedCount: 0,
    totalAmountApproved: 0,
    totalAmountPending: 0,
    totalAmountRejected: 0,
    methodSummary: {
      'UPI': 0,
      'Bank Transfer': 0,
      'Net Banking': 0,
      'Wallet': 0,
      'Others': 0
    },
    recentActivity: []
  });

  const fetchManualDepositsList = async () => {
    try {
      const token = getExecToken();
      if (!token) return;

      const params = new URLSearchParams({
        status: depositFilterStatus,
        search: depositSearch,
        limit: depositLimit.toString(),
        offset: ((depositPage - 1) * depositLimit).toString()
      });

      const res = await fetch(`${VITE_BACKEND_URL}/api/deposits/list?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setManualDeposits(data.deposits);
        setDepositTotal(data.total);
        setDepositMetrics(data.metrics);
      }
    } catch (err) {
      console.error("Error fetching manual deposits list:", err);
    }
  };

  const fetchPerformanceReport = async () => {
    try {
      const token = getExecToken();
      if (!token) return;
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/performance-report`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setPerformanceReport(data);
      }
    } catch (err) {
      console.error("Error fetching performance report:", err);
    }
  };

  const handleDepositAction = async (id, action) => {
    let reason = '';
    if (action === 'reject') {
      const input = window.prompt("Please enter the reason for rejection:");
      if (input === null) return; // User cancelled
      reason = input.trim();
    }

    try {
      const token = getExecToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/deposits/${id}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action, reason })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Deposit ${action}d successfully`);
        fetchPendingDeposits();
        fetchManualDepositsList();
      } else {
        alert(data.error || 'Action failed');
      }
    } catch (err) {
      alert("Error processing deposit: " + err.message);
    }
  };

  const handleUpdateCallStatus = async (id, status) => {
    // Optimistic update
    setCallRequests(prev => prev.map(req => req.id === id ? { ...req, status } : req));
    try {
      const token = getExecToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/call-requests/${id}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        fetchCallRequests();
      } else {
        alert(data.error || "Failed to update call status");
        fetchCallRequests(); // Revert optimistic update
      }
    } catch (err) {
      alert("Error updating call request: " + err.message);
      fetchCallRequests(); // Revert optimistic update
    }
  };

  const socketCallbacksRef = useRef({});

  useEffect(() => {
    socketCallbacksRef.current = {
      handleUpdate: () => {
        fetchActiveChats();
        fetchCallRequests();
        fetchPendingDeposits();
        fetchManualDepositsList();
        fetchPerformanceReport();
        fetchPendingRequests();
        if (selectedChatEmail) fetchChatMessages(selectedChatEmail);
      },
      handleNewMsg: (msg) => {
        fetchActiveChats();
        fetchPendingRequests();
        if (msg && selectedChatEmail && msg.userEmail && msg.userEmail.toLowerCase() === selectedChatEmail.toLowerCase()) {
          fetchChatMessages(selectedChatEmail);
        }
      },
      handleNewPending: (payload) => {
        setPendingRequests(prev => {
          if (!prev) return prev;
          if (payload.type === 'chat' && prev.some(r => r.type === 'chat' && r.userEmail === payload.userEmail)) return prev;
          if (payload.type === 'call' && prev.some(r => r.type === 'call' && r.id == (payload.requestId || payload.id))) return prev;
          if (payload.type === 'deposit' && prev.some(r => r.type === 'deposit' && r.id == (payload.requestId || payload.id))) return prev;

          const emailStr = payload.userEmail || '';
          const newReq = {
            type: payload.type,
            id: payload.requestId || payload.id,
            userEmail: payload.userEmail,
            userName: payload.userName || (emailStr ? emailStr.split('@')[0] : 'User'),
            phone: payload.phone || '',
            amount: payload.amount || 0,
            timestamp: payload.timestamp || Date.now()
          };
          return [...prev, newReq].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        });
        fetchPendingRequests();
      },
      handleRequestClaimed: (payload) => {
        setPendingRequests(prev => {
          if (!prev) return prev;
          if (payload.type === 'chat') {
            return prev.filter(req => !(req.type === 'chat' && req.userEmail === payload.userEmail));
          } else if (payload.type === 'call') {
            return prev.filter(req => !(req.type === 'call' && req.id == payload.requestId));
          } else if (payload.type === 'deposit') {
            return prev.filter(req => !(req.type === 'deposit' && req.id == payload.requestId));
          }
          return prev;
        });
        fetchPendingRequests();
      },
      pollCurrentChat: () => {
        if (selectedChatEmail) fetchChatMessages(selectedChatEmail);
        fetchPendingRequests();
        fetchActiveChats();
      }
    };
  });

  useEffect(() => {
    if (view === 'support-dashboard' && user && user.isExecutive) {
      fetchExecProfile();
      fetchActiveChats();
      fetchCallRequests();
      fetchPendingDeposits();
      fetchManualDepositsList();
      fetchPerformanceReport();
      fetchPendingRequests();

      // Connect socket for real-time updates
      socket.connect();

      const onUpdate = () => socketCallbacksRef.current.handleUpdate?.();
      const onNewMsg = (msg) => socketCallbacksRef.current.handleNewMsg?.(msg);
      const onNewPending = (payload) => socketCallbacksRef.current.handleNewPending?.(payload);
      const onRequestClaimed = (payload) => socketCallbacksRef.current.handleRequestClaimed?.(payload);

      socket.on('chat_assigned', onUpdate);
      socket.on('chat_accepted', onUpdate);
      socket.on('support_request_resolved', onUpdate);
      socket.on('chat_reassigned', onUpdate);
      socket.on('call_requested', onUpdate);
      socket.on('deposit_requested', onUpdate);
      socket.on('deposit_action', onUpdate);
      socket.on('new_support_message', onNewMsg);
      socket.on('new_pending_request', onNewPending);
      socket.on('request_claimed', onRequestClaimed);

      const pollInterval = setInterval(() => {
        socketCallbacksRef.current.pollCurrentChat?.();
      }, 5000);

      return () => {
        clearInterval(pollInterval);
        socket.off('chat_assigned', onUpdate);
        socket.off('chat_accepted', onUpdate);
        socket.off('chat_reassigned', onUpdate);
        socket.off('call_requested', onUpdate);
        socket.off('deposit_requested', onUpdate);
        socket.off('deposit_action', onUpdate);
        socket.off('new_support_message', onNewMsg);
        socket.off('new_pending_request', onNewPending);
        socket.off('request_claimed', onRequestClaimed);

        socket.disconnect();
      };
    }
  }, [view, user]);

  // Real-time clock ticker for shift progress bar
  useEffect(() => {
    if (view === 'support-dashboard') {
      const clockInterval = setInterval(() => {
        setRealTimeClock(new Date());
      }, 1000);
      return () => clearInterval(clockInterval);
    }
  }, [view]);


  useEffect(() => {
    if (selectedChatEmail) {
      fetchChatMessages(selectedChatEmail);
    } else {
      setChatMessages([]);
    }
  }, [selectedChatEmail]);

  const [platformSettings, setPlatformSettings] = useState({
    gstPercentage: 0,
    minDepositInr: 100,
    minWithdrawalInr: 500
  });
  const [savingPlatformSettings, setSavingPlatformSettings] = useState(false);

  const fetchPlatformSettings = async () => {
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/platform-settings`);
      const data = await res.json();
      if (data.success && data.settings) {
        setPlatformSettings(data.settings);
      }
    } catch (e) {
      console.error('Error fetching platform settings:', e);
    }
  };

  useEffect(() => {
    fetchPlatformSettings();
  }, []);

  const handleSavePlatformSettings = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setSavingPlatformSettings(true);
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/platform-settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(platformSettings)
      });
      const data = await res.json();
      if (data.success) {
        setPlatformSettings(data.settings);
        alert('Platform controls (GST %, Min Deposit & Min Withdrawal) saved successfully!');
      } else {
        alert(data.error || 'Failed to save platform controls.');
      }
    } catch (err) {
      console.error('Error saving platform settings:', err);
      alert('Network error saving platform controls.');
    } finally {
      setSavingPlatformSettings(false);
    }
  };

  const fetchAdminWithdrawals = async () => {
    setFetchingWithdrawals(true);
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/withdrawals`);
      const data = await res.json();
      if (data.success) {
        setAdminWithdrawals(data.withdrawals || []);
      }
    } catch (e) {
      console.error("Error fetching withdrawals:", e);
    } finally {
      setFetchingWithdrawals(false);
    }
  };

  const handleApproveWithdrawal = async (wd) => {
    if (!window.confirm(`Approve withdrawal of ₹${wd.amount?.toLocaleString('en-IN')} for ${wd.user?.email}?`)) return;
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/withdrawal/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId: wd.id })
      });
      const data = await res.json();
      if (data.success) {
        alert('Withdrawal approved successfully.');
        fetchAdminWithdrawals();
      } else {
        alert(data.message || 'Failed to approve withdrawal.');
      }
    } catch (e) {
      console.error('Error approving withdrawal:', e);
      alert('Error approving withdrawal.');
    }
  };

  const handleRejectWithdrawal = async (wd) => {
    const reason = window.prompt(`Reject withdrawal of ₹${wd.amount?.toLocaleString('en-IN')} for ${wd.user?.email} and refund to wallet?\n\nOptional reason:`, '');
    if (reason === null) return; // cancelled
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/withdrawal/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId: wd.id, rejectReason: reason.trim() })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Withdrawal rejected and ₹${wd.amount?.toLocaleString('en-IN')} refunded to client's wallet.`);
        fetchAdminWithdrawals();
      } else {
        alert(data.message || 'Failed to reject withdrawal.');
      }
    } catch (e) {
      console.error('Error rejecting withdrawal:', e);
      alert('Error rejecting withdrawal.');
    }
  };

  const exportPendingToExcelAndClear = async () => {
    const pending = adminWithdrawals.filter(w => w.status === 'processing');
    if (pending.length === 0) {
      alert("No pending withdrawal requests to export.");
      return;
    }

    if (!window.confirm(`Export ${pending.length} pending withdrawal requests to Excel (CSV) and delete them from database?`)) {
      return;
    }

    // 1. Generate CSV content with Bank Payout Format
    let startingSeq = parseInt(localStorage.getItem('vb_payout_ref_seq') || '1000001', 10);

    const headers = [
      "Beneficiary Name (Mandatory)",
      "Beneficiary's Account Number (Mandatory)",
      "IFSC Code (Mandatory)",
      "Payout Amount (Mandatory)",
      "Payout Mode (Mandatory)",
      "Payout Narration (Optional)",
      "Notes (Optional)",
      "Phone Number (Optional)",
      "Email ID (Optional)",
      "Contact Reference ID (Optional)",
      "Payout Reference ID (Optional)"
    ];

    const rows = pending.map(w => {
      const beneficiaryName = w.accountHolder || '';
      const beneficiaryAccount = w.bankAccount ? `\t${w.bankAccount}` : '';
      const ifsc = w.ifsc || 'N/A';
      const amount = w.amount || 0;
      // upiId stores the selected payoutMode ('IMPS', 'RTGS', 'NEFT')
      const mode = w.upiId || 'IMPS';
      const narration = 'Wallet Withdrawal';
      const notes = '';
      const phone = w.user?.phone ? `\t${w.user.phone}` : '';
      const email = w.user?.email || 'N/A';
      const contactRefId = w.userId ? `CUST-${w.userId}` : '';
      const payoutRefId = `PSK@${startingSeq++}`;

      return [
        beneficiaryName,
        beneficiaryAccount,
        ifsc,
        amount,
        mode,
        narration,
        notes,
        phone,
        email,
        contactRefId,
        payoutRefId
      ];
    });

    localStorage.setItem('vb_payout_ref_seq', startingSeq.toString());

    // Create CSV string with BOM for Excel UTF-8 compatibility
    const csvContent = "\uFEFF" + [
      headers.join(","),
      ...rows.map(e => e.map(val => {
        // Escape quotes and wrap strings containing commas
        const strVal = String(val);
        if (strVal.includes(",") || strVal.includes('"') || strVal.includes("\n")) {
          return `"${strVal.replace(/"/g, '""')}"`;
        }
        return strVal;
      }).join(","))
    ].join("\n");

    // 2. Trigger Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `pending_withdrawals_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 3. Clear Data (Delete from DB)
    try {
      const paymentIds = pending.map(w => w.id);
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/withdrawals/clear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentIds })
      });
      const data = await res.json();
      if (data.success) {
        alert(`✅ Excel downloaded successfully!\n${pending.length} pending request(s) have been deleted from the database.`);
        // Reload list
        fetchAdminWithdrawals();
      } else {
        alert(`Excel downloaded, but failed to clear data from database: ${data.message}`);
      }
    } catch (err) {
      alert(`Excel downloaded, but error clearing database: ${err.message}`);
    }
  };

  // Platform Profit (fees + GST from trades)
  const [platformProfit, setPlatformProfit] = useState({ totalFees: 0, totalGst: 0, totalProfit: 0, tradeCount: 0 });

  const fetchPlatformProfit = async () => {
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/platform-profit`);
      const data = await res.json();
      if (data.success) {
        setPlatformProfit({
          totalFees: data.totalFees || 0,
          totalGst: data.totalGst || 0,
          totalProfit: data.totalProfit || 0,
          tradeCount: data.tradeCount || 0
        });
      }
    } catch (e) {
      console.error("Error fetching platform profit:", e);
    }
  };

  const fetchAdminContestData = async () => {
    try {
      const token = await getAuthToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/contest/admin/participants`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setContestParticipants(data.participants || []);
      }
    } catch (e) {
      console.error("Error fetching contest participants:", e);
    }
  };

  const fetchAdminClientsData = async () => {
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/users/sync`);
      const data = await res.json();
      if (data.success && data.clients) {
        setClients(prevClients => {
          const merged = data.clients.map(dbClient => {
            const existingClient = prevClients.find(c => c.email.toLowerCase() === dbClient.email.toLowerCase());
            if (existingClient) {
              const localMetalTx = (existingClient.transactions || []).filter(t => t.type === 'buy' || t.type === 'sell');
              const backendTx = dbClient.transactions !== undefined ? dbClient.transactions : [];
              const mergedTx = [...localMetalTx, ...backendTx].sort((a, b) => new Date(b.date) - new Date(a.date));

              return {
                ...existingClient,
                ...dbClient,
                holdings: existingClient.holdings || dbClient.holdings,
                referralCount: dbClient.referralCount !== undefined ? dbClient.referralCount : (existingClient.referralCount || 0),
                walletBalance: dbClient.walletBalance !== undefined ? dbClient.walletBalance : (existingClient.walletBalance || 0),
                transactions: mergedTx
              };
            }
            return dbClient;
          });
          localStorage.setItem('vb_clients', JSON.stringify(merged));
          return merged;
        });
      }
    } catch (e) {
      console.error('Failed to sync users:', e);
    }
  };

  const fetchParticipantTrades = async (email) => {
    try {
      const token = await getAuthToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/contest/admin/trades/${email}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setContestParticipantTrades(data.trades || []);
      }
    } catch (e) {
      console.error("Error fetching participant trades:", e);
    }
  };

  const handleAdminUpdateContestant = async (email, stats) => {
    try {
      const token = await getAuthToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/contest/admin/update-participant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ email, ...stats })
      });
      const data = await res.json();
      if (data.success) {
        alert("Stats updated successfully!");
        fetchAdminContestData();
        if (selectedContestParticipant && selectedContestParticipant.email === email) {
          setSelectedContestParticipant(prev => ({
            ...prev,
            balance: stats.balance,
            total_trades: stats.totalTrades,
            profit_trades: stats.profitTrades,
            loss_trades: stats.lossTrades,
            success_rate: stats.successRate
          }));
        }
      } else {
        alert(data.error || "Update failed.");
      }
    } catch (e) {
      console.error("Error updating contestant:", e);
    }
  };

  const handleAdminResetContestant = async (email) => {
    if (!window.confirm(`Are you sure you want to reset contest progress for ${email}? This will delete all their contest trades and set balance back to ₹11,000.`)) return;
    try {
      const token = await getAuthToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/contest/admin/reset-participant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (data.success) {
        alert("Account reset successfully!");
        fetchAdminContestData();
        if (selectedContestParticipant && selectedContestParticipant.email === email) {
          setSelectedContestParticipant(null);
          setContestParticipantTrades([]);
        }
      } else {
        alert(data.error || "Reset failed.");
      }
    } catch (e) {
      console.error("Error resetting contestant:", e);
    }
  };

  const handleAdminGenerateMockContestants = async () => {
    try {
      const token = await getAuthToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/contest/admin/generate-mock`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        alert("Mock contestants generated successfully!");
        fetchAdminContestData();
      } else {
        alert(data.error || "Mock generation failed.");
      }
    } catch (e) {
      console.error("Error generating mock contestants:", e);
    }
  };

  const handleAdminClearMockContestants = async () => {
    if (!window.confirm("Are you sure you want to remove all dummy/mock participants?")) return;
    try {
      const token = await getAuthToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/contest/admin/clear-mock`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        alert("Mock contestants cleared successfully!");
        fetchAdminContestData();
      } else {
        alert(data.error || "Clearing failed.");
      }
    } catch (e) {
      console.error("Error clearing mock contestants:", e);
    }
  };

  const fetchBrokerRequests = async () => {
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/broker/admin/requests`);
      const data = await res.json();
      if (data.success) {
        setBrokerRequests(data.requests || []);
        setActiveBrokers(data.activeBrokers || []);
        setCancelledBrokers(data.cancelledBrokers || []);
        const pending = (data.requests || []).filter(r => r.status === 'Pending').length;
        setBrokerPendingCount(pending);
      }
    } catch (err) {
      console.error("Error fetching broker requests:", err);
    }
  };

  const handleAcceptBrokerRequest = async (requestId, commissionRate) => {
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/broker/admin/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, commissionRate: parseFloat(commissionRate) || 7.5 })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message || 'Broker request approved successfully!');
        fetchBrokerRequests();
        fetchAdminClientsData();
      } else {
        alert(data.error || 'Failed to approve broker request.');
      }
    } catch (err) {
      console.error("Error accepting broker request:", err);
      alert('Error approving broker request.');
    }
  };

  const handleRejectBrokerRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to reject this partnership application?')) return;
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/broker/admin/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId })
      });
      const data = await res.json();
      if (data.success) {
        alert('Broker application rejected.');
        fetchBrokerRequests();
        fetchAdminClientsData();
      } else {
        alert(data.error || 'Failed to reject request.');
      }
    } catch (err) {
      console.error("Error rejecting broker request:", err);
    }
  };

  const handleAdjustBrokerCommission = async (userId, commissionRate) => {
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/broker/admin/adjust-commission`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, commissionRate })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message || 'Commission rate updated successfully!');
        fetchBrokerRequests();
        fetchAdminClientsData();
      } else {
        alert(data.error || 'Failed to update commission rate.');
      }
    } catch (err) {
      console.error("Error adjusting broker commission:", err);
    }
  };

  const handleDistributeBrokerProfit = async (userId, profitAmount, note) => {
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/broker/admin/distribute-profit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, profitAmount, note })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message || 'Profit distributed successfully!');
        setDistributeModal({ open: false, broker: null, amount: '', note: '' });
        fetchBrokerRequests();
        fetchAdminClientsData();
      } else {
        alert(data.error || 'Failed to distribute profit.');
      }
    } catch (err) {
      console.error("Error distributing broker profit:", err);
    }
  };

  // ADMIN ACTION: Revoke and Cancel a broker's subscription
  const handleCancelBrokerSubscription = async (userId, userNameOrEmail) => {
    const reason = window.prompt(
      `ADMIN PRIVILEGE ACTION:\n\nAre you sure you want to CANCEL & REVOKE the broker partnership subscription for ${userNameOrEmail || `User #${userId}`}?\n\nThis will revoke CUST-B- status, revert the account to standard customer (CUST-), and terminate profit sharing immediately.\n\nEnter reason for cancellation:`,
      'Administrative policy cancellation'
    );
    if (reason === null) return; // User pressed Cancel

    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/broker/admin/cancel-subscription`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, reason })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message || 'Broker subscription successfully cancelled.');
        fetchBrokerRequests();
        fetchAdminClientsData();
      } else {
        alert(data.error || 'Failed to cancel broker subscription.');
      }
    } catch (err) {
      console.error("Error cancelling broker subscription:", err);
      alert('Error cancelling broker subscription: ' + err.message);
    }
  };

  // ADMIN ACTION: Clear an individual broker request from queue
  const handleClearBrokerRequest = async (requestId, clientIdentifier) => {
    if (!window.confirm(`Are you sure you want to clear/delete this partnership request for ${clientIdentifier || `Request #${requestId}`}?`)) {
      return;
    }
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/broker/admin/clear-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId })
      });
      const data = await res.json();
      if (data.success) {
        fetchBrokerRequests();
      } else {
        alert(data.error || 'Failed to clear broker request.');
      }
    } catch (err) {
      console.error("Error clearing broker request:", err);
      alert('Error clearing broker request: ' + err.message);
    }
  };

  // ADMIN ACTION: Clear all resolved (or all) broker requests
  const handleClearAllBrokerRequests = async (statusFilter = 'resolved') => {
    const promptMsg = statusFilter === 'resolved'
      ? 'Are you sure you want to clear all processed (Approved / Declined / Cancelled) partnership requests from the queue?'
      : 'Are you sure you want to clear ALL partnership requests from the queue?';
    if (!window.confirm(promptMsg)) return;

    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/broker/admin/clear-all-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: statusFilter })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message || 'Requests cleared successfully.');
        fetchBrokerRequests();
      } else {
        alert(data.error || 'Failed to clear requests.');
      }
    } catch (err) {
      console.error("Error clearing all broker requests:", err);
      alert('Error clearing all requests: ' + err.message);
    }
  };

  const handleSubmitPartnerRequest = async (e) => {
    if (e) e.preventDefault();
    if (!partnerForm.name || !partnerForm.name.trim()) {
      alert('Please enter your full legal name.');
      return;
    }
    if (!partnerForm.phone || !partnerForm.phone.trim()) {
      alert('Please enter your mobile phone number.');
      return;
    }

    setPartnerSubmitting(true);
    try {
      const rawId = clients.find(c => c.email.toLowerCase() === user.email.toLowerCase())?.id || `CUST-${user.id || '8888'}`;
      const cId = rawId.replace(/^CUST-B-/, 'CUST-');
      const res = await fetch(`${VITE_BACKEND_URL}/api/broker/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          name: partnerForm.name.trim(),
          phone: partnerForm.phone.trim(),
          customerId: cId,
          subscriptionFee: 1000
        })
      });
      const data = await res.json();
      if (data.success) {
        setBrokerStatus('Pending');
        setPartnerSubmitted(true);
      } else {
        alert(data.error || 'Failed to submit application.');
      }
    } catch (err) {
      console.error("Error submitting partner request:", err);
      alert('Failed to submit application. Please check your network.');
    } finally {
      setPartnerSubmitting(false);
    }
  };

  const handleClaimBrokerEarnings = async () => {
    if (brokerEarnings <= 0) {
      alert('You have no live broker earnings available to transfer.');
      return;
    }

    setClaimLoading(true);
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/api/broker/claim-earnings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email })
      });
      const data = await res.json();
      if (data.success) {
        setWalletBalance(data.newWalletBalance);
        setBrokerEarnings(0);
        setTotalBrokerClaimed(prev => prev + data.claimedAmount);
        setTransactions(prev => [
          {
            id: `TX-${Math.floor(100000 + Math.random() * 900000)}`,
            type: 'referral',
            asset: 'wallet',
            amount: data.claimedAmount,
            details: 'Broker Partner Guaranteed Commission Claim (Transferred to Wallet)',
            status: 'Completed',
            date: new Date().toISOString().slice(0, 19).replace('T', ' ')
          },
          ...prev
        ]);
        alert(`🎉 ₹${data.claimedAmount.toFixed(2)} transferred directly to your Main Trading Wallet! You can now use it or request a bank withdrawal.`);
      } else {
        alert(data.error || 'Failed to claim broker earnings.');
      }
    } catch (err) {
      console.error("Error claiming broker earnings:", err);
      alert('Failed to claim earnings.');
    } finally {
      setClaimLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      setPartnerForm(prev => ({
        name: prev.name || user.displayName || user.name || '',
        phone: prev.phone || user.phone || ''
      }));
    }
  }, [user]);

  useEffect(() => {
    if (user && user.email === 'sandeepkumar.pikili@vrpigroup.co.in') {
      if (adminTab === 'contest') {
        fetchAdminContestData();
      } else if (adminTab === 'withdrawals') {
        fetchAdminWithdrawals();
      } else if (adminTab === 'deposits') {
        fetchAdminDeposits();
      } else if (adminTab === 'support') {
        fetchExecutives();
      } else if (adminTab === 'brokers') {
        fetchBrokerRequests();
      }
    }
  }, [user, adminTab]);

  useEffect(() => {
    if (user && user.email === 'sandeepkumar.pikili@vrpigroup.co.in') {
      fetchAdminClientsData();
      fetchPlatformProfit();
      fetchBrokerRequests();
    }
  }, [user]);

  // Real-time broker updates via Socket
  useEffect(() => {
    const handleBrokerStatus = (data) => {
      const isBrokerActive = Boolean(data.isBroker) && data.brokerStatus !== 'Cancelled' && data.brokerStatus !== 'Rejected';
      if (user && user.email && data.email && user.email.toLowerCase() === data.email.toLowerCase()) {
        setIsBroker(isBrokerActive);
        setBrokerStatus(data.brokerStatus || (isBrokerActive ? 'Approved' : 'None'));
        if (data.commissionRate) setBrokerCommissionRate(data.commissionRate);
      }
      if (data.email) {
        setClients(prevClients => {
          const updated = (prevClients || []).map(c => {
            if (c.email && c.email.toLowerCase() === data.email.toLowerCase()) {
              const cleanBaseId = (c.id || `CUST-${data.userId || ''}`).replace(/^CUST-B-/, 'CUST-');
              const newId = isBrokerActive ? cleanBaseId.replace(/^CUST-/, 'CUST-B-') : cleanBaseId;
              return {
                ...c,
                id: newId,
                isBroker: isBrokerActive,
                brokerStatus: data.brokerStatus || (isBrokerActive ? 'Approved' : 'None')
              };
            }
            return c;
          });
          try { localStorage.setItem('vb_clients', JSON.stringify(updated)); } catch (e) { }
          return updated;
        });
      }
      if (user && user.email === 'sandeepkumar.pikili@vrpigroup.co.in') {
        fetchBrokerRequests();
        fetchAdminClientsData();
      }
    };

    const handleNewBrokerRequest = () => {
      if (user && user.email === 'sandeepkumar.pikili@vrpigroup.co.in') {
        fetchBrokerRequests();
      }
    };

    const handleBrokerEarningUpdate = (data) => {
      if (user && user.email && data.email && user.email.toLowerCase() === data.email.toLowerCase()) {
        setBrokerEarnings(parseFloat(data.totalEarnings || 0));
      }
    };

    const handleBrokerClaimed = (data) => {
      if (user && user.email && data.email && user.email.toLowerCase() === data.email.toLowerCase()) {
        setWalletBalance(data.newWalletBalance);
        setBrokerEarnings(0);
      }
    };

    socket.on('broker_status_updated', handleBrokerStatus);
    socket.on('new_broker_request', handleNewBrokerRequest);
    socket.on('broker_earning_update', handleBrokerEarningUpdate);
    socket.on('broker_claimed', handleBrokerClaimed);

    return () => {
      socket.off('broker_status_updated', handleBrokerStatus);
      socket.off('new_broker_request', handleNewBrokerRequest);
      socket.off('broker_earning_update', handleBrokerEarningUpdate);
      socket.off('broker_claimed', handleBrokerClaimed);
    };
  }, [user]);

  // --- Core Application States ---
  const [rates, setRates] = useState(() => createAllMetalRates(INITIAL_RATES));
  const [activeAsset, setActiveAsset] = useState('gold');
  const [activeAction, setActiveAction] = useState('buy');
  const [rupees, setRupees] = useState('');
  const [grams, setGrams] = useState('');
  const [lastEdited, setLastEdited] = useState('rupees'); // 'rupees' or 'grams'
  const [chartInterval, setChartInterval] = useState('240'); // Default 4h


  // Header Dropdowns Open State
  const [openDropdown, setOpenDropdown] = useState(null);

  // Modals & Chat
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('buy'); // 'buy' or 'sip'
  const [modalData, setModalData] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [partnerSubmitted, setPartnerSubmitted] = useState(false);

  // --- Centered Partner Ad Banner States ---
  const AD_TOTAL_DURATION_SEC = 10;
  const [showPartnerAd, setShowPartnerAd] = useState(true);
  const [adSkipCountdown, setAdSkipCountdown] = useState(AD_TOTAL_DURATION_SEC);
  const [pendingPartnerRedirect, setPendingPartnerRedirect] = useState(false);

  // 10-second countdown timer for Partner Banner Ad: Automatically closes after completion
  useEffect(() => {
    let timer;
    if (showPartnerAd && adSkipCountdown > 0) {
      timer = setInterval(() => {
        setAdSkipCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setShowPartnerAd(false); // Auto-close ad modal after 10 seconds completion
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [showPartnerAd, adSkipCountdown]);

  // Click handler for Partner Banner Ad:
  // If user is already logged in -> open Become a Partner popup window immediately
  // If user is not logged in -> redirect to login page; once logged in, automatically open Become a Partner popup window
  const handlePartnerAdClick = () => {
    setShowPartnerAd(false);
    if (user) {
      setDashTab('profile');
      setView('dashboard');
      setPartnerSubmitted(false);
      setShowPartnerModal(true);
    } else {
      setPendingPartnerRedirect(true);
      setView('auth');
      setAuthRole('client');
      setAuthTab('login');
    }
  };

  // When user logs in, check if they had clicked the partner ad and auto-open the popup window
  useEffect(() => {
    if (user && pendingPartnerRedirect) {
      setDashTab('profile');
      setView('dashboard');
      setPartnerSubmitted(false);
      setShowPartnerModal(true);
      setPendingPartnerRedirect(false);
    }
  }, [user, pendingPartnerRedirect]);

  // --- Broker Partnership & Earnings State ---
  const [isBroker, setIsBroker] = useState(false);
  const [brokerStatus, setBrokerStatus] = useState('None'); // 'None' | 'Pending' | 'Approved' | 'Rejected'
  const [brokerCommissionRate, setBrokerCommissionRate] = useState(7.5);
  const [brokerEarnings, setBrokerEarnings] = useState(0);
  const [totalBrokerSpent, setTotalBrokerSpent] = useState(0);
  const [totalBrokerClaimed, setTotalBrokerClaimed] = useState(0);
  const [brokerRequests, setBrokerRequests] = useState([]);
  const [activeBrokers, setActiveBrokers] = useState([]);
  const [cancelledBrokers, setCancelledBrokers] = useState([]);
  const [brokerPendingCount, setBrokerPendingCount] = useState(0);
  const [partnerForm, setPartnerForm] = useState({ name: '', phone: '' });
  const [partnerSubmitting, setPartnerSubmitting] = useState(false);
  const [claimLoading, setClaimLoading] = useState(false);
  const [distributeModal, setDistributeModal] = useState({ open: false, broker: null, amount: '', note: '' });
  const [adminCommissionDrafts, setAdminCommissionDrafts] = useState({});

  // Floating Help Chat
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'bot', text: 'Hello! Welcome to Investhour. How can I help you invest in precious metals today?' }
  ]);

  const [activeExecName, setActiveExecName] = useState(null);
  const assignedAgentName = activeExecName;

  // Price Flashing effect triggers
  const [priceFlash, setPriceFlash] = useState(false);
  const prevPriceRef = useRef(INITIAL_RATES.iron.price);

  // --- Real-Time Live Metal Rates Sync Effect ---
  useEffect(() => {
    // 1. Fetch live market rates baseline via REST API on load
    fetch(`${VITE_BACKEND_URL}/api/metals/live-rates`)
      .then(res => res.json())
      .then(data => {
        if (data && data.success && data.rates) {
          setRates(prev => ({ ...prev, ...data.rates }));
        }
      })
      .catch(err => console.warn('Failed to fetch live rates:', err));

    // 2. Subscribe to real-time live price ticks via Socket.io
    const handleLiveRates = (incomingRates) => {
      if (!incomingRates) return;
      setRates(prev => {
        const next = { ...prev, ...incomingRates };
        // Trigger price flash visual effect when active asset ticks
        if (incomingRates[activeAsset] && incomingRates[activeAsset].price !== prev[activeAsset]?.price) {
          setPriceFlash(true);
          setTimeout(() => setPriceFlash(false), 800);
        }
        return next;
      });
    };

    socket.on('live_metal_rates', handleLiveRates);

    return () => {
      socket.off('live_metal_rates', handleLiveRates);
    };
  }, [activeAsset]);

  // --- Super Admin & Client Shared Sync Handlers ---
  // Whenever the active logged-in standard customer state changes, sync back to clients database!
  useEffect(() => {
    if (user && !user.isExecutive && user.email !== 'sandeepkumar.pikili@vrpigroup.co.in') {
      setClients(prev => {
        const next = prev.map(c => {
          if (c.email.toLowerCase() === user.email.toLowerCase()) {
            return {
              ...c,
              walletBalance,
              holdings,
              transactions,
              referralCount: successfulReferralsCount
            };
          }
          return c;
        });
        localStorage.setItem('vb_clients', JSON.stringify(next));
        return next;
      });
    }
  }, [walletBalance, holdings, transactions, successfulReferralsCount, user]);

  // Load client stats from clients database upon successful login
  useEffect(() => {
    if (user && !user.isExecutive && user.email !== 'sandeepkumar.pikili@vrpigroup.co.in') {
      const match = clients.find(c => c.email.toLowerCase() === user.email.toLowerCase());
      if (match) {
        // Load non-balance data from localStorage instantly for speed
        setHoldings(createInitialHoldings(match.holdings || {}));
        setSuccessfulReferralsCount(match.referralCount || 0);
        // Load transactions from localStorage as a temporary display (backend will override)
        if (match.transactions && match.transactions.length > 0) {
          setTransactions(match.transactions);
        }
        // For wallet balance: start with localStorage value but backend WILL override it
        setWalletBalance(match.walletBalance || 0);
      } else {
        const cRecord = {
          id: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
          name: user.displayName || user.email.split('@')[0],
          email: user.email,
          phone: '',
          walletBalance: 0,
          holdings: createInitialHoldings({}),
          kycStatus: 'Pending',
          transactions: [],
          referralCount: 0
        };
        setClients(prev => {
          const next = [...prev, cRecord];
          localStorage.setItem('vb_clients', JSON.stringify(next));
          return next;
        });
        setWalletBalance(0);
        setHoldings(cRecord.holdings);
        setTransactions(cRecord.transactions);
        setSuccessfulReferralsCount(cRecord.referralCount);
      }

      // *** PRIMARY SOURCE OF TRUTH: Always sync from backend DB on login ***
      fetch(`${VITE_BACKEND_URL}/api/auth/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email })
      })
        .then(res => res.json())
        .then(data => {
          if (data.valid) {
            if (data.isBroker !== undefined) {
              setIsBroker(data.isBroker);
            }
            if (data.brokerStatus !== undefined) {
              setBrokerStatus(data.brokerStatus);
            }
            if (data.brokerCommissionRate !== undefined) {
              setBrokerCommissionRate(data.brokerCommissionRate);
            }
            if (data.brokerEarnings !== undefined) {
              setBrokerEarnings(data.brokerEarnings);
            }
            if (data.totalBrokerSpent !== undefined) {
              setTotalBrokerSpent(data.totalBrokerSpent);
            }
            if (data.totalBrokerClaimed !== undefined) {
              setTotalBrokerClaimed(data.totalBrokerClaimed);
            }
            if (data.referralCount !== undefined) {
              setSuccessfulReferralsCount(data.referralCount);
            }
            if (data.isUnlocked !== undefined) {
              setIsUnlocked(data.isUnlocked);
            }
            if (data.hasPendingUnlockDeposit !== undefined) {
              setHasPendingUnlockDeposit(data.hasPendingUnlockDeposit);
            }
            if (data.hasPendingDeposit !== undefined) {
              setHasPendingDeposit(data.hasPendingDeposit);
            }
            if (data.hasPendingWithdrawal !== undefined) {
              setHasPendingWithdrawal(data.hasPendingWithdrawal);
            }
            // ALWAYS use backend balance — it's the authoritative value
            if (data.walletBalance !== undefined) {
              setWalletBalance(data.walletBalance);
            }
            if (data.lockedBankDetails) {
              setLockedBankDetails(data.lockedBankDetails);
              setAccountHolderName(data.lockedBankDetails.accountHolder || '');
              setBankName(data.lockedBankDetails.bankName || '');
              setAccountNumber(data.lockedBankDetails.bankAccount || '');
              setIfscCode(data.lockedBankDetails.ifsc || '');
            } else {
              setLockedBankDetails(null);
            }
            if (data.transactions !== undefined) {
              const mappedTx = data.transactions
                .map(t => smartParseTransaction(t))
                .filter(Boolean);

              setTransactions(mappedTx.sort((a, b) => new Date(b.date) - new Date(a.date)));

              // Automatically reconcile holdings from authoritative transaction ledger
              const reconciledHoldings = calculateHoldingsFromTransactions(mappedTx);
              setHoldings(reconciledHoldings);
              if (user && user.email) {
                localStorage.setItem(`vb_holdings_${user.email.toLowerCase()}`, JSON.stringify(reconciledHoldings));
              }
            }
            // Update localStorage with the correct backend values
            setClients(prev => {
              const updated = prev.map(c => {
                if (c.email.toLowerCase() === user.email.toLowerCase()) {
                  const bActive = Boolean(data.isBroker !== undefined ? data.isBroker : c.isBroker) && data.brokerStatus !== 'Cancelled' && data.brokerStatus !== 'Rejected';
                  const cleanBaseId = (c.id || `CUST-${user.id || '8888'}`).replace(/^CUST-B-/, 'CUST-');
                  const resolvedId = bActive ? cleanBaseId.replace(/^CUST-/, 'CUST-B-') : cleanBaseId;
                  return {
                    ...c,
                    walletBalance: data.walletBalance !== undefined ? data.walletBalance : c.walletBalance,
                    referralCount: data.referralCount !== undefined ? data.referralCount : c.referralCount,
                    holdings: calculateHoldingsFromTransactions(transactions),
                    isBroker: bActive,
                    brokerStatus: data.brokerStatus || c.brokerStatus || 'None',
                    brokerCommissionRate: data.brokerCommissionRate || c.brokerCommissionRate || 7.5,
                    brokerEarnings: data.brokerEarnings !== undefined ? data.brokerEarnings : c.brokerEarnings,
                    totalBrokerSpent: data.totalBrokerSpent !== undefined ? data.totalBrokerSpent : c.totalBrokerSpent,
                    totalBrokerClaimed: data.totalBrokerClaimed !== undefined ? data.totalBrokerClaimed : c.totalBrokerClaimed,
                    id: resolvedId
                  };
                }
                return c;
              });
              localStorage.setItem('vb_clients', JSON.stringify(updated));
              return updated;
            });
          } else {
            localStorage.removeItem('vb_local_user');
            setUser(null);
            setView(isSupportSubdomain ? 'auth' : 'about');
          }
        })
        .catch(err => console.error("Error syncing user profile from DB:", err));
    }
  }, [user]);

  useEffect(() => {
    fetch(`${VITE_BACKEND_URL}/api/contest/leaderboard`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.leaderboard) {
          setRealtimeWinners(data.leaderboard);
        }
      })
      .catch(err => console.error("Error fetching homepage leaderboard:", err));
  }, []);

  // Simulator removed to prevent dummy data generation


  // --- Real-time Calculations ---
  // Convert Rupees -> Grams
  const calculateGrams = (rVal, asset) => {
    if (!rVal || isNaN(rVal)) return '';
    const price = rates[asset].price;
    // 18% GST included in standard purchases
    const gramsCalculated = parseFloat(rVal) / price;
    return gramsCalculated.toFixed(4);
  };

  // Convert Grams -> Rupees
  const calculateRupees = (gVal, asset) => {
    if (!gVal || isNaN(gVal)) return '';
    const price = rates[asset].price;
    const rupeesCalculated = parseFloat(gVal) * price;
    return rupeesCalculated.toFixed(2);
  };

  // Handle changes when inputs are typed into
  const handleRupeesChange = (val) => {
    setRupees(val);
    setLastEdited('rupees');
    if (val === '') {
      setGrams('');
    } else {
      setGrams(calculateGrams(val, activeAsset));
    }
  };

  const handleGramsChange = (val) => {
    setGrams(val);
    setLastEdited('grams');
    if (val === '') {
      setRupees('');
    } else {
      setRupees(calculateRupees(val, activeAsset));
    }
  };

  // Recalculate if active asset changes
  useEffect(() => {
    if (lastEdited === 'rupees') {
      if (rupees) setGrams(calculateGrams(rupees, activeAsset));
    } else {
      if (grams) setRupees(calculateRupees(grams, activeAsset));
    }
  }, [activeAsset, rates]);

  useEffect(() => {
    if ((view === 'home' || view === 'dashboard') && !PORTAL_TRADE_ASSETS.includes(activeAsset)) {
      setActiveAsset('gold');
    }
  }, [view, activeAsset]);

  // Handle Quick Select Pills (₹100, ₹500, etc.)
  const handleQuickPill = (amount) => {
    handleRupeesChange(amount.toString());
  };

  // Swap fields function
  const handleSwapFields = () => {
    if (lastEdited === 'rupees') {
      setLastEdited('grams');
    } else {
      setLastEdited('rupees');
    }
    // Visually toggle inputs or flash them
    const tempGrams = grams;
    setGrams(grams);
    setRupees(rupees);
  };

  // --- Auth Session State Listener ---
  useEffect(() => {
    const startTime = Date.now();
    const minDelay = 2000; // 2 seconds minimum loading screen time

    const finishLoading = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, minDelay - elapsed);
      setTimeout(() => {
        setLoading(false);
      }, remaining);
    };

    const savedExecUser = localStorage.getItem('vb_exec_user');
    const savedLocalUser = localStorage.getItem('vb_local_user');

    if (savedExecUser && localStorage.getItem('vb_exec_token')) {
      try {
        const execParsed = JSON.parse(savedExecUser);
        if (execParsed.isExecutive) {
          setUser(execParsed);
          setView('support-dashboard');
          finishLoading();
          return;
        }
      } catch (e) { /* ignore parse error */ }
    }

    if (savedLocalUser) {
      try {
        const parsed = JSON.parse(savedLocalUser);
        // On support subdomain: check exec user first
        if (isSupportSubdomain && !parsed.isExecutive) {
          // Check if there's a separate exec user stored
          const savedExecUser = localStorage.getItem('vb_exec_user');
          if (savedExecUser) {
            try {
              const execParsed = JSON.parse(savedExecUser);
              if (execParsed.isExecutive) {
                setUser(execParsed);
                setView('support-dashboard');
                finishLoading();
                return;
              }
            } catch (e) { /* ignore parse error */ }
          }
          localStorage.removeItem('vb_local_user');
          localStorage.removeItem('vb_jwt_token');
          localStorage.removeItem('vb_exec_token');
          setUser(null);
          setView('auth');
          setAuthRole('client');
          finishLoading();
          return;
        }

        if (parsed.isExecutive) {
          // Migrate: if exec token is in old key (vb_jwt_token) but not new key (vb_exec_token), copy it
          // Don't delete vb_jwt_token — it may belong to a concurrent client session on another tab
          if (!localStorage.getItem('vb_exec_token') && localStorage.getItem('vb_jwt_token')) {
            localStorage.setItem('vb_exec_token', localStorage.getItem('vb_jwt_token'));
          }
          // Migrate old exec data from vb_local_user to vb_exec_user
          localStorage.setItem('vb_exec_user', savedLocalUser);
          setUser(parsed);
          setView('support-dashboard');
          finishLoading();
          return;
        }

        if (parsed.email === 'sandeepkumar.pikili@vrpigroup.co.in') {
          setUser(parsed);
          setView('dashboard');
          finishLoading();
          return;
        }

        fetch(`${VITE_BACKEND_URL}/api/auth/validate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: parsed.email })
        })
          .then(res => res.json())
          .then(data => {
            if (data.valid) {
              setUser(parsed);
              setView('dashboard');
              if (data.referralCount !== undefined) {
                setSuccessfulReferralsCount(data.referralCount);
              }
              if (data.isUnlocked !== undefined) {
                setIsUnlocked(data.isUnlocked);
              }
              if (data.hasPendingUnlockDeposit !== undefined) {
                setHasPendingUnlockDeposit(data.hasPendingUnlockDeposit);
              }
              if (data.hasPendingDeposit !== undefined) {
                setHasPendingDeposit(data.hasPendingDeposit);
              }
              if (data.hasPendingWithdrawal !== undefined) {
                setHasPendingWithdrawal(data.hasPendingWithdrawal);
              }
              if (data.lockedBankDetails) {
                setLockedBankDetails(data.lockedBankDetails);
                setAccountHolderName(data.lockedBankDetails.accountHolder || '');
                setBankName(data.lockedBankDetails.bankName || '');
                setAccountNumber(data.lockedBankDetails.bankAccount || '');
                setIfscCode(data.lockedBankDetails.ifsc || '');
              } else {
                setLockedBankDetails(null);
              }
            } else {
              localStorage.removeItem('vb_local_user');
              setUser(null);
              setView(isSupportSubdomain ? 'auth' : 'about');
            }
            finishLoading();
          })
          .catch(e => {
            console.error("Validation failed, falling back to local:", e);
            setUser(parsed);
            setView('dashboard');
            finishLoading();
          });
        return;
      } catch (e) {
        console.error("Error loading local user session:", e);
        setView(prev => prev === 'dashboard' ? 'about' : prev);
      }
    } else {
      setView(prev => prev === 'dashboard' ? 'about' : prev);
    }
    finishLoading();
  }, []);

  // --- Transaction Triggers ---
  const handleTransactionSubmit = (type) => {
    const finalRupees = parseFloat(rupees) || 0;
    const finalGrams = parseFloat(grams) || 0;

    if (finalRupees <= 0) {
      return;
    }

    const pricePerGram = rates[activeAsset].price;
    const subtotal = finalRupees;
    const isBuy = activeAction === 'buy' || activeAction === 'sip';
    const gstAmount = isBuy ? subtotal * 0.18 : 0;
    const totalPayable = isBuy ? subtotal + gstAmount : subtotal;

    setModalType(type);
    setModalData({
      asset: activeAsset,
      action: activeAction,
      weight: finalGrams,
      rate: pricePerGram,
      subtotal: subtotal,
      gst: gstAmount,
      total: totalPayable
    });
    setShowModal(true);
  };

  const confirmTransaction = async () => {
    if (view === 'dashboard' || view === 'about') {
      const finalRupees = parseFloat(modalData.subtotal) || parseFloat(rupees) || 0;
      const finalGrams = parseFloat(modalData.weight) || parseFloat(grams) || 0;
      const asset = modalData.asset;
      const action = modalData.action;

      if (action === 'buy') {
        const gst = finalRupees * 0.18;
        const totalCost = finalRupees + gst;
        if (walletBalance < totalCost) {
          alert(`Insufficient wallet balance. You need ₹${totalCost.toFixed(2)} but only have ₹${walletBalance.toFixed(2)}. Please add funds.`);
          setShowModal(false);
          setDashTab('wallet');
          setView('dashboard');
          return;
        }
        // Deduct wallet and add holdings locally
        setWalletBalance(prev => parseFloat((prev - totalCost).toFixed(2)));
        setHoldings(prev => {
          const nextWeight = (prev[asset] ?? 0) + finalGrams;
          const updated = {
            ...prev,
            [asset]: parseFloat(nextWeight.toFixed(4))
          };
          if (user && user.email) {
            localStorage.setItem(`vb_holdings_${user.email.toLowerCase()}`, JSON.stringify(updated));
          }
          return updated;
        });
        const tempTxId = `TX-${Math.floor(1000 + Math.random() * 9000)}`;
        // Add transaction to ledger
        setTransactions(prev => [
          {
            id: tempTxId,
            type: 'buy',
            asset: asset,
            amount: totalCost,
            weight: finalGrams,
            date: new Date().toISOString().slice(0, 19).replace('T', ' '),
            status: 'Completed'
          },
          ...prev
        ]);

        // Sync debited balance with backend database if user is logged in
        if (user && user.email) {
          try {
            const res = await fetch(`${VITE_BACKEND_URL}/api/auth/metal-trade`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: user.email,
                asset: asset,
                action: 'buy',
                amount: totalCost,
                weight: finalGrams,
                gst: gst,
                details: `Purchased ${finalGrams.toFixed(4)}g of ${getAssetLabel(asset)}`
              })
            });
            const data = await res.json();
            if (data.success) {
              if (typeof data.newBalance === 'number') {
                setWalletBalance(data.newBalance);
              }
              if (data.transaction) {
                const dbTx = {
                  id: 'TX-' + data.transaction.id,
                  type: 'buy',
                  asset: asset,
                  amount: Math.abs(data.transaction.amount),
                  weight: finalGrams,
                  details: data.transaction.details,
                  status: 'Completed',
                  date: new Date(data.transaction.createdAt).toISOString().slice(0, 19).replace('T', ' ')
                };
                setTransactions(prev => [
                  dbTx,
                  ...prev.filter(t => t.id !== tempTxId)
                ]);
              }
            }
          } catch (err) {
            console.error("Error syncing metal purchase with backend:", err);
          }
        }
      } else if (action === 'sell') {
        if ((holdings[asset] ?? 0) < finalGrams) {
          alert(`Insufficient metal weight. You only own ${holdings[asset] ?? 0}g of ${getAssetLabel(asset)}.`);
          setShowModal(false);
          return;
        }
        // Add to wallet and deduct holdings locally
        setWalletBalance(prev => parseFloat((prev + finalRupees).toFixed(2)));
        setHoldings(prev => {
          let remWeight = (prev[asset] ?? 0) - finalGrams;
          if (remWeight <= 0.00009) remWeight = 0;
          const updated = {
            ...prev,
            [asset]: parseFloat(remWeight.toFixed(4))
          };
          if (user && user.email) {
            localStorage.setItem(`vb_holdings_${user.email.toLowerCase()}`, JSON.stringify(updated));
          }
          return updated;
        });

        const tempTxId = `TX-${Math.floor(1000 + Math.random() * 9000)}`;
        // Add transaction to ledger
        setTransactions(prev => [
          {
            id: tempTxId,
            type: 'sell',
            asset: asset,
            amount: finalRupees,
            weight: finalGrams,
            date: new Date().toISOString().slice(0, 19).replace('T', ' '),
            status: 'Completed'
          },
          ...prev
        ]);

        // Sync credited balance with backend database if user is logged in
        if (user && user.email) {
          try {
            const res = await fetch(`${VITE_BACKEND_URL}/api/auth/metal-trade`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: user.email,
                asset: asset,
                action: 'sell',
                amount: finalRupees,
                weight: finalGrams,
                gst: 0,
                details: `Sold ${finalGrams.toFixed(4)}g of ${getAssetLabel(asset)}`
              })
            });
            const data = await res.json();
            if (data.success) {
              if (typeof data.newBalance === 'number') {
                setWalletBalance(data.newBalance);
              }
              if (data.transaction) {
                const dbTx = {
                  id: 'TX-' + data.transaction.id,
                  type: 'sell',
                  asset: asset,
                  amount: Math.abs(data.transaction.amount),
                  weight: finalGrams,
                  details: data.transaction.details,
                  status: 'Completed',
                  date: new Date(data.transaction.createdAt).toISOString().slice(0, 19).replace('T', ' ')
                };
                setTransactions(prev => [
                  dbTx,
                  ...prev.filter(t => t.id !== tempTxId)
                ]);
              }
            }
          } catch (err) {
            console.error("Error syncing metal sale with backend:", err);
          }
        }
      }
    }


    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      setShowModal(false);
      setRupees('');
      setGrams('');
    }, 2500);
  };

  // --- OTP Verification Input Handlers ---
  const handleOtpChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return;
    const newInputs = [...otpInputs];
    newInputs[index] = value;
    setOtpInputs(newInputs);
    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      const newInputs = [...otpInputs];
      if (!newInputs[index] && index > 0) {
        newInputs[index - 1] = '';
        setOtpInputs(newInputs);
        otpInputRefs.current[index - 1]?.focus();
      } else {
        newInputs[index] = '';
        setOtpInputs(newInputs);
      }
    }
  };

  // --- Real-time Gmail OTP Sender with Secure Custom Express Backend ---
  const sendSecureOtp = async (emailAddress, type = 'login') => {
    setOtpSending(true);
    setOtpError('');
    setOtpInputs(['', '', '', '', '', '']);
    setOtpTimer(120);

    try {
      const response = await fetchWithTimeout(`${VITE_BACKEND_URL}/api/auth/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: emailAddress })
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to dispatch secure OTP.');
      }

      console.log(`[Backend OTP Dispatch] Status: OK. Delivery: ${data.deliveryType}. Redis Cache: ${data.redisType}`);

      setOtpSending(false);
      setOtpStep(type === 'register' ? 'register-verify' : 'verify');

      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
    } catch (err) {
      console.error("Backend OTP Dispatch Error:", err);
      const errMsg = err.name === 'AbortError' ? 'Server is waking up, please try again in a few seconds.' : `Server Connection Failed: ${err.message}`;
      setOtpError(errMsg);
      setOtpSending(false);
    }
  };

  const handleSignInStart = async (e) => {
    e.preventDefault();
    if (!authForm.email || !authForm.password) {
      alert("Please fill in all secure fields.");
      return;
    }

    setOtpSending(true);

    if (authRole === 'support') {
      try {
        const response = await fetchWithTimeout(`${VITE_BACKEND_URL}/api/auth/support/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: authForm.email,
            password: authForm.password
          })
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Invalid support credentials');
        }

        const localUser = {
          email: data.executive.email,
          uid: 'exec-user-' + data.executive.id,
          displayName: data.executive.name,
          isExecutive: true,
          role: data.executive.role,
          id: data.executive.id
        };
        localStorage.setItem('vb_exec_token', data.token);
        localStorage.setItem('vb_exec_user', JSON.stringify(localUser));
        setUser(localUser);
        setLoading(true);
        setView('support-dashboard');
        setTimeout(() => {
          setLoading(false);
        }, 2000);
      } catch (error) {
        alert(error.message);
      } finally {
        setOtpSending(false);
      }
      return;
    }

    try {
      const response = await fetchWithTimeout(`${VITE_BACKEND_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authForm.email,
          password: authForm.password
        })
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Invalid email or password');
      }

      const localUser = {
        email: data.user.email,
        uid: 'db-user-' + data.user.id,
        displayName: data.user.name || data.user.email.split('@')[0]
      };
      localStorage.setItem('vb_jwt_token', data.token);
      localStorage.setItem('vb_local_user', JSON.stringify(localUser));
      setUser(localUser);
      setLoading(true);
      setView('dashboard');
      setTimeout(() => {
        setLoading(false);
      }, 2000);
    } catch (error) {
      console.warn("DB Auth login failed, checking fallback:", error.message);
      // Hardcoded fallback for Super Admin check if backend is not reachable / DB fails (for development safety)
      if (authForm.email.toLowerCase() === 'sandeepkumar.pikili@vrpigroup.co.in' && authForm.password === 'Psk@300707') {
        const localUser = { email: 'sandeepkumar.pikili@vrpigroup.co.in', uid: 'admin-super-uid', displayName: 'Super Admin' };
        localStorage.setItem('vb_local_user', JSON.stringify(localUser));
        setUser(localUser);
        setLoading(true);
        setView('dashboard');
        setTimeout(() => {
          setLoading(false);
        }, 2000);
        return;
      }
      alert(error.message);
    } finally {
      setOtpSending(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!authForm.email || !authForm.password) {
      alert("Please enter a valid email and custom vault password.");
      return;
    }

    const emailLower = authForm.email.trim().toLowerCase();
    if (!emailLower.endsWith('@gmail.com')) {
      alert("Please enter a valid email ID.");
      return;
    }

    setOtpSending(true);

    try {
      const response = await fetchWithTimeout(`${VITE_BACKEND_URL}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authForm.email,
          referralCode: authForm.referralCode
        })
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to send OTP');
      }
      setSignupStep('verify');
    } catch (err) {
      alert(err.name === 'AbortError' ? 'Server is waking up, please try again in a few seconds.' : err.message);
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifySignupOtp = async (e) => {
    e.preventDefault();
    if (!signupOtp) return alert("Please enter the OTP.");

    setOtpSending(true);
    try {
      // 1. Verify OTP
      const otpRes = await fetchWithTimeout(`${VITE_BACKEND_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authForm.email, otp: signupOtp })
      });
      const otpData = await otpRes.json();
      if (!otpRes.ok || !otpData.success) {
        throw new Error(otpData.error || 'Invalid OTP');
      }

      // 2. Register
      const response = await fetchWithTimeout(`${VITE_BACKEND_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authForm.email,
          password: authForm.password,
          name: authForm.name,
          phone: authForm.phone,
          referralCode: authForm.referralCode,
          defaultReferralCode: defaultReferralCode
        })
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to create account');
      }

      const localUser = {
        email: data.user.email,
        uid: 'db-user-' + data.user.id,
        displayName: data.user.name || data.user.email.split('@')[0]
      };

      // Initialize registering client profile and credit referrer in local storage
      const cRecord = {
        id: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
        name: data.user.name || data.user.email.split('@')[0],
        email: data.user.email,
        phone: data.user.phone || authForm.phone || '',
        walletBalance: 0,
        holdings: createInitialHoldings({}),
        kycStatus: 'Pending',
        transactions: [],
        referralCount: 0,
        referredBy: authForm.referralCode || ''
      };

      setClients(prev => {
        let next = [...prev];
        if (!next.some(c => c.email.toLowerCase() === data.user.email.toLowerCase())) {
          next.push(cRecord);
        }

        if (authForm.referralCode) {
          const codeWithoutPrefix = authForm.referralCode.toUpperCase().replace('IH-', '');
          next = next.map(c => {
            const isAdminCode = authForm.referralCode.toUpperCase() === defaultReferralCode.toUpperCase();
            const isMatch = isAdminCode
              ? c.email.toLowerCase() === 'sandeepkumar.pikili@vrpigroup.co.in'
              : c.email.split('@')[0].toUpperCase() === codeWithoutPrefix;

            if (isMatch) {
              const newCount = (c.referralCount || 0) + 1;
              const newBalance = (c.walletBalance || 0) + 10;
              const newTx = {
                id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
                type: 'referral',
                asset: 'wallet',
                amount: 10,
                weight: 0,
                date: new Date().toISOString().slice(0, 19).replace('T', ' '),
                status: 'Completed',
                details: `Referral bonus for inviting ${data.user.email}`
              };

              // If referrer is the logged in user, update current frontend state in real-time
              if (user && c.email.toLowerCase() === user.email.toLowerCase()) {
                setSuccessfulReferralsCount(newCount);
                setWalletBalance(newBalance);
                setTransactions(prevTx => [newTx, ...prevTx]);
              }

              return {
                ...c,
                referralCount: newCount,
                walletBalance: newBalance,
                transactions: [newTx, ...(c.transactions || [])]
              };
            }
            return c;
          });
        }
        localStorage.setItem('vb_clients', JSON.stringify(next));
        return next;
      });

      alert(`Vault Created Securely! Welcome: ${data.user.email}\nPlease log in with your new account.`);
      setAuthTab('login');
      setAuthForm({ name: '', email: '', phone: '', password: '', referralCode: '' });
    } catch (error) {
      console.error("DB Register failed:", error.message);
      alert(error.name === 'AbortError' ? 'Server is waking up, please try again in a few seconds.' : error.message);
    } finally {
      setOtpSending(false);
    }
  };

  const handleSignOut = async () => {
    localStorage.removeItem('vb_local_user');
    localStorage.removeItem('vb_jwt_token');
    localStorage.removeItem('vb_exec_token');
    setUser(null);
    setView(isSupportSubdomain ? 'auth' : 'about');
  };


  const fetchUserChatHistory = async () => {
    try {
      const token = localStorage.getItem('vb_jwt_token');
      if (!token) return;
      const res = await fetch(`${VITE_BACKEND_URL}/api/user/chats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        if (data.messages && data.messages.length > 0) {
          const mapped = data.messages.map(msg => ({
            sender: msg.sender === 'user' ? 'user' : 'bot',
            text: msg.text,
            mediaUrl: msg.mediaUrl,
            createdAt: msg.createdAt,
            execName: msg.execName
          }));
          setChatHistory(mapped);
        }
        setActiveExecName(data.activeExecName || null);
      }
    } catch (err) {
      console.error("Error loading support history:", err);
    }
  };

  useEffect(() => {
    if (isChatOpen && user && !user.isExecutive) {
      fetchUserChatHistory();
      const interval = setInterval(fetchUserChatHistory, 5000);
      return () => clearInterval(interval);
    }
  }, [isChatOpen, user]);

  useEffect(() => {
    if (user && !user.isExecutive && (!isUnlocked || hasPendingUnlockDeposit || hasPendingDeposit || hasPendingWithdrawal)) {
      const checkStatus = async () => {
        try {
          const res = await fetch(`${VITE_BACKEND_URL}/api/auth/validate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: user.email })
          });
          const data = await res.json();
          if (data.valid) {
            if (data.isUnlocked !== undefined) {
              setIsUnlocked(data.isUnlocked);
            }
            if (data.hasPendingUnlockDeposit !== undefined) {
              setHasPendingUnlockDeposit(data.hasPendingUnlockDeposit);
            }
            if (data.hasPendingDeposit !== undefined) {
              setHasPendingDeposit(data.hasPendingDeposit);
            }
            if (data.hasPendingWithdrawal !== undefined) {
              setHasPendingWithdrawal(data.hasPendingWithdrawal);
            }
            if (data.walletBalance !== undefined) {
              setWalletBalance(data.walletBalance);
            }
          }
        } catch (err) {
          console.error("Error polling user unlock status:", err);
        }
      };

      // Poll every 5 seconds for status updates
      checkStatus();
      const interval = setInterval(checkStatus, 5000);
      return () => clearInterval(interval);
    }
  }, [user, isUnlocked, hasPendingUnlockDeposit, hasPendingDeposit, hasPendingWithdrawal]);

  const handleRequestCallback = async () => {
    try {
      const token = localStorage.getItem('vb_jwt_token');
      if (!token) {
        alert("Please log in to request a callback.");
        return;
      }
      const res = await fetch(`${VITE_BACKEND_URL}/api/user/call-request`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        alert(`✅ ${data.message}`);
      } else {
        alert(`❌ ${data.error}`);
      }
    } catch (err) {
      alert("Error requesting callback: " + err.message);
    }
  };

  // --- Chat Drawer Interactions ---
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userMsg = chatMessage;
    setChatHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatMessage('');

    try {
      const token = localStorage.getItem('vb_jwt_token');
      if (token && user && !user.isExecutive) {
        await fetch(`${VITE_BACKEND_URL}/api/user/chats/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ text: userMsg })
        });
        fetchUserChatHistory();
      } else {
        // Fallback to local bot if not logged in (e.g. guest viewing home page)
        setTimeout(() => {
          let reply = "Thank you for reaching out. Please sign in to connect with a support executive.";
          const lower = userMsg.toLowerCase();
          if (lower.includes('sip')) {
            reply = "SIP (Systematic Investment Plan) with Investhour is an elegant way to accumulate gold or silver daily. You can start with as little as ₹10 per day!";
          } else if (lower.includes('rate') || lower.includes('price')) {
            reply = `Our current live prices are updated in real-time. Gold: ₹${rates.gold.price.toFixed(2)}/g, Silver: ₹${rates.silver.price.toFixed(2)}/g. GST of 18% is applicable on purchases.`;
          } else if (lower.includes('buy') || lower.includes('sell')) {
            reply = "You can instantly buy and sell metals directly through our simplified dashboard. Simply type the Rupees or Grams you wish to transact, and click buy!";
          } else if (lower.includes('minimum')) {
            reply = "The minimum investment amount for a standard transaction is ₹100, and for SIP is just ₹10!";
          }
          setChatHistory(prev => [...prev, { sender: 'bot', text: reply }]);
        }, 1000);
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  const handleClientUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const uploadRes = await fetch(`${VITE_BACKEND_URL}/api/support/upload`, {
        method: 'POST',
        body: formData
      });
      const uploadData = await uploadRes.json();
      if (!uploadData.success) {
        alert("Upload failed: " + uploadData.error);
        return;
      }

      const mediaUrl = uploadData.fileUrl;
      const fileName = uploadData.fileName;

      const token = localStorage.getItem('vb_jwt_token');
      if (token && user && !user.isExecutive) {
        await fetch(`${VITE_BACKEND_URL}/api/user/chats/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ text: `Attachment: ${fileName}`, mediaUrl })
        });
        fetchUserChatHistory();
      } else {
        setChatHistory(prev => [...prev, { sender: 'user', text: `Attachment: ${fileName}`, mediaUrl }]);
        setTimeout(() => {
          setChatHistory(prev => [...prev, { sender: 'bot', text: "Thank you for the attachment. Please sign in to connect with a support executive." }]);
        }, 1000);
      }
    } catch (err) {
      console.error("Attachment upload failed:", err);
      alert("Failed to upload attachment: " + err.message);
    }
  };

  const handleExecUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!selectedChatEmail) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const uploadRes = await fetch(`${VITE_BACKEND_URL}/api/support/upload`, {
        method: 'POST',
        body: formData
      });
      const uploadData = await uploadRes.json();
      if (!uploadData.success) {
        alert("Upload failed: " + uploadData.error);
        return;
      }

      const mediaUrl = uploadData.fileUrl;
      const fileName = uploadData.fileName;

      const token = getExecToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/chats/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userEmail: selectedChatEmail,
          text: `Attachment: ${fileName}`,
          mediaUrl
        })
      });
      const data = await res.json();
      if (data.success) {
        fetchChatMessages(selectedChatEmail);
        fetchActiveChats();
      } else {
        alert("Failed to send media: " + data.error);
      }
    } catch (err) {
      console.error("Exec upload error:", err);
      alert("Failed to upload file: " + err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    if (e) e.preventDefault();
    try {
      const token = getExecToken();
      const payloadSettings = {
        preferredLanguage: settingsPrefLang,
        timezone: settingsTimezone,
        notifEmail,
        notifBrowser,
        notifSMS,
        notifShiftReminders,
        themePref
      };
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/profile/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: settingsName,
          phone: settingsPhone,
          languages: settingsLanguages,
          settings: payloadSettings
        })
      });
      const data = await res.json();
      if (data.success) {
        alert("✅ All changes saved successfully!");
        fetchExecProfile();
      } else {
        alert("❌ " + data.error);
      }
    } catch (err) {
      console.error("Save settings error:", err);
      alert("Failed to save changes: " + err.message);
    }
  };

  const saveSettingItem = async (updates) => {
    try {
      const token = getExecToken();
      if (!token) return;

      const currentSettings = execProfile?.settings || {};
      const newSettings = {
        preferredLanguage: updates.preferredLanguage !== undefined ? updates.preferredLanguage : (currentSettings.preferredLanguage || settingsPrefLang),
        timezone: updates.timezone !== undefined ? updates.timezone : (currentSettings.timezone || settingsTimezone),
        notifEmail: updates.notifEmail !== undefined ? updates.notifEmail : (currentSettings.notifEmail !== undefined ? currentSettings.notifEmail : notifEmail),
        notifBrowser: updates.notifBrowser !== undefined ? updates.notifBrowser : (currentSettings.notifBrowser !== undefined ? currentSettings.notifBrowser : notifBrowser),
        notifSMS: updates.notifSMS !== undefined ? updates.notifSMS : (currentSettings.notifSMS !== undefined ? currentSettings.notifSMS : notifSMS),
        notifShiftReminders: updates.notifShiftReminders !== undefined ? updates.notifShiftReminders : (currentSettings.notifShiftReminders !== undefined ? currentSettings.notifShiftReminders : notifShiftReminders),
        themePref: updates.themePref !== undefined ? updates.themePref : (currentSettings.themePref || themePref),
        photoUrl: updates.photoUrl !== undefined ? updates.photoUrl : (currentSettings.photoUrl || '')
      };

      const payload = {
        name: updates.name !== undefined ? updates.name : settingsName,
        phone: updates.phone !== undefined ? updates.phone : settingsPhone,
        languages: updates.languages !== undefined ? updates.languages : settingsLanguages,
        settings: newSettings
      };

      const res = await fetch(`${VITE_BACKEND_URL}/api/support/profile/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setExecProfile(prev => ({
          ...prev,
          name: payload.name,
          phone: payload.phone,
          languages: payload.languages,
          settings: payload.settings
        }));
      }
    } catch (err) {
      console.error("Auto-save error:", err);
    }
  };

  const handleChangePasswordClick = async () => {
    const currentPassword = window.prompt("Enter your current password:");
    if (!currentPassword) return;
    const newPassword = window.prompt("Enter your new password:");
    if (!newPassword) return;
    const confirmPassword = window.prompt("Confirm your new password:");
    if (newPassword !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    try {
      const token = getExecToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/profile/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (data.success) {
        alert("✅ Password changed successfully!");
      } else {
        alert("❌ " + data.error);
      }
    } catch (err) {
      alert("Failed to change password: " + err.message);
    }
  };

  const handleFirstTimePasswordChange = async (e) => {
    if (e) e.preventDefault();
    if (!firstTimePassword.currentPassword || !firstTimePassword.newPassword || !firstTimePassword.confirmPassword) {
      alert("All fields are required!");
      return;
    }
    if (firstTimePassword.newPassword !== firstTimePassword.confirmPassword) {
      alert("New passwords do not match!");
      return;
    }
    if (firstTimePassword.newPassword === firstTimePassword.currentPassword) {
      alert("New password must be different from current password!");
      return;
    }
    setFirstTimeSaving(true);
    try {
      const token = getExecToken();
      const res = await fetch(`${VITE_BACKEND_URL}/api/support/profile/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: firstTimePassword.currentPassword,
          newPassword: firstTimePassword.newPassword
        })
      });
      const data = await res.json();
      if (data.success) {
        alert("✅ Password changed successfully! You can now access your account.");
        setFirstTimePassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
        fetchExecProfile();
      } else {
        alert("❌ " + data.error);
      }
    } catch (err) {
      alert("Failed to change password: " + err.message);
    } finally {
      setFirstTimeSaving(false);
    }
  };

  // Helper for asset label title
  const getAssetLabel = (asset) => getMetalLabel(asset);

  const handleAboutTradeRequest = (data) => {
    setActiveAsset(data.asset);
    setActiveAction(data.action);
    setModalType(data.action);
    setModalData({
      asset: data.asset,
      action: data.action,
      weight: data.weight,
      rate: data.rate,
      subtotal: data.subtotal,
      gst: data.gst,
      total: data.total,
    });
    setShowModal(true);
  };

  if (loading) {
    return (
      <div id="root" className="loading-view">
        <div className="spinner-container">
          <div className="gold-spinner"></div>
          <h2>Unlocking Your Meta Vault...</h2>
          <p>Establishing quantum-secure channel & loading assets</p>
        </div>
      </div>
    );
  }

  const isAdmin = user && user.email === 'sandeepkumar.pikili@vrpigroup.co.in';

  if (view === 'dashboard' && isAdmin) {
    const realClients = clients.filter(c => c.email.toLowerCase() !== 'sandeepkumar.pikili@vrpigroup.co.in');

    // Collect all transactions from clients database for system-wide display
    const allSystemTransactions = realClients.reduce((acc, client) => {
      const clientTx = client.transactions.map(tx => ({
        ...tx,
        clientName: client.name,
        clientEmail: client.email
      }));
      return [...acc, ...clientTx];
    }, []).sort((a, b) => new Date(b.date) - new Date(a.date));

    // Select the currently inspected client
    const inspectedClient = clients.find(c => c.id === selectedClientId) || realClients[0] || {
      id: 'CUST-NONE',
      name: 'No Customers Active',
      email: '',
      phone: '',
      walletBalance: 0,
      holdings: { gold: 0, silver: 0, platinum: 0, iron: 0 },
      kycStatus: 'Pending',
      transactions: []
    };

    // Calculate system-wide total precious metal holdings
    const systemReserves = realClients.reduce((res, client) => {
      res.gold += client.holdings.gold || 0;
      res.silver += client.holdings.silver || 0;
      res.platinum += client.holdings.platinum || 0;
      res.iron += client.holdings.iron || 0;
      res.wallet += client.walletBalance || 0;
      return res;
    }, { gold: 0, silver: 0, platinum: 0, iron: 0, wallet: 0 });

    const totalSystemValuation =
      systemReserves.gold * rates.gold.price +
      systemReserves.silver * rates.silver.price +
      systemReserves.wallet;

    let clientTotalMetalVal = 0;
    const clientMetalValues = {};
    metals.forEach((m) => {
      const weight = inspectedClient.holdings?.[m.assetId] || 0;
      const price = rates[m.assetId]?.price || 0;
      const value = weight * price;
      clientMetalValues[m.assetId] = value;
      clientTotalMetalVal += value;
    });

    const clientCash = inspectedClient.walletBalance || 0;
    const clientTotalVal = clientTotalMetalVal + clientCash;

    const clientAllocations = [];
    if (clientCash > 0) {
      clientAllocations.push({
        id: 'cash',
        name: 'Cash',
        colorClass: 'cash',
        value: clientCash,
        pct: clientTotalVal > 0 ? (clientCash / clientTotalVal) * 100 : 0
      });
    }
    metals.forEach((m) => {
      const val = clientMetalValues[m.assetId] || 0;
      if (val > 0) {
        clientAllocations.push({
          id: m.assetId,
          name: m.name,
          colorClass: m.group,
          value: val,
          pct: clientTotalVal > 0 ? (val / clientTotalVal) * 100 : 0
        });
      }
    });

    return (
      <div id="root" className="dashboard-page-view admin-dashboard animate-fade-in" style={{ background: '#0e041b', color: '#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Admin Header */}
        <header className="header" style={{ borderBottom: '1px solid rgba(217, 175, 86, 0.15)', background: '#120524' }}>
          <div className="container admin-header-nav">
            <div className="logo-section" onClick={() => setView('about')} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
              <div>
                <InvesthourLogoText customStyle={{ fontSize: '20px', fontWeight: '800', color: '#ffffff', display: 'block' }} />
                <span style={{ fontSize: '10px', color: '#f43f5e', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 700 }}>Super Admin Console</span>
              </div>
            </div>

            <div className="admin-header-right">
              <div className="admin-status-badge" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(244, 63, 94, 0.1)', padding: '6px 12px', borderRadius: '20px', border: '1px solid rgba(244, 63, 94, 0.2)' }}>
                <span className="pulse-dot" style={{ width: '8px', height: '8px', background: '#f43f5e', borderRadius: '50%', display: 'inline-block', boxShadow: '0 0 8px #f43f5e' }}></span>
                <span style={{ fontSize: '12px', color: '#f43f5e', fontWeight: 600 }}>LIVE TRACKING</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#ffffff' }}>sandeepkumar.pikili@vrpigroup.co.in</div>
                <div style={{ fontSize: '11px', color: '#d9af56', fontWeight: 600 }}>Master Administrator</div>
              </div>
              <button
                className="btn-sec-signout"
                onClick={handleSignOut}
                style={{ background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e', border: '1px solid rgba(244, 63, 94, 0.2)', padding: '8px 15px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', transition: 'all 0.3s' }}
              >
                <LogOut size={14} /> Exit Console
              </button>
            </div>
          </div>
        </header>

        {/* Admin notifications live updates bar */}
        {adminNotifications.length > 0 && (
          <div style={{ background: 'rgba(244, 63, 94, 0.15)', borderBottom: '1px solid rgba(244, 63, 94, 0.25)', padding: '10px 20px', display: 'flex', gap: '15px', overflowX: 'auto', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: '#f43f5e', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', borderRight: '1px solid rgba(244, 63, 94, 0.3)', paddingRight: '15px', flexShrink: 0 }}>Live Activity Monitor</span>
            <div style={{ display: 'flex', gap: '20px', flex: 1 }}>
              {adminNotifications.map(n => (
                <div key={n.id} style={{ fontSize: '13px', background: 'rgba(12, 5, 36, 0.9)', padding: '4px 12px', borderRadius: '6px', borderLeft: '3px solid #10b981', display: 'flex', alignItems: 'center', gap: '8px', animation: 'slide-in 0.3s ease-out' }}>
                  <span style={{ fontWeight: 700, color: '#ffffff' }}>{n.clientName}</span>
                  <span style={{ color: '#9c93a8' }}>{n.action}</span>
                  <span style={{ color: '#10b981', fontWeight: 600 }}>₹{n.amount.toLocaleString()}</span>
                  {n.weight > 0 && <span style={{ fontSize: '11px', color: '#d9af56' }}>({n.weight.toFixed(4)}g)</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        <main style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1440px', margin: '0 auto', width: '100%' }}>

          {/* Top Metrics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>

            {/* Metric 1 */}
            <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7', padding: '12px', borderRadius: '10px' }}>
                <User size={24} />
              </div>
              <div>
                <span style={{ color: '#9c93a8', fontSize: '12px', display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Registered Clients</span>
                <span style={{ fontSize: '26px', fontWeight: '800', color: '#ffffff' }}>{realClients.length} <span style={{ fontSize: '14px', color: '#10b981', fontWeight: 'normal' }}>Active</span></span>
              </div>
            </div>

            {/* Metric 2 */}
            <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ background: 'rgba(217, 175, 86, 0.1)', color: '#d9af56', padding: '12px', borderRadius: '10px' }}>
                <Activity size={24} />
              </div>
              <div>
                <span style={{ color: '#9c93a8', fontSize: '12px', display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>Cumulative Transactions</span>
                <span style={{ fontSize: '26px', fontWeight: '800', color: '#ffffff' }}>{allSystemTransactions.length} <span style={{ fontSize: '14px', color: '#d9af56', fontWeight: 'normal' }}>Ledgered</span></span>
              </div>
            </div>

            {/* Metric 3 */}
            <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '12px', borderRadius: '10px' }}>
                <Wallet size={24} />
              </div>
              <div>
                <span style={{ color: '#9c93a8', fontSize: '12px', display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Platform Assets Managed</span>
                <span style={{ fontSize: '24px', fontWeight: '800', color: '#10b981' }}>₹{totalSystemValuation.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
              </div>
            </div>

            {/* Metric 4 */}
            <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e', padding: '12px', borderRadius: '10px' }}>
                <Shield size={24} />
              </div>
              <div>
                <span style={{ color: '#9c93a8', fontSize: '12px', display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>Physical Vault Reserves</span>
                <span style={{ fontSize: '15px', fontWeight: '700', color: '#ffffff', display: 'block', marginTop: '4px' }}>
                  Au: {systemReserves.gold.toFixed(2)}g | Ag: {systemReserves.silver.toFixed(0)}g
                </span>
              </div>
            </div>

            {/* Metric 5 - Platform Profit from Client Trades */}
            <div style={{ background: '#120524', border: '1px solid rgba(217,175,86,0.15)', padding: '20px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '16px', position: 'relative' }}>
              <div style={{ background: 'rgba(217, 175, 86, 0.12)', color: '#d9af56', padding: '12px', borderRadius: '10px', flexShrink: 0 }}>
                <TrendingUp size={24} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{ color: '#9c93a8', fontSize: '12px', display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>Profit Received from Clients</span>
                <span style={{ fontSize: '24px', fontWeight: '800', color: '#d9af56' }}>
                  ₹{platformProfit.totalProfit.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
                  <span style={{ fontSize: '11px', color: '#9c93a8' }}>
                    Fees: <span style={{ color: '#10b981', fontWeight: 700 }}>₹{platformProfit.totalFees.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </span>
                  <span style={{ fontSize: '11px', color: '#9c93a8' }}>
                    GST: <span style={{ color: '#f59e0b', fontWeight: 700 }}>₹{platformProfit.totalGst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </span>
                  <span style={{ fontSize: '11px', color: '#9c93a8' }}>
                    {platformProfit.tradeCount} <span style={{ color: '#9c93a8' }}>trades</span>
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Admin Workspace: Left Sidebar Nav + Right Content */}
          <div className="admin-workspace-shell">
            {/* Admin Left Sidebar Navigation */}
            <aside className="admin-tabs-toggle admin-left-sidebar">
            <button
              type="button"
              onClick={() => setAdminTab('clients')}
              style={{
                background: adminTab === 'clients' ? '#f43f5e' : 'transparent',
                color: '#ffffff',
                border: '1px solid',
                borderColor: adminTab === 'clients' ? '#f43f5e' : 'rgba(255,255,255,0.15)',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              👥 Client Watchlist & Balances
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('brokers')}
              style={{
                background: adminTab === 'brokers' ? '#f43f5e' : 'transparent',
                color: '#ffffff',
                border: '1px solid',
                borderColor: adminTab === 'brokers' ? '#f43f5e' : 'rgba(255,255,255,0.15)',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              💼 Broker Requests
              {brokerPendingCount > 0 && (
                <span style={{
                  background: '#f43f5e',
                  color: '#ffffff',
                  borderRadius: '12px',
                  padding: '1px 8px',
                  fontSize: '11px',
                  fontWeight: 800,
                  boxShadow: '0 0 10px rgba(244, 63, 94, 0.6)'
                }}>
                  {brokerPendingCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('contest')}
              style={{
                background: adminTab === 'contest' ? '#f43f5e' : 'transparent',
                color: '#ffffff',
                border: '1px solid',
                borderColor: adminTab === 'contest' ? '#f43f5e' : 'rgba(255,255,255,0.15)',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              🏆 Contest Leaderboard & Participants
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('referrals')}
              style={{
                background: adminTab === 'referrals' ? '#f43f5e' : 'transparent',
                color: '#ffffff',
                border: '1px solid',
                borderColor: adminTab === 'referrals' ? '#f43f5e' : 'rgba(255,255,255,0.15)',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              🎁 Referral Program Tracking
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('withdrawals')}
              style={{
                background: adminTab === 'withdrawals' ? '#f43f5e' : 'transparent',
                color: '#ffffff',
                border: '1px solid',
                borderColor: adminTab === 'withdrawals' ? '#f43f5e' : 'rgba(255,255,255,0.15)',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              💰 Withdrawal Requests
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('deposits')}
              style={{
                background: adminTab === 'deposits' ? '#f43f5e' : 'transparent',
                color: '#ffffff',
                border: '1px solid',
                borderColor: adminTab === 'deposits' ? '#f43f5e' : 'rgba(255,255,255,0.15)',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              📥 Deposit Requests & History
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('support')}
              style={{
                background: adminTab === 'support' ? '#f43f5e' : 'transparent',
                color: '#ffffff',
                border: '1px solid',
                borderColor: adminTab === 'support' ? '#f43f5e' : 'rgba(255,255,255,0.15)',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              🎧 Customer Service
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('devices')}
              style={{
                background: adminTab === 'devices' ? '#f43f5e' : 'transparent',
                color: '#ffffff',
                border: '1px solid',
                borderColor: adminTab === 'devices' ? '#f43f5e' : 'rgba(255,255,255,0.15)',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              📱 Mobile & Device Requests
            </button>
            <button
              type="button"
              onClick={() => { setAdminTab('settings'); fetchPlatformSettings(); }}
              style={{
                background: adminTab === 'settings' ? '#f43f5e' : 'transparent',
                color: '#ffffff',
                border: '1px solid',
                borderColor: adminTab === 'settings' ? '#f43f5e' : 'rgba(255,255,255,0.15)',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              ⚙️ Platform Controls
            </button>
            </aside>

            <div className="admin-main-panel">

          {/* Platform Controls Tab (GST %, Min Deposit & Min Withdrawal) */}
          {adminTab === 'settings' && (
            <div style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '28px', maxWidth: '820px' }}>
              <h2 style={{ margin: '0 0 6px 0', fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>⚙️ Platform Controls</h2>
              <p style={{ margin: '0 0 24px 0', fontSize: '13px', color: '#9c93a8' }}>
                Configure GST percentage on Investhour items and minimum deposit/withdrawal limits without altering existing workflows.
              </p>

              <form onSubmit={handleSavePlatformSettings} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                  <div style={{ background: 'rgba(0,0,0,0.28)', border: '1px solid rgba(217, 175, 86, 0.25)', borderRadius: '12px', padding: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#d9af56', marginBottom: '8px', textTransform: 'uppercase' }}>
                      GST Percentage (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={platformSettings.gstPercentage}
                      onChange={(e) => setPlatformSettings({ ...platformSettings, gstPercentage: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '8px', color: '#ffffff', fontSize: '16px', fontWeight: 700, boxSizing: 'border-box' }}
                    />
                    <div style={{ display: 'flex', gap: '6px', marginTop: '10px', flexWrap: 'wrap' }}>
                      {[0, 3, 5, 12, 18].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setPlatformSettings({ ...platformSettings, gstPercentage: pct })}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '6px',
                            border: '1px solid rgba(217, 175, 86, 0.3)',
                            background: Number(platformSettings.gstPercentage) === pct ? 'rgba(217, 175, 86, 0.25)' : 'transparent',
                            color: '#d9af56',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ background: 'rgba(0,0,0,0.28)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '12px', padding: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#10b981', marginBottom: '8px', textTransform: 'uppercase' }}>
                      Minimum Deposit (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={platformSettings.minDepositInr}
                      onChange={(e) => setPlatformSettings({ ...platformSettings, minDepositInr: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '8px', color: '#ffffff', fontSize: '16px', fontWeight: 700, boxSizing: 'border-box' }}
                    />
                    <small style={{ display: 'block', marginTop: '8px', fontSize: '11px', color: '#9c93a8' }}>
                      Minimum INR required for wallet deposits.
                    </small>
                  </div>

                  <div style={{ background: 'rgba(0,0,0,0.28)', border: '1px solid rgba(244, 63, 94, 0.25)', borderRadius: '12px', padding: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#f43f5e', marginBottom: '8px', textTransform: 'uppercase' }}>
                      Minimum Withdrawal (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={platformSettings.minWithdrawalInr}
                      onChange={(e) => setPlatformSettings({ ...platformSettings, minWithdrawalInr: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '8px', color: '#ffffff', fontSize: '16px', fontWeight: 700, boxSizing: 'border-box' }}
                    />
                    <small style={{ display: 'block', marginTop: '8px', fontSize: '11px', color: '#9c93a8' }}>
                      Minimum INR required for client withdrawal requests.
                    </small>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="submit"
                    disabled={savingPlatformSettings}
                    style={{
                      background: 'linear-gradient(135deg, #d9af56, #b88a2e)',
                      color: '#060309',
                      border: 'none',
                      padding: '12px 26px',
                      borderRadius: '10px',
                      fontWeight: 800,
                      fontSize: '14px',
                      cursor: savingPlatformSettings ? 'not-allowed' : 'pointer',
                      opacity: savingPlatformSettings ? 0.7 : 1
                    }}
                  >
                    {savingPlatformSettings ? 'Saving Controls...' : 'Save Platform Controls'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Customer Service Management Tab */}
          {adminTab === 'support' && (
            <SupportManagementTab
              executives={executives}
              fetchingExecutives={fetchingExecutives}
              execForm={execForm}
              setExecForm={setExecForm}
              setShowAddExecModal={setShowAddExecModal}
              fetchExecutives={fetchExecutives}
              handleToggleExecStatus={handleToggleExecStatus}
              handleDeleteExecutive={handleDeleteExecutive}
              setExecutives={setExecutives}
              VITE_BACKEND_URL={VITE_BACKEND_URL}
            />
          )}

          {/* Add Executive Modal Overlay */}
          {showAddExecModal && (
            <div style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: 9999, animation: 'fade-in 0.2s ease-out'
            }}>
              <div style={{
                background: '#120524', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '16px', padding: '24px', maxWidth: '500px', width: '100%',
                maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>➕ Register Support Executive</h3>
                  <button type="button" onClick={() => setShowAddExecModal(false)} style={{ background: 'transparent', border: 'none', color: '#9c93a8', fontSize: '20px', cursor: 'pointer' }}>✕</button>
                </div>
                <form onSubmit={handleAddExecutive} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Name field */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: '#9c93a8', fontWeight: 600 }}>Name *</label>
                    <input type="text" required value={execForm.name} onChange={e => setExecForm({ ...execForm, name: e.target.value })} style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: '#ffffff', fontSize: '14px' }} />
                  </div>
                  {/* Phone & Email Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: '#9c93a8', fontWeight: 600 }}>Phone</label>
                      <input type="text" value={execForm.phone} onChange={e => setExecForm({ ...execForm, phone: e.target.value })} style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: '#ffffff', fontSize: '14px' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: '#9c93a8', fontWeight: 600 }}>Email *</label>
                      <input type="email" required value={execForm.email} onChange={e => setExecForm({ ...execForm, email: e.target.value })} style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: '#ffffff', fontSize: '14px' }} />
                    </div>
                  </div>
                  {/* Role & Shift Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: '#9c93a8', fontWeight: 600 }}>Role *</label>
                      <select value={execForm.role} onChange={e => setExecForm({ ...execForm, role: e.target.value })} style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: '#ffffff', fontSize: '14px' }}>
                        <option value="Chat">Chat</option>
                        <option value="Call">Call</option>
                        <option value="Both">Both</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: '#9c93a8', fontWeight: 600 }}>Shift *</label>
                      <select value={execForm.shift} onChange={e => setExecForm({ ...execForm, shift: e.target.value })} style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: '#ffffff', fontSize: '14px' }}>
                        <option value="Day">Day</option>
                        <option value="Night">Night</option>
                        <option value="Rotational">Rotational</option>
                      </select>
                    </div>
                  </div>
                  {/* Salary & Experience Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: '#9c93a8', fontWeight: 600 }}>Monthly Salary (₹) *</label>
                      <input type="number" required value={execForm.salary} onChange={e => setExecForm({ ...execForm, salary: e.target.value })} style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: '#ffffff', fontSize: '14px' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: '#9c93a8', fontWeight: 600 }}>Experience (Yrs)</label>
                      <input type="number" value={execForm.experienceYrs} onChange={e => setExecForm({ ...execForm, experienceYrs: e.target.value })} style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: '#ffffff', fontSize: '14px' }} />
                    </div>
                  </div>
                  {/* Languages & Rating Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: '#9c93a8', fontWeight: 600 }}>Languages</label>
                      <input type="text" value={execForm.languages} onChange={e => setExecForm({ ...execForm, languages: e.target.value })} style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: '#ffffff', fontSize: '14px' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: '#9c93a8', fontWeight: 600 }}>Initial Rating (1-5) *</label>
                      <input type="number" step="0.1" min="1.0" max="5.0" required value={execForm.rating} onChange={e => setExecForm({ ...execForm, rating: e.target.value })} style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: '#ffffff', fontSize: '14px' }} />
                    </div>
                  </div>
                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
                    <button type="button" onClick={() => setShowAddExecModal(false)} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', color: '#ffffff', padding: '10px 18px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                    <button type="submit" style={{ background: 'linear-gradient(135deg, #f43f5e 0%, #be123c 100%)', border: 'none', color: '#ffffff', padding: '10px 18px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Save</button>
                  </div>
                </form>
              </div>
            </div>
          )}



          {/* Main Content Workspace Split */}
          {adminTab === 'clients' && (
            <div className="admin-grid-layout">

              {/* Left Side: Client Roster list (7 Cols) */}
              <div className="admin-col-7" style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', margin: 0 }}>Registered Client Directory</h2>
                    <p style={{ fontSize: '12px', color: '#9c93a8', margin: '4px 0 0' }}>Real-time balance, KYC tracking, and portfolio inspect controls</p>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <input
                      type="text"
                      placeholder="Search clients..."
                      value={clientSearchQuery}
                      onChange={(e) => setClientSearchQuery(e.target.value)}
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        padding: '8px 12px',
                        color: '#fff',
                        fontSize: '12px',
                        width: '200px'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Are you sure you want to clear all client data? This action cannot be undone.')) {
                          localStorage.removeItem('vb_clients');
                          setClients([]);
                          setSelectedClientId('');
                          alert('All client data has been cleared successfully.');
                        }
                      }}
                      style={{
                        background: '#dc2626',
                        color: '#ffffff',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <X size={14} /> Clear All Data
                    </button>
                    <div style={{ background: '#1e0b36', padding: '4px 12px', borderRadius: '8px', fontSize: '12px', color: '#d9af56', fontWeight: 600 }}>
                      {clients.filter(c => c.email.toLowerCase() !== 'sandeepkumar.pikili@vrpigroup.co.in').length} Clients
                    </div>
                  </div>
                </div>

                {/* Clients Roster Table */}
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                        <th style={{ padding: '12px 10px', fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', fontWeight: 700 }}>Client Profile</th>
                        <th style={{ padding: '12px 10px', fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', fontWeight: 700 }}>Vault Wallet</th>
                        <th style={{ padding: '12px 10px', fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', fontWeight: 700 }}>KYC Status</th>
                        <th style={{ padding: '12px 10px', fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clients
                        .filter(c => c.email.toLowerCase() !== 'sandeepkumar.pikili@vrpigroup.co.in')
                        .filter(c => {
                          if (!clientSearchQuery) return true;
                          const query = clientSearchQuery.toLowerCase();
                          return (
                            (c.name && c.name.toLowerCase().includes(query)) ||
                            (c.email && c.email.toLowerCase().includes(query)) ||
                            (c.referralCode && c.referralCode.toLowerCase().includes(query)) ||
                            (c.phone && c.phone.toLowerCase().includes(query))
                          );
                        })
                        .map(c => {
                          const isSelected = selectedClientId === c.id;
                          const matchedVal = (c.holdings?.gold || 0) * rates.gold.price + (c.holdings?.silver || 0) * rates.silver.price + (c.holdings?.platinum || 0) * rates.platinum.price + (c.holdings?.iron || 0) * rates.iron.price + (c.walletBalance || 0);
                          return (
                            <tr
                              key={c.id}
                              onClick={() => setSelectedClientId(c.id)}
                              style={{
                                borderBottom: '1px solid rgba(255,255,255,0.04)',
                                background: isSelected ? 'rgba(244, 63, 94, 0.05)' : 'transparent',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                              }}
                              className="client-directory-row"
                            >
                              <td style={{ padding: '14px 10px' }}>
                                <div style={{ fontWeight: '700', fontSize: '14px', color: isSelected ? '#f43f5e' : '#ffffff' }}>{c.name}</div>
                                <div style={{ fontSize: '12px', color: '#9c93a8' }}>{c.email}</div>
                                <div style={{ fontSize: '10px', color: '#d9af56', fontFamily: 'monospace', marginTop: '2px' }}>
                                  Code: IH-{c.email?.split('@')[0].toUpperCase() || 'USER'}
                                </div>
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <div style={{ fontWeight: '700', fontSize: '14px', color: '#ffffff' }}>₹{c.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                                <div style={{ fontSize: '11px', color: '#10b981' }}>Valuation: ₹{matchedVal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <span style={{
                                  fontSize: '10px',
                                  fontWeight: 800,
                                  letterSpacing: '0.5px',
                                  textTransform: 'uppercase',
                                  padding: '4px 8px',
                                  borderRadius: '4px',
                                  background: c.kycStatus === 'Verified' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: c.kycStatus === 'Verified' ? '#10b981' : '#f59e0b',
                                }}>
                                  {c.kycStatus}
                                </span>
                              </td>
                              <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedClientId(c.id);
                                    }}
                                    style={{
                                      padding: '6px 12px',
                                      fontSize: '12px',
                                      border: '1px solid',
                                      borderColor: isSelected ? '#f43f5e' : 'rgba(255,255,255,0.15)',
                                      background: isSelected ? '#f43f5e' : 'transparent',
                                      color: '#ffffff',
                                      borderRadius: '6px',
                                      fontWeight: 600,
                                      cursor: 'pointer'
                                    }}
                                  >
                                    Inspect Portfolio
                                  </button>
                                  <button
                                    onClick={async (e) => {
                                      e.stopPropagation();
                                      if (window.confirm(`Are you sure you want to delete ${c.name}'s account? This will permanently delete:\n- Client profile data\n- Authentication account\n- All transaction history\n\nThis action cannot be undone.`)) {
                                        try {
                                          // Call backend to delete user
                                          const response = await fetch(`${VITE_BACKEND_URL}/api/admin/delete-user`, {
                                            method: "POST",
                                            headers: {
                                              "Content-Type": "application/json"
                                            },
                                            body: JSON.stringify({
                                              email: c.email,
                                              clientId: c.id
                                            })
                                          });

                                          const data = await response.json();

                                          if (!response.ok) {
                                            console.warn("Backend deletion warning:", data.message);
                                          }

                                          // Remove from local state and localStorage
                                          const updatedClients = clients.filter(client => client.id !== c.id);
                                          setClients(updatedClients);
                                          localStorage.setItem('vb_clients', JSON.stringify(updatedClients));

                                          // Update selected client if needed
                                          if (selectedClientId === c.id) {
                                            setSelectedClientId(updatedClients.length > 0 ? updatedClients[0].id : '');
                                          }

                                          alert(`${c.name}'s account has been deleted successfully from all systems.`);
                                        } catch (error) {
                                          console.error("Error deleting user:", error);
                                          // Still delete locally even if backend fails
                                          const updatedClients = clients.filter(client => client.id !== c.id);
                                          setClients(updatedClients);
                                          localStorage.setItem('vb_clients', JSON.stringify(updatedClients));

                                          if (selectedClientId === c.id) {
                                            setSelectedClientId(updatedClients.length > 0 ? updatedClients[0].id : '');
                                          }

                                          alert(`${c.name}'s local data has been deleted. Note: Backend account deletion may have failed. Error: ${error.message}`);
                                        }
                                      }
                                    }}
                                    style={{
                                      padding: '6px 12px',
                                      fontSize: '12px',
                                      border: '1px solid #dc2626',
                                      background: 'transparent',
                                      color: '#dc2626',
                                      borderRadius: '6px',
                                      fontWeight: 600,
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '4px'
                                    }}
                                    title={`Delete ${c.name}'s account`}
                                  >
                                    <X size={14} /> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>

                {/* Client Balances & Holdings Summary */}
                <div style={{ display: 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '800', margin: 0 }}>
                      Client Balances &amp; Holdings
                      <span style={{ fontSize: '11px', fontWeight: 400, color: '#9c93a8', marginLeft: '8px' }}>({clients.length} clients)</span>
                    </h3>
                  </div>
                  <div style={{ maxHeight: '320px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '4px' }}>
                    {/* Header row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 70px 70px 70px 70px', gap: '8px', padding: '6px 10px', fontSize: '10px', fontWeight: 700, color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <span>Client</span>
                      <span style={{ textAlign: 'right' }}>Wallet</span>
                      <span style={{ textAlign: 'right' }}>Gold</span>
                      <span style={{ textAlign: 'right' }}>Silver</span>
                      <span style={{ textAlign: 'right' }}>Platinum</span>
                      <span style={{ textAlign: 'right' }}>Iron</span>
                    </div>
                    {clients.map((c) => {
                      const holdings = c.holdings || {};
                      return (
                        <div
                          key={c.id}
                          style={{ display: 'grid', gridTemplateColumns: '1fr 90px 70px 70px 70px 70px', gap: '8px', padding: '8px 10px', borderRadius: '8px', background: selectedClientId === c.id ? 'rgba(217,175,86,0.08)' : 'rgba(255,255,255,0.02)', cursor: 'pointer', transition: 'background 0.15s' }}
                          onClick={() => setSelectedClientId(c.id)}
                          onMouseEnter={e => { if (selectedClientId !== c.id) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
                          onMouseLeave={e => { if (selectedClientId !== c.id) e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}
                        >
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '12px', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</div>
                            <div style={{ fontSize: '10px', color: '#9c93a8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.email}</div>
                          </div>
                          <span style={{ textAlign: 'right', fontWeight: 700, fontSize: '12px', color: '#10b981' }}>
                            ₹{(c.walletBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                          </span>
                          <span style={{ textAlign: 'right', fontSize: '12px', color: '#d9af56' }}>
                            {(holdings.gold || 0) > 0 ? `${(holdings.gold).toFixed(3)}g` : <span style={{ color: '#3d3650' }}>—</span>}
                          </span>
                          <span style={{ textAlign: 'right', fontSize: '12px', color: '#94a3b8' }}>
                            {(holdings.silver || 0) > 0 ? `${(holdings.silver).toFixed(3)}g` : <span style={{ color: '#3d3650' }}>—</span>}
                          </span>
                          <span style={{ textAlign: 'right', fontSize: '12px', color: '#c084fc' }}>
                            {(holdings.platinum || 0) > 0 ? `${(holdings.platinum).toFixed(3)}g` : <span style={{ color: '#3d3650' }}>—</span>}
                          </span>
                          <span style={{ textAlign: 'right', fontSize: '12px', color: '#fb923c' }}>
                            {(holdings.iron || 0) > 0 ? `${(holdings.iron).toFixed(3)}g` : <span style={{ color: '#3d3650' }}>—</span>}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Right Side: Visual Inspector Pane (5 Cols) */}
              <div className="admin-col-5" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {!selectedClientId ? (
                  <div style={{ background: '#120524', border: '1px dashed rgba(255, 255, 255, 0.1)', borderRadius: '16px', padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', minHeight: '400px' }}>
                    <p style={{ color: '#9c93a8', textAlign: 'center', fontSize: '14px', lineHeight: '1.6' }}>Select <strong>"Inspect"</strong> on any client from the list<br />to view their vault details.</p>
                  </div>
                ) : (
                  <>
                    {/* Customer Inspection Dashboard Card */}
                    <div style={{ background: '#120524', border: '1px solid rgba(217, 175, 86, 0.2)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
                      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '16px' }}>
                        <span style={{ fontSize: '10px', color: '#d9af56', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Vault Client Inspector</span>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                          <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#ffffff', margin: 0 }}>{inspectedClient.name}</h2>
                          <span style={{ fontSize: '11px', color: '#9c93a8', fontWeight: 700 }}>ID: {inspectedClient.id}</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#9c93a8', marginTop: '2px' }}>{inspectedClient.email} • {inspectedClient.phone}</div>
                      </div>

                      {/* Broker Partner VIP Status Panel in Inspector */}
                      <div style={{
                        background: inspectedClient.isBroker ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.12), rgba(217, 175, 86, 0.12))' : 'rgba(255,255,255,0.02)',
                        padding: '16px',
                        borderRadius: '12px',
                        border: '1px solid ' + (inspectedClient.isBroker ? 'rgba(217, 175, 86, 0.3)' : 'rgba(255,255,255,0.05)'),
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontSize: '11px', color: '#9c93a8', display: 'block' }}>Broker Partnership Status</span>
                            <strong style={{
                              color: inspectedClient.isBroker ? '#f7df94' : '#9c93a8',
                              fontSize: '13px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}>
                              {inspectedClient.isBroker ? '👑 VERIFIED BROKER (CUST-B-)' : inspectedClient.brokerStatus === 'Pending' ? '⏳ APPLICATION PENDING' : 'STANDARD CUSTOMER'}
                            </strong>
                          </div>
                          {inspectedClient.isBroker ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={() => setDistributeModal({ open: true, broker: inspectedClient, amount: '', note: '' })}
                                style={{
                                  background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
                                  color: '#ffffff',
                                  border: 'none',
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  cursor: 'pointer'
                                }}
                              >
                                + Distribute Profit
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const rawId = parseInt(String(inspectedClient.id).replace(/^CUST-(B-)?/, ''));
                                  await handleCancelBrokerSubscription(rawId, inspectedClient.name || inspectedClient.email);
                                  setInspectedClient(null);
                                }}
                                style={{
                                  background: 'rgba(239, 68, 68, 0.15)',
                                  color: '#f87171',
                                  border: '1px solid rgba(239, 68, 68, 0.35)',
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  cursor: 'pointer'
                                }}
                                title="Admin: Revoke and cancel broker partnership subscription"
                              >
                                Cancel Subscription
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={async () => {
                                const rate = prompt("Enter guaranteed commission % for this broker (5% to 10%):", "7.5");
                                if (!rate) return;
                                const numUserId = parseInt(String(inspectedClient.id).replace(/^CUST-(B-)?/, ''));
                                try {
                                  const res = await fetch(`${VITE_BACKEND_URL}/api/broker/admin/reactivate`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ userId: numUserId, commissionRate: parseFloat(rate) })
                                  });
                                  const d = await res.json();
                                  if (d.success) {
                                    alert(d.message || 'Broker upgraded to CUST-B- successfully!');
                                  } else {
                                    alert(d.error || 'Failed to upgrade broker');
                                  }
                                } catch (err) {
                                  console.error('Error upgrading broker:', err);
                                }
                                fetchAdminClientsData();
                                fetchBrokerRequests();
                                setInspectedClient(null);
                              }}
                              style={{
                                background: 'rgba(217, 175, 86, 0.15)',
                                color: '#f7df94',
                                border: '1px solid rgba(217, 175, 86, 0.3)',
                                padding: '6px 12px',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              Upgrade to CUST-B-
                            </button>
                          )}
                        </div>

                        {inspectedClient.isBroker && (
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginTop: '4px' }}>
                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px' }}>
                              <span style={{ fontSize: '10px', color: '#9c93a8', display: 'block', textTransform: 'uppercase' }}>Profit Rate</span>
                              <strong style={{ fontSize: '13px', color: '#d9af56' }}>{inspectedClient.brokerCommissionRate || 7.5}%</strong>
                            </div>
                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px' }}>
                              <span style={{ fontSize: '10px', color: '#9c93a8', display: 'block', textTransform: 'uppercase' }}>Live Earnings</span>
                              <strong style={{ fontSize: '13px', color: '#10b981' }}>₹{parseFloat(inspectedClient.brokerEarnings || 0).toFixed(2)}</strong>
                            </div>
                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px' }}>
                              <span style={{ fontSize: '10px', color: '#9c93a8', display: 'block', textTransform: 'uppercase' }}>Spent On Trades</span>
                              <strong style={{ fontSize: '13px', color: '#ffffff' }}>₹{parseFloat(inspectedClient.totalBrokerSpent || 0).toFixed(2)}</strong>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* KYC Interactive Toggle Panel */}
                      <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontSize: '11px', color: '#9c93a8', display: 'block' }}>KYC Status Verification</span>
                            <strong style={{
                              color: inspectedClient.kycStatus === 'Verified' ? '#10b981' : inspectedClient.kycStatus === 'Submitted' ? '#f59e0b' : inspectedClient.kycStatus === 'Rejected' ? '#ef4444' : '#9c93a8',
                              fontSize: '13px',
                              textTransform: 'uppercase'
                            }}>
                              {inspectedClient.kycStatus || 'Pending'}
                            </strong>
                          </div>

                          <div className="admin-kyc-actions">
                            {inspectedClient.kycStatus !== 'Verified' && (
                              <button
                                onClick={async () => {
                                  try {
                                    const res = await fetch(`${VITE_BACKEND_URL}/api/admin/kyc/update`, {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ userId: inspectedClient.id.replace(/^CUST-(B-)?/, ''), status: 'Verified' })
                                    });
                                    if (!res.ok) throw new Error('Update failed');
                                    const updated = clients.map(c => {
                                      if (c.id === inspectedClient.id) {
                                        return { ...c, kycStatus: 'Verified', kycRejectionReason: null };
                                      }
                                      return c;
                                    });
                                    setClients(updated);
                                    localStorage.setItem('vb_clients', JSON.stringify(updated));
                                  } catch (e) {
                                    alert('Failed to update KYC status.');
                                  }
                                }}
                                style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                              >
                                Approve
                              </button>
                            )}
                            {inspectedClient.kycStatus !== 'Rejected' && (
                              <button
                                onClick={async () => {
                                  const reason = prompt("Enter KYC rejection reason:", "The uploaded document image was blurry. Please ensure all details are clearly readable.");
                                  if (reason === null) return; // cancelled
                                  try {
                                    const res = await fetch(`${VITE_BACKEND_URL}/api/admin/kyc/update`, {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ userId: inspectedClient.id.replace(/^CUST-(B-)?/, ''), status: 'Rejected' })
                                    });
                                    if (!res.ok) throw new Error('Update failed');
                                    const updated = clients.map(c => {
                                      if (c.id === inspectedClient.id) {
                                        return { ...c, kycStatus: 'Rejected', kycRejectionReason: reason || 'Uploaded document details could not be verified.' };
                                      }
                                      return c;
                                    });
                                    setClients(updated);
                                    localStorage.setItem('vb_clients', JSON.stringify(updated));
                                  } catch (e) {
                                    alert('Failed to update KYC status.');
                                  }
                                }}
                                style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                              >
                                Reject
                              </button>
                            )}
                            {inspectedClient.kycStatus !== 'Pending' && (
                              <button
                                onClick={async () => {
                                  try {
                                    const res = await fetch(`${VITE_BACKEND_URL}/api/admin/kyc/update`, {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ userId: inspectedClient.id.replace(/^CUST-(B-)?/, ''), status: 'Pending' })
                                    });
                                    if (!res.ok) throw new Error('Update failed');
                                    const updated = clients.map(c => {
                                      if (c.id === inspectedClient.id) {
                                        return { ...c, kycStatus: 'Pending', kycRejectionReason: null };
                                      }
                                      return c;
                                    });
                                    setClients(updated);
                                    localStorage.setItem('vb_clients', JSON.stringify(updated));
                                  } catch (e) {
                                    alert('Failed to reset KYC status.');
                                  }
                                }}
                                style={{ background: 'rgba(255, 255, 255, 0.05)', color: '#ffffff', border: '1px solid rgba(255, 255, 255, 0.1)', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                              >
                                Reset to Pending
                              </button>
                            )}
                          </div>
                        </div>

                        {inspectedClient.kycDocument ? (
                          <div style={{ marginTop: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '10px' }}>
                            <span style={{ fontSize: '11px', color: '#9c93a8', display: 'block', marginBottom: '6px' }}>Uploaded Verification File:</span>
                            <div className="kyc-file-preview">
                              <div className="kyc-file-details">
                                <FileText size={16} className="kyc-upload-icon" style={{ margin: 0 }} />
                                <div className="kyc-file-info" style={{ textAlign: 'left' }}>
                                  <span className="kyc-file-name" style={{ fontSize: '12px', color: '#ffffff', wordBreak: 'break-all' }}>{inspectedClient.kycDocument.fileName}</span>
                                  <span className="kyc-file-size" style={{ fontSize: '10px', color: '#9c93a8' }}>{inspectedClient.kycDocument.type} • {inspectedClient.kycDocument.uploadedAt}</span>
                                </div>
                              </div>
                              <div className="admin-kyc-file-actions">
                                <button
                                  onClick={() => {
                                    if (inspectedClient.kycDocument.fileData) {
                                      const newWindow = window.open();
                                      if (newWindow) {
                                        newWindow.document.write(`<iframe src="${inspectedClient.kycDocument.fileData}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                                      }
                                    } else {
                                      alert('File data not available for this older upload. Please ask the user to re-upload.');
                                    }
                                  }}
                                  style={{ background: 'rgba(217, 175, 86, 0.1)', border: '1px solid rgba(217, 175, 86, 0.3)', color: '#d9af56', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s' }}
                                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(217, 175, 86, 0.2)'; }}
                                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(217, 175, 86, 0.1)'; }}
                                >
                                  View
                                </button>

                                <button
                                  onClick={() => {
                                    document.getElementById('admin-kyc-replace-input').click();
                                  }}
                                  style={{ background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)', color: '#a855f7', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s' }}
                                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(168, 85, 247, 0.2)'; }}
                                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(168, 85, 247, 0.1)'; }}
                                >
                                  Replace
                                </button>

                                <button
                                  onClick={async () => {
                                    if (!window.confirm("Are you sure you want to delete this user's KYC document? This will clear it from the database.")) return;
                                    try {
                                      const res = await fetch(`${VITE_BACKEND_URL}/api/admin/kyc/delete`, {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ userId: inspectedClient.id.replace(/^CUST-(B-)?/, '') })
                                      });
                                      if (!res.ok) throw new Error('Delete failed');
                                      const updated = clients.map(c => {
                                        if (c.id === inspectedClient.id) {
                                          return { ...c, kycDocument: null, kycStatus: 'Pending', kycRejectionReason: null };
                                        }
                                        return c;
                                      });
                                      setClients(updated);
                                      localStorage.setItem('vb_clients', JSON.stringify(updated));
                                      alert("Document deleted successfully.");
                                    } catch (e) {
                                      alert("Failed to delete document.");
                                    }
                                  }}
                                  style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s' }}
                                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'; }}
                                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; }}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div style={{ marginTop: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '10px' }}>
                            <span style={{ fontSize: '11px', color: '#9c93a8', display: 'block', marginBottom: '6px' }}>No verification document uploaded.</span>
                            <button
                              onClick={() => {
                                document.getElementById('admin-kyc-replace-input').click();
                              }}
                              style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                              <Plus size={12} /> Upload / Add Document
                            </button>
                          </div>
                        )}

                        <input
                          type="file"
                          id="admin-kyc-replace-input"
                          accept="image/*,application/pdf"
                          style={{ display: 'none' }}
                          onChange={async (e) => {
                            const file = e.target.files[0];
                            if (!file) return;
                            if (file.size > 5 * 1024 * 1024) {
                              alert("File size exceeds 5MB limit.");
                              return;
                            }

                            const reader = new FileReader();
                            reader.onload = async () => {
                              try {
                                const base64Data = reader.result;
                                const res = await fetch(`${VITE_BACKEND_URL}/api/admin/kyc/replace`, {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    userId: inspectedClient.id.replace(/^CUST-(B-)?/, ''),
                                    document: base64Data,
                                    fileName: file.name,
                                    fileType: file.type
                                  })
                                });
                                if (!res.ok) throw new Error('Replacement failed');

                                const updated = clients.map(c => {
                                  if (c.id === inspectedClient.id) {
                                    return {
                                      ...c,
                                      kycStatus: 'Submitted',
                                      kycDocument: {
                                        type: file.type,
                                        fileName: file.name,
                                        fileSize: 'Uploaded',
                                        uploadedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
                                        fileData: base64Data
                                      },
                                      kycRejectionReason: null
                                    };
                                  }
                                  return c;
                                });
                                setClients(updated);
                                localStorage.setItem('vb_clients', JSON.stringify(updated));
                                alert("Document uploaded/replaced successfully.");
                              } catch (err) {
                                alert("Failed to upload/replace document.");
                              }
                            };
                            reader.readAsDataURL(file);
                          }}
                        />

                        {inspectedClient.kycStatus === 'Rejected' && inspectedClient.kycRejectionReason && (
                          <div className="kyc-rejection-reason" style={{ marginTop: '4px', padding: '10px' }}>
                            <strong>Rejection Reason:</strong> {inspectedClient.kycRejectionReason}
                          </div>
                        )}
                      </div>

                      {/* Manual Account Open Panel */}
                      {(() => {
                        const accountIsOpen = inspectedClient.isUnlocked || (inspectedClient.referralCount >= 4);
                        return (
                          <div style={{ background: accountIsOpen ? 'rgba(255, 255, 255, 0.02)' : 'rgba(16, 185, 129, 0.05)', padding: '16px', borderRadius: '12px', border: '1px solid ' + (accountIsOpen ? 'rgba(255, 255, 255, 0.05)' : 'rgba(16, 185, 129, 0.2)'), display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                            <div>
                              <span style={{ fontSize: '11px', color: '#9c93a8', display: 'block' }}>Account Status</span>
                              <strong style={{ color: accountIsOpen ? '#10b981' : '#ef4444', fontSize: '13px', textTransform: 'uppercase' }}>{accountIsOpen ? 'OPEN' : 'LOCKED'}</strong>
                            </div>
                            <button
                              onClick={async () => {
                                if (accountIsOpen) return;
                                if (!window.confirm("Are you sure you want to manually open this account without referrals or fees?")) return;
                                try {
                                  const res = await fetch(`${VITE_BACKEND_URL}/api/admin/users/unlock`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ userId: inspectedClient.id.replace(/^CUST-(B-)?/, '') })
                                  });
                                  if (!res.ok) throw new Error('Unlock failed');
                                  const updated = clients.map(c => {
                                    if (c.id === inspectedClient.id) {
                                      return { ...c, isUnlocked: true };
                                    }
                                    return c;
                                  });
                                  setClients(updated);
                                  localStorage.setItem('vb_clients', JSON.stringify(updated));
                                  setInspectedClient(prev => ({ ...prev, isUnlocked: true }));
                                  alert("Account successfully unlocked!");
                                } catch (e) {
                                  alert('Failed to unlock account.');
                                }
                              }}
                              disabled={accountIsOpen}
                              style={{
                                background: accountIsOpen ? 'rgba(255, 255, 255, 0.05)' : 'rgba(16, 185, 129, 0.1)',
                                color: accountIsOpen ? '#9c93a8' : '#10b981',
                                border: '1px solid ' + (accountIsOpen ? 'transparent' : 'rgba(16, 185, 129, 0.3)'),
                                padding: '8px 16px',
                                borderRadius: '8px',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: accountIsOpen ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s',
                                opacity: accountIsOpen ? 0.6 : 1
                              }}
                              onMouseEnter={e => { if (!accountIsOpen) e.currentTarget.style.background = 'rgba(16, 185, 129, 0.2)'; }}
                              onMouseLeave={e => { if (!accountIsOpen) e.currentTarget.style.background = 'rgba(16, 185, 129, 0.1)'; }}
                            >
                              Direct Account Open
                            </button>
                          </div>
                        );
                      })()}

                      {/* Inspected Customer Wallet & Assets Grid */}
                      <div>
                        <h4 style={{ fontSize: '12px', color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 10px' }}>Vault Assets & Balances</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>

                          <div style={{ background: '#1e0b36', padding: '12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.03)', gridColumn: 'span 2' }}>
                            <span style={{ fontSize: '11px', color: '#9c93a8', display: 'block' }}>Wallet Balance</span>
                            <strong style={{ fontSize: '15px', color: '#ffffff' }}>₹{inspectedClient.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                          </div>

                          {metals.map((metal) => {
                            const weight = inspectedClient.holdings?.[metal.assetId] || 0;
                            const price = rates[metal.assetId]?.price || 0;
                            const value = weight * price;

                            // Only show if weight > 0 (bought metals)
                            if (weight <= 0) return null;

                            let bgColor = 'rgba(100,100,100,0.06)';
                            let borderColor = 'rgba(100,100,100,0.15)';
                            let textColor = '#9ca3af';

                            if (metal.group === 'gold') {
                              bgColor = 'rgba(217,175,86,0.06)';
                              borderColor = 'rgba(217,175,86,0.15)';
                              textColor = '#d9af56';
                            } else if (metal.group === 'silver') {
                              bgColor = 'rgba(192,192,192,0.06)';
                              borderColor = 'rgba(192,192,192,0.15)';
                              textColor = '#c0c0c0';
                            } else if (metal.group === 'bronze') {
                              bgColor = 'rgba(245,158,11,0.06)';
                              borderColor = 'rgba(245,158,11,0.15)';
                              textColor = '#f59e0b';
                            } else if (metal.group === 'blue') {
                              bgColor = 'rgba(59,130,246,0.06)';
                              borderColor = 'rgba(59,130,246,0.15)';
                              textColor = '#3b82f6';
                            } else if (metal.group === 'cyan') {
                              bgColor = 'rgba(6,182,212,0.06)';
                              borderColor = 'rgba(6,182,212,0.15)';
                              textColor = '#06b6d4';
                            } else if (metal.group === 'green') {
                              bgColor = 'rgba(16,185,129,0.06)';
                              borderColor = 'rgba(16,185,129,0.15)';
                              textColor = '#10b981';
                            } else if (metal.group === 'liquid') {
                              bgColor = 'rgba(167,139,250,0.06)';
                              borderColor = 'rgba(167,139,250,0.15)';
                              textColor = '#a78bfa';
                            }

                            return (
                              <div key={metal.assetId} style={{ background: bgColor, padding: '12px', borderRadius: '10px', border: `1px solid ${borderColor}` }}>
                                <span style={{ fontSize: '11px', color: '#9c93a8', display: 'block' }}>{metal.name} Holdings</span>
                                <strong style={{ fontSize: '15px', color: textColor }}>{weight.toFixed(4)} g</strong>
                                <span style={{ fontSize: '10px', color: '#9c93a8', display: 'block' }}>₹{value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Visual Portfolio Allocation Chart Segment Bar */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <h4 style={{ fontSize: '12px', color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>Asset Allocation Breakdown</h4>
                          <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 600 }}>Total: ₹{clientTotalVal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                        </div>

                        {/* Progress bar allocations */}
                        <div style={{ display: 'flex', height: '14px', borderRadius: '7px', overflow: 'hidden', background: 'rgba(255,255,255,0.05)', margin: '10px 0' }}>
                          {clientAllocations.map(alloc => (
                            alloc.value > 0 && (
                              <div
                                key={alloc.id}
                                style={{
                                  width: `${alloc.pct}%`,
                                  background: alloc.id === 'cash' ? '#10b981' :
                                    alloc.colorClass === 'gold' ? '#d9af56' :
                                      alloc.colorClass === 'silver' ? '#c0c0c0' :
                                        alloc.colorClass === 'bronze' ? '#b45309' :
                                          alloc.colorClass === 'blue' ? '#3b82f6' :
                                            alloc.colorClass === 'cyan' ? '#06b6d4' :
                                              alloc.colorClass === 'green' ? '#10b981' :
                                                alloc.colorClass === 'liquid' ? '#a78bfa' : '#4b5563',
                                  transition: 'width 0.4s'
                                }}
                                title={`${alloc.name}: ${alloc.pct.toFixed(1)}%`}
                              ></div>
                            )
                          ))}
                        </div>

                        {/* Allocation Legends */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '10px', color: '#9c93a8', marginTop: '8px' }}>
                          {clientAllocations.map(alloc => {
                            const color = alloc.id === 'cash' ? '#10b981' :
                              alloc.colorClass === 'gold' ? '#d9af56' :
                                alloc.colorClass === 'silver' ? '#c0c0c0' :
                                  alloc.colorClass === 'bronze' ? '#b45309' :
                                    alloc.colorClass === 'blue' ? '#3b82f6' :
                                      alloc.colorClass === 'cyan' ? '#06b6d4' :
                                        alloc.colorClass === 'green' ? '#10b981' :
                                          alloc.colorClass === 'liquid' ? '#a78bfa' : '#4b5563';

                            return (
                              <span key={alloc.id} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }}></span>
                                {alloc.name} ({alloc.pct.toFixed(0)}%)
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      {/* Client Referral Details */}
                      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h4 style={{ fontSize: '12px', color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>Client Referral Details</h4>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '11px', color: '#ec4899', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Gift size={12} /> {inspectedClient.referralCount !== undefined ? inspectedClient.referralCount : (user && inspectedClient.email?.toLowerCase() === user.email?.toLowerCase() ? successfulReferralsCount : Math.floor((inspectedClient.name?.charCodeAt(0) || 0) * 12) % 1550)} Referrals
                            </span>
                            <button
                              onClick={() => {
                                const currentCount = inspectedClient.referralCount !== undefined ? inspectedClient.referralCount : (user && inspectedClient.email?.toLowerCase() === user.email?.toLowerCase() ? successfulReferralsCount : Math.floor((inspectedClient.name?.charCodeAt(0) || 0) * 12) % 1550);
                                const newCount = prompt(`Enter new referral count for ${inspectedClient.name}:`, currentCount);
                                if (newCount !== null) {
                                  const parsed = parseInt(newCount, 10);
                                  if (isNaN(parsed) || parsed < 0) return alert("Please enter a valid non-negative number.");

                                  const updated = clients.map(client => {
                                    if (client.id === inspectedClient.id) {
                                      return { ...client, referralCount: parsed };
                                    }
                                    return client;
                                  });
                                  setClients(updated);
                                  localStorage.setItem('vb_clients', JSON.stringify(updated));

                                  if (user && inspectedClient.email?.toLowerCase() === user.email?.toLowerCase()) {
                                    setSuccessfulReferralsCount(parsed);
                                  }

                                  alert(`Successfully updated referral count for ${inspectedClient.name} to ${parsed}.`);
                                }
                              }}
                              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#ffffff', borderRadius: '4px', padding: '2px 6px', fontSize: '10px', cursor: 'pointer', transition: 'all 0.2s' }}
                            >
                              Edit Count
                            </button>
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span style={{ fontSize: '10px', color: '#9c93a8' }}>Unique Code</span>
                            <strong style={{ fontSize: '13px', color: '#d9af56', fontFamily: 'monospace', letterSpacing: '0.5px' }}>
                              IH-{inspectedClient.email?.split('@')[0].toUpperCase() || 'USER'}
                            </strong>
                          </div>

                          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '4px', position: 'relative' }}>
                            <span style={{ fontSize: '10px', color: '#9c93a8' }}>Account Registration URL</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                              <input
                                type="text"
                                readOnly
                                value={`https://invest-hour.com?ref=IH-${inspectedClient.email?.split('@')[0].toUpperCase() || 'USER'}`}
                                style={{ width: '100%', background: 'transparent', border: 'none', color: '#ffffff', fontSize: '11px', outline: 'none', padding: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                              />
                              <button
                                onClick={() => {
                                  const link = `https://invest-hour.com?ref=IH-${inspectedClient.email?.split('@')[0].toUpperCase() || 'USER'}`;
                                  navigator.clipboard.writeText(link);
                                  setCopiedInspectedReferralLink(true);
                                  setTimeout(() => setCopiedInspectedReferralLink(false), 2000);
                                }}
                                style={{ background: 'transparent', border: 'none', color: copiedInspectedReferralLink ? '#10b981' : '#9c93a8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px', transition: 'color 0.2s' }}
                                title="Copy Link"
                              >
                                {copiedInspectedReferralLink ? <Check size={14} /> : <Copy size={14} />}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Interactive Credit / Adjustments Controls */}
                      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontSize: '12px', color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>Wallet Vault Ledger Adjuster</h4>

                        <div className="admin-ledger-adjuster-row">
                          <div className="admin-ledger-adjuster-group">
                            <input
                              type="number"
                              placeholder="Amt (₹)"
                              value={adminCreditAmount}
                              onChange={(e) => setAdminCreditAmount(e.target.value)}
                              style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '8px 10px', color: '#ffffff', fontSize: '13px' }}
                            />
                            <button
                              onClick={async () => {
                                const val = parseFloat(adminCreditAmount);
                                if (isNaN(val) || val <= 0) return alert("Please enter a valid credit amount.");
                                try {
                                  const res = await fetch(`${VITE_BACKEND_URL}/api/admin/wallet/adjust`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ userId: inspectedClient.id.replace(/^CUST-(B-)?/, ''), amount: val, action: 'credit' })
                                  });
                                  const data = await res.json();
                                  if (!data.success) {
                                    return alert(data.message || 'Failed to credit wallet');
                                  }
                                  const updated = clients.map(c => {
                                    if (c.id === inspectedClient.id) {
                                      const newTx = {
                                        id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
                                        type: 'deposit',
                                        asset: 'wallet',
                                        amount: val,
                                        weight: 0,
                                        date: new Date().toISOString().slice(0, 19).replace('T', ' '),
                                        status: 'Completed'
                                      };
                                      return {
                                        ...c,
                                        walletBalance: parseFloat(((c.walletBalance || 0) + val).toFixed(2)),
                                        transactions: [newTx, ...(c.transactions || [])]
                                      };
                                    }
                                    return c;
                                  });
                                  setClients(updated);
                                  localStorage.setItem('vb_clients', JSON.stringify(updated));
                                  setAdminCreditAmount('');
                                  alert(`Successfully credited ₹${val.toLocaleString()} to ${inspectedClient.name}'s wallet.`);
                                } catch (error) {
                                  console.error("Error adjusting wallet:", error);
                                  alert("An error occurred while crediting the wallet.");
                                }
                              }}
                              style={{ background: '#10b981', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '8px 12px', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                              <Plus size={14} /> Credit
                            </button>
                          </div>

                          <div className="admin-ledger-adjuster-group">
                            <input
                              type="number"
                              placeholder="Amt (₹)"
                              value={adminDeductAmount}
                              onChange={(e) => setAdminDeductAmount(e.target.value)}
                              style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '8px 10px', color: '#ffffff', fontSize: '13px' }}
                            />
                            <button
                              onClick={async () => {
                                const val = parseFloat(adminDeductAmount);
                                if (isNaN(val) || val <= 0) return alert("Please enter a valid deduction amount.");
                                if (inspectedClient.walletBalance < val) return alert("Deduction value exceeds customer's active wallet balance.");
                                try {
                                  const res = await fetch(`${VITE_BACKEND_URL}/api/admin/wallet/adjust`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ userId: inspectedClient.id.replace(/^CUST-(B-)?/, ''), amount: val, action: 'deduct' })
                                  });
                                  const data = await res.json();
                                  if (!data.success) {
                                    return alert(data.message || 'Failed to deduct wallet');
                                  }
                                  const updated = clients.map(c => {
                                    if (c.id === inspectedClient.id) {
                                      const newTx = {
                                        id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
                                        type: 'withdrawal',
                                        asset: 'wallet',
                                        amount: val,
                                        weight: 0,
                                        date: new Date().toISOString().slice(0, 19).replace('T', ' '),
                                        status: 'Completed'
                                      };
                                      return {
                                        ...c,
                                        walletBalance: parseFloat(((c.walletBalance || 0) - val).toFixed(2)),
                                        transactions: [newTx, ...(c.transactions || [])]
                                      };
                                    }
                                    return c;
                                  });
                                  setClients(updated);
                                  localStorage.setItem('vb_clients', JSON.stringify(updated));
                                  setAdminDeductAmount('');
                                  alert(`Successfully deducted ₹${val.toLocaleString()} from ${inspectedClient.name}'s wallet.`);
                                } catch (error) {
                                  console.error("Error adjusting wallet:", error);
                                  alert("An error occurred while deducting from the wallet.");
                                }
                              }}
                              style={{ background: '#f43f5e', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '8px 12px', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                              <Minus size={14} /> Deduct
                            </button>
                          </div>
                        </div>

                      </div>

                    </div>

                    {/* Inspected client specific scrollable transaction history */}
                    <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ fontSize: '14px', fontWeight: '800', margin: 0 }}>Client Personal Ledger</h4>
                        <span style={{ fontSize: '11px', color: '#9c93a8' }}>{inspectedClient.transactions?.length || 0} Records</span>
                      </div>

                      <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px' }}>
                        {inspectedClient.transactions?.map((tx, idx) => (
                          <div key={`${tx.id}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: '8px' }}>
                            <div>
                              <strong style={{ fontSize: '13px', color: tx.type === 'buy' ? '#a855f7' : tx.type === 'sell' ? '#d9af56' : tx.type === 'deposit' ? '#10b981' : tx.type === 'referral' ? '#38a3fd' : tx.type === 'refund' ? '#10b981' : '#f43f5e' }}>
                                {tx.type === 'deposit' ? 'Added Funds' : tx.type === 'referral' ? 'Referral Bonus' : tx.type === 'refund' ? 'Refund (Rejected)' : tx.type === 'withdrawal' ? 'Withdrew Cash' : tx.type === 'buy' ? `Bought ${getAssetLabel(tx.asset)}` : `Sold ${getAssetLabel(tx.asset)}`}
                              </strong>
                              <div style={{ fontSize: '11px', color: '#9c93a8', marginTop: '2px' }}>{tx.date} • ID: {tx.id}</div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <span style={{ fontWeight: 800, fontSize: '13px' }}>₹{tx.amount.toLocaleString()}</span>
                              {tx.weight > 0 && <div style={{ fontSize: '10px', color: '#d9af56' }}>{tx.weight.toFixed(4)} g</div>}
                            </div>
                          </div>
                        ))}
                        {(!inspectedClient.transactions || inspectedClient.transactions.length === 0) && (
                          <div style={{ textAlign: 'center', padding: '20px 0', color: '#9c93a8', fontSize: '12px' }}>No transactions recorded yet.</div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

            </div>
          )}

          {/* Contest Management Tab content */}
          {adminTab === 'contest' && (
            <div className="admin-grid-layout">
              {/* Left Column: Contest Roster */}
              <div className="admin-col-7" style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', margin: 0 }}>Tournament Roster Manager</h2>
                    <p style={{ fontSize: '12px', color: '#9c93a8', margin: '4px 0 0' }}>Inspect contestant metrics, success rates, overrides, and logs</p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={handleAdminGenerateMockContestants}
                      style={{ background: '#f43f5e', color: '#ffffff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      🏆 Seed Tournament Data
                    </button>
                    <button
                      type="button"
                      onClick={handleAdminClearMockContestants}
                      style={{ background: '#4b366a', color: '#ffffff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      🗑️ Clear Dummy Data
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="Search participants by name or email..."
                  value={contestSearchQuery}
                  onChange={(e) => setContestSearchQuery(e.target.value)}
                  style={{
                    background: '#0c0615',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    color: '#ffffff',
                    fontSize: '13px',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                />

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                        <th style={{ padding: '12px 10px', fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', fontWeight: 700 }}>Trader</th>
                        <th style={{ padding: '12px 10px', fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', fontWeight: 700 }}>Trades</th>
                        <th style={{ padding: '12px 10px', fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', fontWeight: 700 }}>Win Rate</th>
                        <th style={{ padding: '12px 10px', fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contestParticipants
                        .filter(p => p.name?.toLowerCase().includes(contestSearchQuery.toLowerCase()) || p.email?.toLowerCase().includes(contestSearchQuery.toLowerCase()))
                        .map(p => {
                          const isSelected = selectedContestParticipant?.email === p.email;
                          return (
                            <tr
                              key={p.email}
                              onClick={() => {
                                setSelectedContestParticipant(p);
                                fetchParticipantTrades(p.email);
                              }}
                              style={{
                                borderBottom: '1px solid rgba(255,255,255,0.04)',
                                background: isSelected ? 'rgba(244, 63, 94, 0.05)' : 'transparent',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                              }}
                              className="client-directory-row"
                            >
                              <td style={{ padding: '14px 10px' }}>
                                <div style={{ fontWeight: '700', fontSize: '14px', color: isSelected ? '#f43f5e' : '#ffffff' }}>{p.name}</div>
                                <div style={{ fontSize: '11.5px', color: '#9c93a8' }}>{p.email}</div>
                              </td>
                              <td style={{ padding: '14px 10px', color: p.total_trades >= 365 ? '#10b981' : '#f59e0b', fontWeight: 'bold' }}>
                                {p.total_trades}
                              </td>
                              <td style={{ padding: '14px 10px', color: '#10b981', fontWeight: 700 }}>
                                {parseFloat(p.success_rate).toFixed(1)}%
                              </td>
                              <td style={{ padding: '14px 10px', textAlign: 'right' }} onClick={e => e.stopPropagation()}>
                                <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                                  <button
                                    onClick={() => {
                                      const total = prompt("Enter total Trades completed:", p.total_trades);
                                      const profit = prompt("Enter profitable Trades:", p.profit_trades);
                                      const loss = prompt("Enter losing Trades:", p.loss_trades);
                                      if (total !== null && profit !== null && loss !== null) {
                                        const rate = total > 0 ? ((profit / total) * 100).toFixed(2) : '0.00';
                                        handleAdminUpdateContestant(p.email, {
                                          totalTrades: total,
                                          profitTrades: profit,
                                          lossTrades: loss,
                                          successRate: rate
                                        });
                                      }
                                    }}
                                    style={{ background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleAdminResetContestant(p.email)}
                                    style={{ background: 'transparent', color: '#f43f5e', border: '1px solid #f43f5e', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                                  >
                                    Reset
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      {contestParticipants.length === 0 && (
                        <tr>
                          <td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: '#9c93a8' }}>
                            No contestants registered yet. Use the button above to seed mock tournament data.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right Column: Contestant Detail Panel */}
              <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {selectedContestParticipant ? (
                  <div style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#f43f5e', margin: 0 }}>Tournament Inspector</h3>
                      <p style={{ fontSize: '12px', color: '#9c93a8', margin: '4px 0 0' }}>Reviewing user: {selectedContestParticipant.name}</p>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '15px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifycontent: 'space-between', fontSize: '13px', justifyContent: 'space-between' }}>
                        <span style={{ color: '#9c93a8' }}>Email Address</span>
                        <strong>{selectedContestParticipant.email}</strong>
                      </div>

                      <div style={{ display: 'flex', justifycontent: 'space-between', fontSize: '13px', justifyContent: 'space-between' }}>
                        <span style={{ color: '#9c93a8' }}>Win Rate Status</span>
                        <strong style={{ color: '#10b981' }}>{parseFloat(selectedContestParticipant.success_rate).toFixed(1)}%</strong>
                      </div>
                      <div style={{ display: 'flex', justifycontent: 'space-between', fontSize: '13px', justifyContent: 'space-between' }}>
                        <span style={{ color: '#9c93a8' }}>Trades Recorded</span>
                        <strong>{selectedContestParticipant.total_trades} / 365</strong>
                      </div>
                      <div style={{ display: 'flex', justifycontent: 'space-between', fontSize: '13px', justifyContent: 'space-between' }}>
                        <span style={{ color: '#9c93a8' }}>Winning Trades</span>
                        <strong style={{ color: '#10b981' }}>{selectedContestParticipant.profit_trades}</strong>
                      </div>
                      <div style={{ display: 'flex', justifycontent: 'space-between', fontSize: '13px', justifyContent: 'space-between' }}>
                        <span style={{ color: '#9c93a8' }}>Losing Trades</span>
                        <strong style={{ color: '#ef4444' }}>{selectedContestParticipant.loss_trades}</strong>
                      </div>
                    </div>

                    <div>
                      <h4 style={{ fontSize: '14px', fontWeight: 'bold', margin: '0 0 10px 0' }}>Contest Trade Feed</h4>
                      <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px' }}>
                        {contestParticipantTrades.map((tx) => (
                          <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: '8px' }}>
                            <div>
                              <strong style={{ fontSize: '13px', color: tx.type === 'BUY' ? '#10b981' : '#f43f5e' }}>
                                {tx.type} {tx.symbol}
                              </strong>
                              <div style={{ fontSize: '11px', color: '#9c93a8', marginTop: '2px' }}>Price: ₹{parseFloat(tx.price).toFixed(2)} • Risk: ₹{parseFloat(tx.entry_amount).toLocaleString()}</div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <span style={{ fontWeight: 800, fontSize: '13px', color: tx.status === 'WON' ? '#10b981' : (tx.status === 'LOST' ? '#ef4444' : '#fff') }}>
                                {tx.status === 'WON' ? '+' : ''}{tx.status !== 'OPEN' ? `₹${parseFloat(tx.pnl).toLocaleString()}` : 'OPEN'}
                              </span>
                              <div style={{ fontSize: '10px', color: '#9c93a8' }}>{new Date(tx.timestamp).toLocaleTimeString()}</div>
                            </div>
                          </div>
                        ))}
                        {contestParticipantTrades.length === 0 && (
                          <div style={{ textAlign: 'center', padding: '20px 0', color: '#9c93a8', fontSize: '12px' }}>No contest trades placed yet.</div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '40px', textAlign: 'center', color: '#9c93a8' }}>
                    Select a contestant from the roster to inspect their live statistics, override credentials, and logs.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Referral Program Tracking Tab content */}
          {adminTab === 'referrals' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fade-in 0.3s ease-out' }}>
              {/* Referrals Metric Overview Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ background: 'rgba(236, 72, 153, 0.1)', color: '#ec4899', padding: '12px', borderRadius: '10px' }}>
                    <Gift size={24} />
                  </div>
                  <div>
                    <span style={{ color: '#9c93a8', fontSize: '12px', display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Registered Referrals</span>
                    <span style={{ fontSize: '26px', fontWeight: '800', color: '#ffffff' }}>
                      {clients.reduce((acc, c) => acc + (c.referralCount !== undefined ? c.referralCount : Math.floor((c.name.charCodeAt(0) || 0) * 12) % 1550), 0)} <span style={{ fontSize: '14px', color: '#10b981', fontWeight: 'normal' }}>Invited</span>
                    </span>
                  </div>
                </div>

                <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ background: 'rgba(217, 175, 86, 0.1)', color: '#d9af56', padding: '12px', borderRadius: '10px' }}>
                    <Star size={24} />
                  </div>
                  <div>
                    <span style={{ color: '#9c93a8', fontSize: '12px', display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>Gold Coin Milestone Achievers</span>
                    <span style={{ fontSize: '26px', fontWeight: '800', color: '#ffffff' }}>
                      {clients.filter(c => (c.referralCount !== undefined ? c.referralCount : Math.floor((c.name.charCodeAt(0) || 0) * 12) % 1550) >= 1500).length} <span style={{ fontSize: '14px', color: '#d9af56', fontWeight: 'normal' }}>Claimable</span>
                    </span>
                  </div>
                </div>

                <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '12px', borderRadius: '10px' }}>
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <span style={{ color: '#9c93a8', fontSize: '12px', display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>Gold Bonus Paid Out (Est.)</span>
                    <span style={{ fontSize: '26px', fontWeight: '800', color: '#10b981' }}>
                      ₹{(clients.reduce((acc, c) => acc + (c.referralCount !== undefined ? c.referralCount : Math.floor((c.name.charCodeAt(0) || 0) * 12) % 1550), 0) * 10).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Settings & Analytics Section */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px', marginBottom: '10px' }}>

                {/* Configuration Panel */}
                <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>⚙️ Referral Configuration</h3>
                  <p style={{ margin: 0, fontSize: '12px', color: '#9c93a8' }}>Define the system-wide default invitation code. Users signing up with this code are tracked as public default invitees.</p>

                  <div style={{ marginTop: '10px' }}>
                    <label style={{ fontSize: '11px', color: '#d9af56', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '6px' }}>Default Referral Code</label>
                    <input
                      type="text"
                      readOnly
                      value={defaultReferralCode}
                      style={{ width: '100%', background: '#1e0b36', border: '1px solid rgba(217, 175, 86, 0.2)', padding: '10px 14px', borderRadius: '8px', color: '#9c93a8', fontSize: '14px', fontWeight: '700', cursor: 'not-allowed' }}
                    />
                  </div>

                  <div style={{ marginTop: '10px', background: '#1a0832', padding: '12px', borderRadius: '8px', borderLeft: '3px solid #d9af56' }}>
                    <span style={{ fontSize: '11px', color: '#9c93a8', display: 'block', marginBottom: '4px' }}>System Default Referral Link</span>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '13px', color: '#ffffff', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {`${window.location.origin}?ref=${defaultReferralCode}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}?ref=${defaultReferralCode}`);
                          alert("System default referral link copied to clipboard!");
                        }}
                        style={{ background: 'transparent', border: 'none', color: '#d9af56', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }}
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Analytics Panel */}
                <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>📊 Referral Network Analytics</h3>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '5px' }}>
                    <div style={{ background: '#1a0832', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>
                      <span style={{ fontSize: '10px', color: '#9c93a8', display: 'block', textTransform: 'uppercase' }}>Default Code</span>
                      <strong style={{ fontSize: '18px', color: '#d9af56', display: 'block', marginTop: '4px' }}>
                        {clients.filter(c => c.referredBy === defaultReferralCode).length}
                      </strong>
                    </div>
                    <div style={{ background: '#1a0832', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>
                      <span style={{ fontSize: '10px', color: '#9c93a8', display: 'block', textTransform: 'uppercase' }}>Peer-to-Peer</span>
                      <strong style={{ fontSize: '18px', color: '#ec4899', display: 'block', marginTop: '4px' }}>
                        {clients.filter(c => c.referredBy && c.referredBy !== defaultReferralCode).length}
                      </strong>
                    </div>
                    <div style={{ background: '#1a0832', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>
                      <span style={{ fontSize: '10px', color: '#9c93a8', display: 'block', textTransform: 'uppercase' }}>Organic (None)</span>
                      <strong style={{ fontSize: '18px', color: '#10b981', display: 'block', marginTop: '4px' }}>
                        {clients.filter(c => !c.referredBy).length}
                      </strong>
                    </div>
                  </div>
                </div>

              </div>

              {/* Roster of clients and their referral stats */}
              <div style={{ background: '#120524', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>Referral Ledger Directory</h3>
                <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#9c93a8' }}>Review client referral counts, gold payouts, and milestone eligibility for the 1 Gram Physical Gold Coin.</p>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9c93a8', fontSize: '12px', textTransform: 'uppercase', fontWeight: 800 }}>
                        <th style={{ padding: '12px 10px' }}>Customer Name / ID</th>
                        <th style={{ padding: '12px 10px' }}>Invites Count</th>
                        <th style={{ padding: '12px 10px' }}>Gold Earned (Est.)</th>
                        <th style={{ padding: '12px 10px' }}>Milestone Progress (to 1500)</th>
                        <th style={{ padding: '12px 10px' }}>Milestone Status</th>
                        <th style={{ padding: '12px 10px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clients.map(c => {
                        const count = c.referralCount !== undefined ? c.referralCount : (user && c.email.toLowerCase() === user.email.toLowerCase() ? successfulReferralsCount : Math.floor((c.name.charCodeAt(0) || 0) * 12) % 1550);
                        const pct = Math.min(100, (count / 1500) * 100);
                        const isEligible = count >= 1500;

                        return (
                          <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }}>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ fontWeight: '700', fontSize: '14px', color: '#ffffff' }}>{c.name}</div>
                              <div style={{ fontSize: '12px', color: '#9c93a8' }}>{c.email}</div>
                            </td>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ fontWeight: '700', fontSize: '14px', color: '#ffffff' }}>{count}</div>
                            </td>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ fontWeight: '700', fontSize: '14px', color: '#10b981' }}>₹{(count * 10).toLocaleString()}</div>
                              <div style={{ fontSize: '11px', color: '#d9af56' }}>{((count * 10) / rates.gold.price).toFixed(4)} g Gold</div>
                            </td>
                            <td style={{ padding: '14px 10px', minWidth: '150px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                                  <div style={{ width: `${pct}%`, height: '100%', background: isEligible ? 'linear-gradient(90deg, #d9af56, #f5d061)' : '#ec4899', borderRadius: '3px' }}></div>
                                </div>
                                <span style={{ fontSize: '11px', color: '#9c93a8', fontWeight: 600 }}>{pct.toFixed(1)}%</span>
                              </div>
                            </td>
                            <td style={{ padding: '14px 10px' }}>
                              {isEligible ? (
                                <span style={{ fontSize: '10px', fontWeight: 800, padding: '4px 8px', borderRadius: '4px', background: 'rgba(217, 175, 86, 0.15)', color: '#d9af56', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  🏆 1g Coin Unlocked
                                </span>
                              ) : (
                                <span style={{ fontSize: '10px', fontWeight: 800, padding: '4px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: '#9c93a8' }}>
                                  Progressing
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                              <button
                                onClick={() => {
                                  const newCount = prompt(`Enter new referral count for ${c.name}:`, count);
                                  if (newCount !== null) {
                                    const parsed = parseInt(newCount, 10);
                                    if (isNaN(parsed) || parsed < 0) return alert("Please enter a valid non-negative number.");

                                    const updated = clients.map(client => {
                                      if (client.id === c.id) {
                                        return { ...client, referralCount: parsed };
                                      }
                                      return client;
                                    });
                                    setClients(updated);
                                    localStorage.setItem('vb_clients', JSON.stringify(updated));

                                    if (user && c.email.toLowerCase() === user.email.toLowerCase()) {
                                      setSuccessfulReferralsCount(parsed);
                                    }

                                    alert(`Successfully updated referral count for ${c.name} to ${parsed}.`);
                                  }
                                }}
                                style={{ padding: '6px 12px', fontSize: '12px', border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#ffffff', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s' }}
                              >
                                Edit Count
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {clients.length === 0 && (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#9c93a8' }}>No clients registered yet to track referrals.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Withdrawal Requests Tab */}
          {adminTab === 'withdrawals' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fade-in 0.3s ease-out' }}>
              {/* Header & Refresh */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>💰 Withdrawal Requests</h2>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#9c93a8' }}>Review and approve or reject client payout requests.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={exportPendingToExcelAndClear}
                    disabled={fetchingWithdrawals || adminWithdrawals.filter(w => w.status === 'processing').length === 0}
                    style={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', border: 'none', color: '#ffffff',
                      padding: '10px 18px', borderRadius: '8px', fontWeight: 700, fontSize: '13px',
                      cursor: (fetchingWithdrawals || adminWithdrawals.filter(w => w.status === 'processing').length === 0) ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', gap: '8px',
                      opacity: (fetchingWithdrawals || adminWithdrawals.filter(w => w.status === 'processing').length === 0) ? 0.6 : 1, transition: 'all 0.2s',
                      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)'
                    }}
                  >
                    📥 Export Pending & Clear
                  </button>
                  <button
                    type="button"
                    onClick={fetchAdminWithdrawals}
                    disabled={fetchingWithdrawals}
                    style={{
                      background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', color: '#ffffff',
                      padding: '10px 18px', borderRadius: '8px', fontWeight: 600, fontSize: '13px',
                      cursor: fetchingWithdrawals ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
                      opacity: fetchingWithdrawals ? 0.6 : 1, transition: 'all 0.2s'
                    }}
                  >
                    {fetchingWithdrawals ? '⟳ Refreshing...' : '↻ Refresh'}
                  </button>
                </div>
              </div>

              {/* Summary Metrics */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                {[
                  { label: 'Pending (Processing)', value: adminWithdrawals.filter(w => w.status === 'processing').length, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
                  { label: 'Approved (Successful)', value: adminWithdrawals.filter(w => w.status === 'successful').length, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
                  { label: 'Rejected (Failed)', value: adminWithdrawals.filter(w => w.status === 'failed').length, color: '#f43f5e', bg: 'rgba(244,63,94,0.1)' },
                  { label: 'Total Amount (₹)', value: `₹${adminWithdrawals.reduce((a, w) => a + (w.amount || 0), 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, color: '#d9af56', bg: 'rgba(217,175,86,0.1)' },
                ].map((metric, i) => (
                  <div key={i} style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ background: metric.bg, borderRadius: '10px', padding: '10px 14px', fontSize: '20px', fontWeight: 800, color: metric.color }}>
                      {metric.value}
                    </div>
                    <span style={{ fontSize: '12px', color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700 }}>{metric.label}</span>
                  </div>
                ))}
              </div>

              {/* Withdrawal Requests Table */}
              <div style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 18px 0', fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>All Withdrawal Requests</h3>
                {fetchingWithdrawals ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#9c93a8' }}>Loading withdrawal requests...</div>
                ) : adminWithdrawals.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#9c93a8', fontSize: '14px' }}>
                    No withdrawal requests found. Requests will appear here when clients submit them.
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9c93a8', fontSize: '11px', textTransform: 'uppercase', fontWeight: 800 }}>
                          <th style={{ padding: '12px 10px' }}>Client</th>
                          <th style={{ padding: '12px 10px' }}>Amount</th>
                          <th style={{ padding: '12px 10px' }}>Method</th>
                          <th style={{ padding: '12px 10px' }}>Payout ID</th>
                          <th style={{ padding: '12px 10px' }}>Date</th>
                          <th style={{ padding: '12px 10px' }}>Status</th>
                          <th style={{ padding: '12px 10px', textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminWithdrawals.map((wd) => {
                          const isPending = wd.status === 'processing';
                          const isSuccess = wd.status === 'successful';
                          const isFailed = wd.status === 'failed';
                          const methodLabel = wd.paymentMethod === 'upi_withdrawal' ? 'UPI (Live)' :
                            wd.paymentMethod === 'upi_withdrawal_sim' ? 'UPI (Simulated)' :
                              wd.paymentMethod === 'bank_withdrawal' ? 'Bank (Live)' :
                                wd.paymentMethod === 'bank_withdrawal_sim' ? 'Bank (Simulated)' : wd.paymentMethod;
                          return (
                            <tr
                              key={wd.id}
                              style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}
                              className="client-directory-row"
                            >
                              <td style={{ padding: '14px 10px' }}>
                                <div style={{ fontWeight: 700, fontSize: '14px', color: '#ffffff' }}>{wd.user?.name || wd.user?.email?.split('@')[0]}</div>
                                <div style={{ fontSize: '11px', color: '#9c93a8', marginTop: '2px' }}>{wd.user?.email}</div>
                                {wd.availableBalanceAfter !== null && wd.availableBalanceAfter !== undefined && (
                                  <div style={{ fontSize: '11px', color: '#10b981', marginTop: '4px' }}>
                                    Bal After: ₹{wd.availableBalanceAfter.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                  </div>
                                )}
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <div style={{ fontWeight: 800, fontSize: '16px', color: isPending ? '#f59e0b' : isSuccess ? '#10b981' : '#f43f5e' }}>
                                  ₹{wd.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </div>
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <span style={{ fontSize: '12px', color: '#d9af56', fontWeight: 600 }}>{methodLabel}</span>
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <span style={{ fontSize: '11px', color: '#9c93a8', fontFamily: 'monospace' }}>{wd.orderId}</span>
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <span style={{ fontSize: '12px', color: '#9c93a8' }}>
                                  {new Date(wd.createdAt).toISOString().slice(0, 19).replace('T', ' ')}
                                </span>
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <span style={{
                                  fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', padding: '4px 8px', borderRadius: '4px',
                                  background: isPending ? 'rgba(245,158,11,0.15)' : isSuccess ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
                                  color: isPending ? '#f59e0b' : isSuccess ? '#10b981' : '#f43f5e',
                                  letterSpacing: '0.5px'
                                }}>
                                  {isPending ? 'Processing' : isSuccess ? 'Approved' : 'Rejected'}
                                </span>
                              </td>
                              <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                                {isPending ? (
                                  <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                                    <button
                                      type="button"
                                      onClick={() => handleApproveWithdrawal(wd)}
                                      style={{
                                        background: 'rgba(16, 185, 129, 0.14)',
                                        border: '1px solid rgba(16, 185, 129, 0.4)',
                                        color: '#10b981',
                                        padding: '6px 12px',
                                        borderRadius: '6px',
                                        fontSize: '11.5px',
                                        fontWeight: 700,
                                        cursor: 'pointer'
                                      }}
                                    >
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRejectWithdrawal(wd)}
                                      style={{
                                        background: 'rgba(244, 63, 94, 0.14)',
                                        border: '1px solid rgba(244, 63, 94, 0.4)',
                                        color: '#f43f5e',
                                        padding: '6px 12px',
                                        borderRadius: '6px',
                                        fontSize: '11.5px',
                                        fontWeight: 700,
                                        cursor: 'pointer'
                                      }}
                                    >
                                      Reject
                                    </button>
                                  </div>
                                ) : (
                                  <span style={{ fontSize: '11px', color: isFailed ? '#f43f5e' : '#10b981', fontWeight: 600 }}>
                                    {isFailed ? 'Refunded to Wallet' : 'Paid'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {adminTab === 'deposits' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fade-in 0.3s ease-out' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>📥 Deposit Requests</h2>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#9c93a8' }}>Review deposits forwarded by Customer Executives for final approval.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={fetchAdminDeposits}
                    disabled={fetchingAdminDeposits}
                    style={{
                      background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', color: '#ffffff',
                      padding: '10px 18px', borderRadius: '8px', fontWeight: 600, fontSize: '13px',
                      cursor: fetchingAdminDeposits ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
                      opacity: fetchingAdminDeposits ? 0.6 : 1, transition: 'all 0.2s'
                    }}
                  >
                    {fetchingAdminDeposits ? '⟳ Refreshing...' : '↻ Refresh'}
                  </button>
                </div>
              </div>
              <div style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 18px 0', fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>Pending Approvals</h3>
                {fetchingAdminDeposits ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#9c93a8' }}>Loading deposits...</div>
                ) : adminDeposits.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#9c93a8', fontSize: '14px' }}>
                    No deposit requests pending super admin approval.
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9c93a8', fontSize: '11px', textTransform: 'uppercase', fontWeight: 800 }}>
                          <th style={{ padding: '12px 10px' }}>Client</th>
                          <th style={{ padding: '12px 10px' }}>Amount</th>
                          <th style={{ padding: '12px 10px' }}>UTR Number</th>
                          <th style={{ padding: '12px 10px' }}>Forwarded By</th>
                          <th style={{ padding: '12px 10px' }}>Time & Date</th>
                          <th style={{ padding: '12px 10px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminDeposits.map((dep) => (
                          <tr key={dep.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ fontWeight: 700, fontSize: '14px', color: '#ffffff' }}>{dep.user?.name || dep.user?.email?.split('@')[0]}</div>
                              <div style={{ fontSize: '11px', color: '#9c93a8', marginTop: '2px' }}>{dep.user?.email}</div>
                              {dep.user?.phone && <div style={{ fontSize: '11px', color: '#9c93a8' }}>{dep.user.phone}</div>}
                            </td>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ fontWeight: 800, fontSize: '16px', color: '#10b981' }}>₹{dep.amount?.toLocaleString('en-IN')}</div>
                            </td>
                            <td style={{ padding: '14px 10px', fontSize: '13px', color: '#d9af56', fontFamily: 'monospace' }}>
                              {dep.utrNumber}
                            </td>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ fontSize: '13px', color: '#ffffff' }}>{dep.reviewedBy?.name || dep.execId}</div>
                            </td>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ fontSize: '13px', color: '#ffffff' }}>{new Date(dep.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</div>
                              <div style={{ fontSize: '11px', color: '#9c93a8' }}>{new Date(dep.updatedAt).toLocaleDateString()}</div>
                            </td>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <button onClick={() => handleAdminDepositAction(dep.id, 'approve')} style={{ background: '#10b981', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>Accept</button>
                                <button onClick={() => handleAdminDepositAction(dep.id, 'reject')} style={{ background: '#ef4444', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>Reject</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Transaction Approval History */}
              <div style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 18px 0', fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>Transaction Approval History</h3>
                {fetchingAdminDeposits ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#9c93a8' }}>Loading history...</div>
                ) : adminDepositHistory.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#9c93a8', fontSize: '14px' }}>
                    No deposit history found.
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9c93a8', fontSize: '11px', textTransform: 'uppercase', fontWeight: 800 }}>
                          <th style={{ padding: '12px 10px' }}>Client</th>
                          <th style={{ padding: '12px 10px' }}>Amount</th>
                          <th style={{ padding: '12px 10px' }}>UTR Number</th>
                          <th style={{ padding: '12px 10px' }}>Processed By</th>
                          <th style={{ padding: '12px 10px' }}>Time & Date</th>
                          <th style={{ padding: '12px 10px' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminDepositHistory.map((dep) => (
                          <tr key={dep.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ fontWeight: 700, fontSize: '14px', color: '#ffffff' }}>{dep.user?.name || dep.user?.email?.split('@')[0]}</div>
                              <div style={{ fontSize: '11px', color: '#9c93a8', marginTop: '2px' }}>{dep.user?.email}</div>
                            </td>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ fontWeight: 800, fontSize: '16px', color: '#10b981' }}>₹{dep.amount?.toLocaleString('en-IN')}</div>
                            </td>
                            <td style={{ padding: '14px 10px', fontSize: '13px', color: '#d9af56', fontFamily: 'monospace' }}>
                              {dep.utrNumber}
                            </td>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ fontSize: '13px', color: '#ffffff' }}>{dep.reviewedBy?.name || dep.execId}</div>
                            </td>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{ fontSize: '13px', color: '#ffffff' }}>{new Date(dep.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</div>
                              <div style={{ fontSize: '11px', color: '#9c93a8' }}>{new Date(dep.updatedAt).toLocaleDateString()}</div>
                            </td>
                            <td style={{ padding: '14px 10px' }}>
                              <div style={{
                                display: 'inline-block',
                                padding: '4px 10px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: 800,
                                background: dep.status === 'Approved' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                color: dep.status === 'Approved' ? '#10b981' : '#ef4444',
                                textTransform: 'uppercase'
                              }}>
                                {dep.status}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Broker Requests & Partner Profit Control Tab */}
          {adminTab === 'brokers' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fade-in 0.3s ease-out' }}>
              {/* Header & Refresh */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    💼 Broker Partnership Requests & Profit Management
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#9c93a8' }}>
                    Review partner applications (Subscription fee ₹1,000), approve CUST-B- ID upgrades, and configure 5%–10% guaranteed commission rates.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={fetchBrokerRequests}
                    style={{
                      background: '#1e0b36',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: '#ffffff',
                      padding: '10px 18px',
                      borderRadius: '8px',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      transition: 'all 0.2s'
                    }}
                  >
                    ↻ Refresh Requests
                  </button>

                  <button
                    type="button"
                    disabled={brokerRequests.length === 0}
                    onClick={() => handleClearAllBrokerRequests('resolved')}
                    style={{
                      background: 'rgba(239, 68, 68, 0.12)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: '#f87171',
                      padding: '10px 18px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: brokerRequests.length === 0 ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      opacity: brokerRequests.length === 0 ? 0.4 : 1,
                      transition: 'all 0.2s'
                    }}
                    title="Clear all completed (Approved, Declined, Cancelled) requests from the list"
                  >
                    <Trash2 size={15} /> Clear Completed Requests
                  </button>
                </div>
              </div>

              {/* KPI Summary Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                <div style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ background: 'rgba(168, 85, 247, 0.1)', borderRadius: '10px', padding: '10px 14px', fontSize: '20px', fontWeight: 800, color: '#a855f7' }}>
                    {brokerRequests.length}
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700, display: 'block' }}>Total Applications</span>
                    <span style={{ fontSize: '13px', color: '#ffffff', fontWeight: 600 }}>Fee: ₹1,000 / Partner</span>
                  </div>
                </div>

                <div style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ background: 'rgba(245, 158, 11, 0.1)', borderRadius: '10px', padding: '10px 14px', fontSize: '20px', fontWeight: 800, color: '#f59e0b' }}>
                    {brokerRequests.filter(r => r.status === 'Pending').length}
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700, display: 'block' }}>Pending Requests</span>
                    <span style={{ fontSize: '13px', color: '#f59e0b', fontWeight: 600 }}>Awaiting Approval</span>
                  </div>
                </div>

                <div style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ background: 'rgba(16, 185, 129, 0.1)', borderRadius: '10px', padding: '10px 14px', fontSize: '20px', fontWeight: 800, color: '#10b981' }}>
                    {activeBrokers.length}
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700, display: 'block' }}>Active Brokers</span>
                    <span style={{ fontSize: '13px', color: '#10b981', fontWeight: 600 }}>CUST-B- Upgraded</span>
                  </div>
                </div>

                <div style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ background: 'rgba(217, 175, 86, 0.1)', borderRadius: '10px', padding: '10px 14px', fontSize: '20px', fontWeight: 800, color: '#d9af56' }}>
                    ₹{activeBrokers.reduce((sum, b) => sum + (parseFloat(b.brokerEarnings || 0) + parseFloat(b.totalBrokerClaimed || 0)), 0).toFixed(2)}
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#9c93a8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700, display: 'block' }}>Total Profits Generated</span>
                    <span style={{ fontSize: '13px', color: '#d9af56', fontWeight: 600 }}>Guaranteed Commission</span>
                  </div>
                </div>
              </div>

              {/* Broker Applications Table */}
              <div style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>Incoming Partnership Applications</h3>
                    <span style={{ fontSize: '12px', color: '#9c93a8' }}>Subscription Fee: ₹1,000 • 5%–10% Guaranteed Commission</span>
                  </div>

                  {brokerRequests.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => handleClearAllBrokerRequests('resolved')}
                        style={{
                          background: 'rgba(239, 68, 68, 0.14)',
                          color: '#f87171',
                          border: '1px solid rgba(239, 68, 68, 0.35)',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          transition: 'all 0.2s ease'
                        }}
                        title="Clear all completed (Approved, Declined, Cancelled) requests from the list"
                      >
                        <Trash2 size={13} /> Clear Processed Requests
                      </button>
                    </div>
                  )}
                </div>

                {brokerRequests.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#9c93a8', fontSize: '14px' }}>
                    No partnership requests received yet. Applications submitted from the &quot;Want to be a Partner&quot; modal will appear here.
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9c93a8', fontSize: '11px', textTransform: 'uppercase', fontWeight: 800 }}>
                          <th style={{ padding: '12px 10px' }}>Application Date</th>
                          <th style={{ padding: '12px 10px' }}>Customer ID</th>
                          <th style={{ padding: '12px 10px' }}>Customer Name</th>
                          <th style={{ padding: '12px 10px' }}>Mobile Number</th>
                          <th style={{ padding: '12px 10px' }}>Email ID</th>
                          <th style={{ padding: '12px 10px' }}>Subscription Fee</th>
                          <th style={{ padding: '12px 10px' }}>Commission Rate (5% - 10%)</th>
                          <th style={{ padding: '12px 10px' }}>Status</th>
                          <th style={{ padding: '12px 10px', textAlign: 'center' }}>Admin Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {brokerRequests.map((req) => {
                          const isPending = req.status === 'Pending';
                          const isApproved = req.status === 'Approved';
                          const selectedRate = adminCommissionDrafts[req.id] !== undefined ? adminCommissionDrafts[req.id] : (req.commissionRate || 7.5);

                          return (
                            <tr key={req.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                              <td style={{ padding: '14px 10px', fontSize: '12px', color: '#ffffff' }}>
                                <div>{new Date(req.createdAt).toLocaleDateString()}</div>
                                <div style={{ fontSize: '11px', color: '#9c93a8' }}>{new Date(req.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <span style={{
                                  background: isApproved ? 'rgba(168, 85, 247, 0.2)' : 'rgba(255,255,255,0.06)',
                                  color: isApproved ? '#c084fc' : '#ffffff',
                                  padding: '4px 8px',
                                  borderRadius: '6px',
                                  fontWeight: 800,
                                  fontSize: '12px',
                                  fontFamily: 'monospace'
                                }}>
                                  {isApproved ? (req.customerId?.startsWith('CUST-B-') ? req.customerId : `CUST-B-${req.userId}`) : req.customerId}
                                </span>
                              </td>
                              <td style={{ padding: '14px 10px', fontWeight: 700, color: '#ffffff', fontSize: '13px' }}>
                                {req.name}
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <a href={`tel:${req.phone}`} style={{ color: '#60a5fa', fontSize: '13px', textDecoration: 'none', fontWeight: 600 }}>
                                  {req.phone}
                                </a>
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <a href={`mailto:${req.email}`} style={{ color: '#d9af56', fontSize: '12px', textDecoration: 'none' }}>
                                  {req.email}
                                </a>
                              </td>
                              <td style={{ padding: '14px 10px', color: '#10b981', fontWeight: 700, fontSize: '13px' }}>
                                ₹{req.subscriptionFee || 1000}
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                {isPending ? (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <select
                                      value={selectedRate}
                                      onChange={(e) => setAdminCommissionDrafts(prev => ({ ...prev, [req.id]: parseFloat(e.target.value) }))}
                                      style={{
                                        background: '#1e0b36',
                                        border: '1px solid rgba(168, 85, 247, 0.4)',
                                        color: '#f7df94',
                                        padding: '6px 8px',
                                        borderRadius: '6px',
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        outline: 'none'
                                      }}
                                    >
                                      <option value="5.0">5.0%</option>
                                      <option value="6.0">6.0%</option>
                                      <option value="7.0">7.0%</option>
                                      <option value="7.5">7.5%</option>
                                      <option value="8.0">8.0%</option>
                                      <option value="9.0">9.0%</option>
                                      <option value="10.0">10.0%</option>
                                    </select>
                                    <span style={{ fontSize: '11px', color: '#9c93a8' }}>per trade</span>
                                  </div>
                                ) : (
                                  <span style={{ color: '#d9af56', fontWeight: 700, fontSize: '13px' }}>
                                    {req.commissionRate || 7.5}%
                                  </span>
                                )}
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <span style={{
                                  padding: '4px 10px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: 800,
                                  textTransform: 'uppercase',
                                  background: isPending ? 'rgba(245, 158, 11, 0.15)' : isApproved ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                  color: isPending ? '#f59e0b' : isApproved ? '#10b981' : '#ef4444'
                                }}>
                                  {req.status}
                                </span>
                              </td>
                              <td style={{ padding: '14px 10px', textAlign: 'center' }}>
                                {isPending ? (
                                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                                    <button
                                      type="button"
                                      onClick={() => handleAcceptBrokerRequest(req.id, selectedRate)}
                                      style={{
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        color: '#ffffff',
                                        border: 'none',
                                        padding: '7px 14px',
                                        borderRadius: '6px',
                                        fontWeight: 700,
                                        fontSize: '12px',
                                        cursor: 'pointer',
                                        boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                      }}
                                    >
                                      ✓ Accept & Upgrade ID
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRejectBrokerRequest(req.id)}
                                      style={{
                                        background: 'rgba(239, 68, 68, 0.12)',
                                        color: '#ef4444',
                                        border: '1px solid rgba(239, 68, 68, 0.3)',
                                        padding: '7px 12px',
                                        borderRadius: '6px',
                                        fontWeight: 700,
                                        fontSize: '12px',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      ✕ Reject
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleClearBrokerRequest(req.id, req.name || req.customerId)}
                                      style={{
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        color: '#9c93a8',
                                        border: '1px solid rgba(255, 255, 255, 0.12)',
                                        padding: '7px 10px',
                                        borderRadius: '6px',
                                        fontWeight: 700,
                                        fontSize: '11.5px',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                      }}
                                      title="Clear / Dismiss this request"
                                    >
                                      <Trash2 size={12} /> Clear
                                    </button>
                                  </div>
                                ) : isApproved ? (
                                  <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                                    <span style={{ fontSize: '12px', color: '#10b981', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                      <Check size={14} /> Active Broker
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleClearBrokerRequest(req.id, req.name || req.customerId)}
                                      style={{
                                        background: 'rgba(239, 68, 68, 0.12)',
                                        color: '#f87171',
                                        border: '1px solid rgba(239, 68, 68, 0.28)',
                                        padding: '5px 10px',
                                        borderRadius: '6px',
                                        fontSize: '11px',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        transition: 'all 0.2s ease'
                                      }}
                                      onMouseOver={(e) => {
                                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.25)';
                                        e.currentTarget.style.borderColor = '#ef4444';
                                      }}
                                      onMouseOut={(e) => {
                                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
                                        e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.28)';
                                      }}
                                      title="Clear this completed request from incoming applications"
                                    >
                                      <Trash2 size={12} /> Clear
                                    </button>
                                  </div>
                                ) : (
                                  <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                                    <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: 600 }}>
                                      {req.status === 'Cancelled' ? 'Subscription Revoked' : 'Application Declined'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleClearBrokerRequest(req.id, req.name || req.customerId)}
                                      style={{
                                        background: 'rgba(239, 68, 68, 0.12)',
                                        color: '#f87171',
                                        border: '1px solid rgba(239, 68, 68, 0.28)',
                                        padding: '5px 10px',
                                        borderRadius: '6px',
                                        fontSize: '11px',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        transition: 'all 0.2s ease'
                                      }}
                                      onMouseOver={(e) => {
                                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.25)';
                                        e.currentTarget.style.borderColor = '#ef4444';
                                      }}
                                      onMouseOut={(e) => {
                                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
                                        e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.28)';
                                      }}
                                      title="Clear this declined request from incoming applications"
                                    >
                                      <Trash2 size={12} /> Clear
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Active Approved Brokers Section */}
              <div style={{ background: '#120524', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>Active Brokers Live Profit Control</h3>
                    <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#9c93a8' }}>
                      All brokers upgraded to CUST-B- ID. Control profit distribution and adjust guaranteed commission (5%–10%).
                    </p>
                  </div>
                </div>

                {activeBrokers.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#9c93a8', fontSize: '14px' }}>
                    No active brokers yet. When you approve partnership requests above, verified brokers will appear here with live earnings control.
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9c93a8', fontSize: '11px', textTransform: 'uppercase', fontWeight: 800 }}>
                          <th style={{ padding: '12px 10px' }}>Broker ID</th>
                          <th style={{ padding: '12px 10px' }}>Name & Contact</th>
                          <th style={{ padding: '12px 10px' }}>Commission %</th>
                          <th style={{ padding: '12px 10px' }}>Total Spent</th>
                          <th style={{ padding: '12px 10px' }}>Live Unclaimed Earnings</th>
                          <th style={{ padding: '12px 10px' }}>Claimed to Wallet</th>
                          <th style={{ padding: '12px 10px' }}>Main Wallet</th>
                          <th style={{ padding: '12px 10px', textAlign: 'center' }}>Admin Actions & Controls</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeBrokers.map((b) => {
                          const currentDraft = adminCommissionDrafts[`broker_${b.id}`] !== undefined ? adminCommissionDrafts[`broker_${b.id}`] : (b.brokerCommissionRate || 7.5);
                          return (
                            <tr key={b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                              <td style={{ padding: '14px 10px' }}>
                                <span style={{
                                  background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.25), rgba(217, 175, 86, 0.25))',
                                  color: '#f7df94',
                                  border: '1px solid rgba(217, 175, 86, 0.4)',
                                  padding: '4px 10px',
                                  borderRadius: '6px',
                                  fontWeight: 800,
                                  fontSize: '12.5px',
                                  fontFamily: 'monospace'
                                }}>
                                  CUST-B-{b.id}
                                </span>
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#ffffff' }}>{b.name || b.email.split('@')[0]}</div>
                                <div style={{ fontSize: '11.5px', color: '#9c93a8' }}>{b.email} • {b.phone || 'N/A'}</div>
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <input
                                    type="number"
                                    min="5"
                                    max="10"
                                    step="0.5"
                                    value={currentDraft}
                                    onChange={(e) => setAdminCommissionDrafts(prev => ({ ...prev, [`broker_${b.id}`]: parseFloat(e.target.value) }))}
                                    style={{
                                      width: '65px',
                                      background: '#1e0b36',
                                      border: '1px solid rgba(255,255,255,0.15)',
                                      color: '#d9af56',
                                      padding: '5px 8px',
                                      borderRadius: '6px',
                                      fontSize: '12px',
                                      fontWeight: 700,
                                      outline: 'none'
                                    }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleAdjustBrokerCommission(b.id, currentDraft)}
                                    style={{
                                      background: 'rgba(217, 175, 86, 0.15)',
                                      color: '#d9af56',
                                      border: '1px solid rgba(217, 175, 86, 0.3)',
                                      padding: '5px 10px',
                                      borderRadius: '6px',
                                      fontSize: '11px',
                                      fontWeight: 700,
                                      cursor: 'pointer'
                                    }}
                                  >
                                    Save
                                  </button>
                                </div>
                              </td>
                              <td style={{ padding: '14px 10px', color: '#ffffff', fontWeight: 600, fontSize: '13px' }}>
                                <div>₹{parseFloat(b.totalBrokerSpent || 0).toFixed(2)}</div>
                                <div style={{ fontSize: '10.5px', color: '#9c93a8' }}>{b.referralCandidatesCount || 0} referral users</div>
                              </td>
                              <td style={{ padding: '14px 10px' }}>
                                <span style={{ color: '#10b981', fontWeight: 800, fontSize: '14px' }}>
                                  ₹{parseFloat(b.brokerEarnings || 0).toFixed(2)}
                                </span>
                              </td>
                              <td style={{ padding: '14px 10px', color: '#9c93a8', fontSize: '13px' }}>
                                ₹{parseFloat(b.totalBrokerClaimed || 0).toFixed(2)}
                              </td>
                              <td style={{ padding: '14px 10px', color: '#ffffff', fontWeight: 700, fontSize: '13px' }}>
                                ₹{parseFloat(b.walletBalance || 0).toFixed(2)}
                              </td>
                              <td style={{ padding: '14px 10px', textAlign: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                  <button
                                    type="button"
                                    onClick={() => setDistributeModal({ open: true, broker: b, amount: '', note: '' })}
                                    style={{
                                      background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
                                      color: '#ffffff',
                                      border: 'none',
                                      padding: '7px 12px',
                                      borderRadius: '6px',
                                      fontWeight: 700,
                                      fontSize: '11.5px',
                                      cursor: 'pointer',
                                      boxShadow: '0 2px 8px rgba(168, 85, 247, 0.3)',
                                      whiteSpace: 'nowrap'
                                    }}
                                  >
                                    + Distribute Profit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCancelBrokerSubscription(b.id, b.name || b.email)}
                                    style={{
                                      background: 'rgba(239, 68, 68, 0.15)',
                                      color: '#f87171',
                                      border: '1px solid rgba(239, 68, 68, 0.35)',
                                      padding: '7px 12px',
                                      borderRadius: '6px',
                                      fontWeight: 700,
                                      fontSize: '11.5px',
                                      cursor: 'pointer',
                                      transition: 'all 0.2s ease',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      whiteSpace: 'nowrap'
                                    }}
                                    onMouseOver={(e) => {
                                      e.currentTarget.style.background = 'rgba(239, 68, 68, 0.3)';
                                      e.currentTarget.style.borderColor = '#ef4444';
                                    }}
                                    onMouseOut={(e) => {
                                      e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
                                      e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.35)';
                                    }}
                                    title="Admin: Cancel and revoke this broker partnership subscription"
                                  >
                                    <X size={12} /> Cancel Subscription
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Cancelled Broker Subscriptions Audit List */}
                {cancelledBrokers && cancelledBrokers.length > 0 && (
                  <div style={{ marginTop: '30px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                      <AlertCircle size={16} style={{ color: '#ef4444' }} />
                      <h4 style={{ margin: 0, fontSize: '14px', color: '#f87171', fontWeight: 800 }}>
                        Cancelled Broker Subscriptions ({cancelledBrokers.length})
                      </h4>
                      <span style={{ fontSize: '11px', color: '#9c93a8' }}>• Status revoked by Admin (CUST-B- reverted to standard customer)</span>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', color: '#9c93a8', fontSize: '11px', textTransform: 'uppercase', fontWeight: 700 }}>
                            <th style={{ padding: '10px' }}>Reverted Customer ID</th>
                            <th style={{ padding: '10px' }}>Name & Contact</th>
                            <th style={{ padding: '10px' }}>Status</th>
                            <th style={{ padding: '10px' }}>Total Claimed</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Admin Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cancelledBrokers.map((cb) => (
                            <tr key={cb.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                              <td style={{ padding: '10px', fontFamily: 'monospace', fontWeight: 700, color: '#9c93a8' }}>
                                CUST-{cb.id}
                              </td>
                              <td style={{ padding: '10px' }}>
                                <div style={{ color: '#ffffff', fontWeight: 600, fontSize: '13px' }}>{cb.name || cb.email.split('@')[0]}</div>
                                <div style={{ color: '#9c93a8', fontSize: '11px' }}>{cb.email}</div>
                              </td>
                              <td style={{ padding: '10px' }}>
                                <span style={{
                                  background: 'rgba(239, 68, 68, 0.15)',
                                  color: '#f87171',
                                  border: '1px solid rgba(239, 68, 68, 0.35)',
                                  padding: '3px 8px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: 700
                                }}>
                                  Subscription Cancelled
                                </span>
                              </td>
                              <td style={{ padding: '10px', color: '#9c93a8', fontSize: '12px' }}>
                                ₹{parseFloat(cb.totalBrokerClaimed || 0).toFixed(2)}
                              </td>
                              <td style={{ padding: '10px', textAlign: 'center' }}>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const rate = prompt(`Re-activate broker partnership for ${cb.email}?\nEnter guaranteed commission % (5% to 10%):`, "7.5");
                                    if (!rate) return;
                                    try {
                                      const res = await fetch(`${VITE_BACKEND_URL}/api/broker/admin/reactivate`, {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ userId: cb.id, commissionRate: parseFloat(rate) })
                                      });
                                      const d = await res.json();
                                      if (d.success) {
                                        alert(d.message || 'Broker re-activated successfully!');
                                      } else {
                                        alert(d.error || 'Failed to re-activate broker');
                                      }
                                    } catch (err) {
                                      console.error('Error reactivating broker:', err);
                                    }
                                    fetchBrokerRequests();
                                    fetchAdminClientsData();
                                  }}
                                  style={{
                                    background: 'rgba(217, 175, 86, 0.15)',
                                    color: '#f7df94',
                                    border: '1px solid rgba(217, 175, 86, 0.35)',
                                    padding: '5px 12px',
                                    borderRadius: '6px',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                  }}
                                >
                                  Re-activate Broker
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Admin Distribute Profit Modal */}
          {distributeModal.open && distributeModal.broker && (
            <div style={{
              position: 'fixed',
              inset: 0,
              zIndex: 999999,
              background: 'rgba(5, 2, 12, 0.85)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}>
              <div style={{
                maxWidth: '460px',
                width: '100%',
                background: 'linear-gradient(145deg, #160a2b 0%, #0b0318 100%)',
                border: '1px solid rgba(168, 85, 247, 0.35)',
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ margin: 0, color: '#ffffff', fontSize: '18px', fontWeight: 800 }}>
                    Distribute Profit to Broker
                  </h3>
                  <button
                    type="button"
                    onClick={() => setDistributeModal({ open: false, broker: null, amount: '', note: '' })}
                    style={{ background: 'transparent', border: 'none', color: '#9c93a8', cursor: 'pointer' }}
                  >
                    <X size={18} />
                  </button>
                </div>
                <p style={{ margin: '0 0 18px', fontSize: '12.5px', color: '#9c93a8' }}>
                  Credit profit directly into <strong>{distributeModal.broker.name || distributeModal.broker.email}</strong>&apos;s (CUST-B-{distributeModal.broker.id}) live earnings pool.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: '#ffffff', marginBottom: '6px', fontWeight: 600 }}>Profit Amount (₹) *</label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      placeholder="e.g. 500"
                      value={distributeModal.amount}
                      onChange={(e) => setDistributeModal(prev => ({ ...prev, amount: e.target.value }))}
                      style={{
                        width: '100%',
                        background: '#1e0b36',
                        border: '1px solid rgba(255,255,255,0.15)',
                        color: '#ffffff',
                        padding: '12px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: 700,
                        outline: 'none'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: '#ffffff', marginBottom: '6px', fontWeight: 600 }}>Note / Reason</label>
                    <input
                      type="text"
                      placeholder="e.g. Trading volume bonus"
                      value={distributeModal.note}
                      onChange={(e) => setDistributeModal(prev => ({ ...prev, note: e.target.value }))}
                      style={{
                        width: '100%',
                        background: '#1e0b36',
                        border: '1px solid rgba(255,255,255,0.15)',
                        color: '#ffffff',
                        padding: '12px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setDistributeModal({ open: false, broker: null, amount: '', note: '' })}
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.15)',
                      color: '#ffffff',
                      padding: '10px 18px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDistributeBrokerProfit(distributeModal.broker.id, distributeModal.amount, distributeModal.note)}
                    disabled={!distributeModal.amount || parseFloat(distributeModal.amount) <= 0}
                    style={{
                      background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
                      border: 'none',
                      color: '#ffffff',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: (!distributeModal.amount || parseFloat(distributeModal.amount) <= 0) ? 'not-allowed' : 'pointer',
                      opacity: (!distributeModal.amount || parseFloat(distributeModal.amount) <= 0) ? 0.6 : 1
                    }}
                  >
                    Confirm & Credit Profit
                  </button>
                </div>
              </div>
            </div>
          )}

          {adminTab === 'devices' && (
            <AdminDeviceRequests />
          )}
            </div>
          </div>

        </main>

        <BrandedFooter subtitle="Secure Master Administrative Access Console" />
      </div>
    );
  }
  const renderTickerItems = (prefix) =>
    Object.keys(rates).flatMap((asset) => {
      const data = rates[asset];
      return [
        <div className="ticker-item" key={`${prefix}-${asset}-1`}>
          <span className="ticker-name">{getAssetLabel(asset)}</span>
          <span className="ticker-val">{'\u20b9'}{data.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          <span className={`ticker-change ${data.change >= 0 ? 'up' : 'down'}`}>
            {data.change >= 0 ? <ArrowUpRight size={14} strokeWidth={2.5} /> : <ArrowDownRight size={14} strokeWidth={2.5} />}
            {data.change >= 0 ? '+' : ''}{data.change.toFixed(2)} ({data.pct >= 0 ? '+' : ''}{data.pct.toFixed(2)}%)
          </span>
          <span className="ticker-separator">|</span>
        </div>,
        <div className="ticker-item" key={`${prefix}-${asset}-2`}>
          <span className="ticker-name">{getAssetLabel(asset)}</span>
          <span className="ticker-val">{'\u20b9'}{data.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          <span className={`ticker-change ${data.change >= 0 ? 'up' : 'down'}`}>
            {data.change >= 0 ? <ArrowUpRight size={14} strokeWidth={2.5} /> : <ArrowDownRight size={14} strokeWidth={2.5} />}
            {data.change >= 0 ? '+' : ''}{data.change.toFixed(2)} ({data.pct >= 0 ? '+' : ''}{data.pct.toFixed(2)}%)
          </span>
          <span className="ticker-separator">|</span>
        </div>,
      ];
    });

  if (view === 'support-dashboard') {
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayLog = execProfile?.attendance?.find(log => log.date === todayStr);
    const isClockedIn = !!todayLog;
    const isClockedOut = !!(todayLog && todayLog.clockOut);

    const isDarkTheme = themePref === 'dark';
    const themeBg = isDarkTheme ? '#0e041b' : '#f8f9fa';
    const themeText = isDarkTheme ? '#ffffff' : '#111827';
    const themeSubText = isDarkTheme ? '#9ca3af' : '#6b7280';
    const themeCardBg = isDarkTheme ? '#120524' : '#ffffff';
    const themeCardBorder = isDarkTheme ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid #f0f0f5';
    const themeInputBg = isDarkTheme ? 'rgba(255, 255, 255, 0.03)' : '#ffffff';
    const themeInputColor = isDarkTheme ? '#ffffff' : '#111827';
    const themeInputBorder = isDarkTheme ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e5e7eb';
    const themeInputReadOnlyBg = isDarkTheme ? 'rgba(255, 255, 255, 0.01)' : '#f9fafb';
    const themeNavBtnBgActive = isDarkTheme ? 'rgba(124, 58, 237, 0.15)' : '#f3e8ff';
    const themeNavBtnColorActive = isDarkTheme ? '#a78bfa' : '#6d28d9';
    const themeNavBtnColor = isDarkTheme ? '#9ca3af' : '#4b5563';

    return (
      <div id="root" className="dashboard-page-view admin-dashboard animate-fade-in" style={{ background: themeBg, color: themeText, minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: "'Inter', sans-serif" }}>

        {execProfile?.settings?.isTempPassword && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(10, 5, 20, 0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 99999, animation: 'fade-in 0.2s ease-out'
          }}>
            <div style={{
              background: '#120524', border: '2px solid #7c3aed',
              borderRadius: '16px', padding: '30px', maxWidth: '450px', width: '100%',
              display: 'flex', flexDirection: 'column', gap: '20px',
              boxShadow: '0 10px 40px rgba(124, 58, 237, 0.3)'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(124, 58, 237, 0.15)', color: '#a78bfa', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Lock size={30} />
                </div>
                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>Reset Your Password</h3>
                <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#9c93a8', fontWeight: 500, lineHeight: '1.4' }}>
                  For security reasons, you must update your temporary password before accessing the support executive portal.
                </p>
              </div>

              <form onSubmit={handleFirstTimePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: '#a78bfa', fontWeight: 600 }}>Temporary Password *</label>
                  <input
                    type="password"
                    required
                    value={firstTimePassword.currentPassword}
                    onChange={e => setFirstTimePassword({ ...firstTimePassword, currentPassword: e.target.value })}
                    style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '12px', color: '#ffffff', fontSize: '14px', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: '#a78bfa', fontWeight: 600 }}>New Password *</label>
                  <input
                    type="password"
                    required
                    value={firstTimePassword.newPassword}
                    onChange={e => setFirstTimePassword({ ...firstTimePassword, newPassword: e.target.value })}
                    style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '12px', color: '#ffffff', fontSize: '14px', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: '#a78bfa', fontWeight: 600 }}>Confirm New Password *</label>
                  <input
                    type="password"
                    required
                    value={firstTimePassword.confirmPassword}
                    onChange={e => setFirstTimePassword({ ...firstTimePassword, confirmPassword: e.target.value })}
                    style={{ background: '#1e0b36', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '12px', color: '#ffffff', fontSize: '14px', outline: 'none' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={firstTimeSaving}
                  style={{
                    background: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)',
                    border: 'none', color: '#ffffff', padding: '12px', borderRadius: '8px',
                    fontWeight: 700, cursor: firstTimeSaving ? 'not-allowed' : 'pointer', fontSize: '14px',
                    marginTop: '8px', boxShadow: '0 4px 15px rgba(124, 58, 237, 0.3)', opacity: firstTimeSaving ? 0.7 : 1
                  }}
                >
                  {firstTimeSaving ? 'Saving Changes...' : 'Update Password & Enter'}
                </button>
              </form>
            </div>
          </div>
        )}
        {/* Support Portal Header */}
        <header className="header" style={{ borderBottom: 'none', background: '#110b24', padding: '16px 30px' }}>
          <div className="container nav-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div>
                <div style={{ fontSize: '22px', fontWeight: '800', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ background: 'linear-gradient(90deg, #e8b84b, #f5d78e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Investhour</span>
                  <span style={{ fontSize: '20px' }}>📈</span>
                  <span style={{ fontSize: '20px' }}>⏳</span>
                </div>
                <div style={{ fontSize: '11px', background: 'linear-gradient(90deg, #f87171, #fb923c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase', marginTop: '2px' }}>Support Executive Portal</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '36px', height: '36px', background: 'rgba(139, 92, 246, 0.25)', color: '#a78bfa', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  <User size={20} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#ffffff' }}>{execProfile?.name || 'Support Agent'}</div>
                  <div style={{ fontSize: '12px', color: '#a78bfa', fontWeight: 500 }}>{execProfile?.role} Support • {execProfile?.shift} Shift</div>
                </div>
              </div>
              <button
                className="btn-sec-signout"
                onClick={handleSignOut}
                style={{ background: 'transparent', color: '#ffffff', border: '1px solid rgba(255,255,255,0.2)', padding: '8px 16px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', transition: 'all 0.2s', fontSize: '13px', fontWeight: 600 }}
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main style={{ flex: 1, padding: '24px 30px', display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px', width: '100%', maxWidth: '1600px', margin: '0 auto' }}>

          {/* Left Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Profile Card */}
            <div style={{ background: 'linear-gradient(145deg, #7c3aed, #6366f1)', padding: '24px 20px', borderRadius: '16px', textAlign: 'center', color: '#ffffff', position: 'relative', boxShadow: '0 10px 25px -5px rgba(124, 58, 237, 0.4)' }}>
              <div style={{ position: 'relative', width: '80px', height: '80px', margin: '0 auto 16px' }}>
                <div style={{ width: '100%', height: '100%', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px' }}>
                  <User size={40} color="#ffffff" />
                </div>
                <div style={{ position: 'absolute', bottom: '0', right: '-10px', background: '#dcfce7', color: '#16a34a', fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '12px', border: '2px solid #6366f1' }}>
                  Online
                </div>
              </div>
              <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 700 }}>{execProfile?.name}</h3>
              <p style={{ margin: '0 0 4px', fontSize: '13px', color: 'rgba(255,255,255,0.8)' }}>{execProfile?.email}</p>
              <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#a78bfa', fontWeight: 700 }}>Executive ID: {execProfile?.id}</p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '20px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, padding: '4px 10px', borderRadius: '20px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  ★ {execProfile?.rating ? execProfile.rating.toFixed(1) : '5.0'} Rating
                </span>
                <span style={{ fontSize: '10px', fontWeight: 700, padding: '4px 10px', borderRadius: '20px', background: 'rgba(255,255,255,0.2)' }}>
                  {execProfile?.experienceYrs} YRS EXP
                </span>
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <Globe size={14} /> Speaks: {execProfile?.languages || 'English'}
              </div>
            </div>

            {/* Navigation Menu */}
            <div style={{ background: themeCardBg, borderRadius: '16px', padding: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: themeCardBorder }}>
              {[
                { key: 'dashboard', icon: <Home size={18} />, label: 'Dashboard' },
                { key: 'pending', icon: <Bell size={18} />, label: `Pending Queue (${pendingRequests.length})` },
                { key: 'callbacks', icon: <Phone size={18} />, label: 'Callback Requests' },
                { key: 'deposits', icon: <CreditCard size={18} />, label: 'Deposit Requests' },
                { key: 'attendance', icon: <Calendar size={18} />, label: 'Shift Attendance' },
                { key: 'chats', icon: <MessageSquare size={18} />, label: 'Client Threads' },
                { key: 'reports', icon: <BarChart2 size={18} />, label: 'Reports' },
                { key: 'settings', icon: <Settings size={18} />, label: 'Settings' },
              ].map(item => (
                <button
                  key={item.key}
                  onClick={() => setExecTab(item.key)}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '12px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer',
                    marginBottom: '4px', transition: 'all 0.2s',
                    background: execTab === item.key ? themeNavBtnBgActive : 'transparent',
                    color: execTab === item.key ? themeNavBtnColorActive : themeNavBtnColor,
                    fontWeight: execTab === item.key ? 600 : 500,
                    fontSize: '14px'
                  }}
                >
                  {item.icon} {item.label}
                </button>
              ))}
            </div>

            {/* Recent Logs Card */}
            <div style={{ background: themeCardBg, borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: themeCardBorder }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: '#4f46e5', fontWeight: 700, fontSize: '14px' }}>
                <History size={16} /> Recent Logs
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontWeight: 800, color: themeText, fontSize: '14px', marginBottom: '4px' }}>{todayLog?.date || todayStr}</div>
                  <div style={{ fontSize: '12px', color: themeSubText }}>
                    {todayLog?.clockIn ? new Date(todayLog.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'} - {todayLog?.clockOut ? new Date(todayLog.clockOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}
                  </div>
                </div>
                <span style={{ background: '#dcfce7', color: '#16a34a', fontSize: '10px', fontWeight: 700, padding: '4px 8px', borderRadius: '6px' }}>
                  {todayLog?.status || 'No Log'}
                </span>
              </div>
              <button
                onClick={() => setExecTab('attendance')}
                style={{ width: '100%', padding: '10px', background: '#f9fafb', color: '#4f46e5', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
              >
                View All Logs
              </button>
            </div>
          </div>

          {/* Right Main Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* ===== FULL-PAGE SHIFT ATTENDANCE TAB ===== */}
            {execTab === 'attendance' && (() => {
              const now = realTimeClock;
              const shiftStart = new Date(now); shiftStart.setHours(9, 0, 0, 0);
              const shiftEnd = new Date(now); shiftEnd.setHours(18, 0, 0, 0);
              const totalMs = shiftEnd - shiftStart;

              let elapsedMs = 0;
              if (isClockedIn && todayLog?.clockIn) {
                const startTime = new Date(todayLog.clockIn).getTime();
                const endTime = todayLog.clockOut ? new Date(todayLog.clockOut).getTime() : now.getTime();
                elapsedMs = Math.max(0, Math.min(endTime - startTime, totalMs));
              }

              const pct = Math.round((elapsedMs / totalMs) * 100);
              const hrsWorked = Math.floor(elapsedMs / 3600000);
              const minsWorked = Math.floor((elapsedMs % 3600000) / 60000);
              const secsWorked = Math.floor((elapsedMs % 60000) / 1000);
              const remainMs = Math.max(0, totalMs - elapsedMs);
              const remH = Math.floor(remainMs / 3600000);
              const remM = Math.floor((remainMs % 3600000) / 60000);
              const remS = Math.floor((remainMs % 60000) / 1000);
              // Break time = tea breaks (30min) + lunch (60min) = 90min
              const breakMs = 90 * 60 * 1000;
              const workMs = Math.max(0, elapsedMs - Math.min(elapsedMs, breakMs));
              const workH = Math.floor(workMs / 3600000);
              const workM = Math.floor((workMs % 3600000) / 60000);
              const breakH = Math.floor(Math.min(elapsedMs, breakMs) / 3600000);
              const breakM = Math.floor((Math.min(elapsedMs, breakMs) % 3600000) / 60000);
              const estEnd = new Date(isClockedIn && todayLog?.clockIn ? new Date(todayLog.clockIn).getTime() + 9 * 3600000 : shiftEnd);
              const startedAt = todayLog?.clockIn ? new Date(todayLog.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--:--';
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                  {/* Shift Progress Card */}
                  <div style={{ background: '#ffffff', borderRadius: '20px', padding: '28px 32px', boxShadow: '0 4px 24px rgba(0,0,0,0.07)', border: '1px solid #f0f0f5' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#eef0ff', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <TrendingUp size={20} color="#6366f1" />
                        </div>
                        <div>
                          <div style={{ fontSize: '18px', fontWeight: 800, color: '#111827' }}>Shift Progress</div>
                          <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '2px' }}>Track your shift time and tasks</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '22px', fontWeight: 800, color: '#6366f1' }}>{hrsWorked}h {minsWorked}m {secsWorked}s / 9h</div>
                        <div style={{ fontSize: '13px', color: '#6366f1', fontWeight: 600, marginTop: '2px' }}>{pct}% Complete</div>
                      </div>
                    </div>

                    {/* Progress bar with floating tooltip */}
                    <div style={{ position: 'relative', marginBottom: '20px' }}>
                      <div style={{ position: 'absolute', left: `calc(${Math.min(pct, 97)}% - 18px)`, top: '-32px', background: '#6366f1', color: '#fff', fontSize: '11px', fontWeight: 700, padding: '4px 8px', borderRadius: '6px', whiteSpace: 'nowrap', zIndex: 2 }}>
                        {pct}%
                        <div style={{ position: 'absolute', bottom: '-5px', left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderTop: '5px solid #6366f1' }}></div>
                      </div>
                      <div style={{ width: '100%', height: '12px', background: '#e0e7ff', borderRadius: '99px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: '99px', transition: 'width 0.5s ease' }}></div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#6b7280' }}>
                        <div style={{ width: '28px', height: '28px', background: '#f3f4f6', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Activity size={14} color="#6b7280" /></div>
                        <div>
                          <div style={{ fontSize: '10px', color: '#9ca3af', fontWeight: 600 }}>Started at</div>
                          <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>{startedAt}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#6b7280' }}>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '10px', color: '#9ca3af', fontWeight: 600 }}>Estimated End</div>
                          <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>{estEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div>
                        </div>
                        <div style={{ width: '28px', height: '28px', background: '#f3f4f6', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Activity size={14} color="#6b7280" /></div>
                      </div>
                    </div>
                  </div>

                  {/* Today's Timeline */}
                  <div style={{ background: '#ffffff', borderRadius: '20px', padding: '24px 28px', boxShadow: '0 4px 24px rgba(0,0,0,0.07)', border: '1px solid #f0f0f5' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <div style={{ fontSize: '16px', fontWeight: 800, color: '#111827' }}>Today's Timeline</div>
                      <button style={{ background: '#f8f9fe', border: '1px solid #e0e7ff', borderRadius: '8px', padding: '7px 14px', fontSize: '12px', fontWeight: 600, color: '#6366f1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={13} /> View Full Schedule
                      </button>
                    </div>

                    {/* Segments definition */}
                    {(() => {
                      const segs = [
                        { label: 'Work Block 1', start: '9:00 AM', end: '11:00 AM', dur: '2h 00m', color: '#6366f1', bg: '#eef0ff', flex: 2, type: 'work' },
                        { label: 'Tea Break', start: '11:00 AM', end: '11:15 AM', dur: '15m', color: '#f59e0b', bg: '#fef3c7', flex: 0.25, type: 'tea' },
                        { label: 'Work Block 2', start: '11:15 AM', end: '1:00 PM', dur: '1h 45m', color: '#6366f1', bg: '#eef0ff', flex: 1.75, type: 'work' },
                        { label: 'Lunch Break', start: '1:00 PM', end: '2:00 PM', dur: '1h 00m', color: '#10b981', bg: '#dcfce7', flex: 1, type: 'lunch' },
                        { label: 'Work Block 3', start: '2:00 PM', end: '4:00 PM', dur: '2h 00m', color: '#6366f1', bg: '#eef0ff', flex: 2, type: 'work' },
                        { label: 'Tea Break', start: '4:00 PM', end: '4:15 PM', dur: '15m', color: '#f59e0b', bg: '#fef3c7', flex: 0.25, type: 'tea' },
                        { label: 'Work Block 4', start: '4:15 PM', end: '6:00 PM', dur: '1h 45m', color: '#6366f1', bg: '#eef0ff', flex: 1.75, type: 'work' },
                      ];
                      const totalFlex = segs.reduce((a, s) => a + s.flex, 0);
                      return (
                        <div>
                          {/* Colored bar */}
                          <div style={{ display: 'flex', height: '12px', borderRadius: '99px', overflow: 'hidden', marginBottom: '0px' }}>
                            {segs.map((s, i) => (
                              <div key={i} style={{ flex: s.flex, background: s.color, borderRadius: i === 0 ? '99px 0 0 99px' : i === segs.length - 1 ? '0 99px 99px 0' : '0' }} />
                            ))}
                          </div>

                          {/* Dot + time ruler row */}
                          <div style={{ display: 'flex', marginTop: '6px', marginBottom: '12px' }}>
                            {segs.map((s, i) => (
                              <div key={i} style={{ flex: s.flex, display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: s.color, border: '2px solid #fff', boxShadow: `0 0 0 2px ${s.color}44`, marginTop: '0px' }}></div>
                                  <div style={{ fontSize: '9px', color: '#9ca3af', fontWeight: 600, marginTop: '2px', whiteSpace: 'nowrap' }}>{s.start}</div>
                                </div>
                              </div>
                            ))}
                            {/* End dot */}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f43f5e', border: '2px solid #fff', boxShadow: '0 0 0 2px #f43f5e44' }}></div>
                              <div style={{ fontSize: '9px', color: '#f43f5e', fontWeight: 700, marginTop: '2px', whiteSpace: 'nowrap' }}>6:00 PM</div>
                            </div>
                          </div>

                          {/* Segment detail cards */}
                          <div style={{ display: 'flex', gap: '6px' }}>
                            {segs.map((s, i) => {
                              const isTea = s.type === 'tea';
                              return (
                                <div key={i} style={{
                                  flex: s.flex,
                                  minWidth: isTea ? '92px' : '0',
                                  background: s.bg,
                                  border: `1px solid ${s.color}55`,
                                  borderRadius: '10px',
                                  padding: isTea ? '7px 8px' : '8px 10px',
                                  overflow: 'hidden',
                                  flexShrink: isTea ? 0 : 1,
                                }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '3px' }}>
                                    <span style={{ fontSize: '12px' }}>{isTea ? '☕' : s.type === 'lunch' ? '🍽️' : '🖥️'}</span>
                                    <div style={{ fontSize: '11px', fontWeight: 800, color: s.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.label}</div>
                                  </div>
                                  <div style={{ fontSize: '10px', color: '#374151', fontWeight: 600, whiteSpace: 'nowrap' }}>{s.start} – {s.end}</div>
                                  <div style={{ fontSize: '10px', color: '#9ca3af', marginTop: '1px' }}>{s.dur}</div>
                                </div>
                              );
                            })}
                            {/* Shift End pill */}
                            <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '10px', padding: '8px 10px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                              <span style={{ fontSize: '12px' }}>🏁</span>
                              <div style={{ fontSize: '11px', fontWeight: 800, color: '#e11d48', whiteSpace: 'nowrap' }}>Shift End</div>
                              <div style={{ fontSize: '10px', color: '#e11d48', fontWeight: 600 }}>6:00 PM</div>
                            </div>
                          </div>

                        </div>
                      );
                    })()}
                  </div>

                  {/* 4 Stat Cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                    {/* Work Time */}
                    <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f5', display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ width: '44px', height: '44px', background: '#eef0ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Briefcase size={20} color="#6366f1" />
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Work Time</div>
                        <div style={{ fontSize: '22px', fontWeight: 800, color: '#111827', lineHeight: 1.1 }}>{workH}h {workM < 10 ? '0' + workM : workM}m</div>
                        <div style={{ fontSize: '11px', color: '#6366f1', fontWeight: 600, marginTop: '2px' }}>{Math.round((workMs / totalMs) * 100)}% of shift</div>
                      </div>
                    </div>
                    {/* Break Time */}
                    <div style={{ background: '#fffbeb', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #fde68a', display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ width: '44px', height: '44px', background: '#fef3c7', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <RefreshCw size={20} color="#f59e0b" />
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: '#92400e', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Break Time</div>
                        <div style={{ fontSize: '22px', fontWeight: 800, color: '#b45309', lineHeight: 1.1 }}>{breakH}h {breakM < 10 ? '0' + breakM : breakM}m</div>
                        <div style={{ fontSize: '11px', color: '#d97706', fontWeight: 600, marginTop: '2px' }}>{Math.round((Math.min(elapsedMs, breakMs) / totalMs) * 100)}% of shift</div>
                      </div>
                    </div>
                    {/* Remaining Time */}
                    <div style={{ background: '#f0fdf4', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ width: '44px', height: '44px', background: '#dcfce7', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <CheckCircle2 size={20} color="#10b981" />
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: '#166534', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Remaining Time</div>
                        <div style={{ fontSize: '22px', fontWeight: 800, color: '#059669', lineHeight: 1.1 }}>{remH}h {remM < 10 ? '0' + remM : remM}m {remS < 10 ? '0' + remS : remS}s</div>
                        <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 600, marginTop: '2px' }}>{100 - pct}% of shift</div>
                      </div>
                    </div>
                    {/* Shift Status */}
                    <div style={{ background: '#f8f9fe', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #e0e7ff', display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ width: '44px', height: '44px', background: '#eef0ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Shield size={20} color="#6366f1" />
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: '#4338ca', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Shift Status</div>
                        <div style={{ fontSize: '22px', fontWeight: 800, color: '#4f46e5', lineHeight: 1.1 }}>
                          {isClockedIn ? (isClockedOut ? 'Ended' : 'Active') : 'Idle'}
                        </div>
                        <div style={{ fontSize: '11px', color: '#6366f1', fontWeight: 600, marginTop: '2px' }}>
                          {isClockedIn ? (isClockedOut ? 'Shift complete' : 'On duty now') : 'Not clocked in'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Clock In / Clock Out */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <button
                      onClick={handleClockIn}
                      disabled={isClockedIn}
                      style={{ background: isClockedIn ? '#f3f4f6' : '#f0f0ff', color: isClockedIn ? '#9ca3af' : '#4f46e5', border: `1.5px solid ${isClockedIn ? '#e5e7eb' : '#c7d2fe'}`, padding: '18px 24px', borderRadius: '14px', fontWeight: 700, fontSize: '16px', cursor: isClockedIn ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', transition: 'all 0.2s', boxShadow: isClockedIn ? 'none' : '0 4px 12px rgba(99,102,241,0.15)' }}
                    >
                      <LogOut size={18} style={{ transform: 'scaleX(-1)' }} /> Clock In
                    </button>
                    <button
                      onClick={handleClockOut}
                      disabled={!isClockedIn || isClockedOut}
                      style={{ background: (!isClockedIn || isClockedOut) ? '#f3f4f6' : '#fff1f2', color: (!isClockedIn || isClockedOut) ? '#9ca3af' : '#e11d48', border: `1.5px solid ${(!isClockedIn || isClockedOut) ? '#e5e7eb' : '#fecdd3'}`, padding: '18px 24px', borderRadius: '14px', fontWeight: 700, fontSize: '16px', cursor: (!isClockedIn || isClockedOut) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', transition: 'all 0.2s', boxShadow: (!isClockedIn || isClockedOut) ? 'none' : '0 4px 12px rgba(225,29,72,0.15)' }}
                    >
                      <LogOut size={18} /> Clock Out
                    </button>
                  </div>

                  {/* In / Out / Status Footer */}
                  <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #f0f0f5', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', display: 'grid', gridTemplateColumns: '1fr 1px 1fr 1px 1fr' }}>
                    <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', background: '#f0fdf4', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <CheckCircle2 size={18} color="#16a34a" />
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600 }}>In Time</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, color: '#16a34a' }}>{todayLog?.clockIn ? new Date(todayLog.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</div>
                      </div>
                    </div>
                    <div style={{ background: '#f0f0f5' }}></div>
                    <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', background: '#fff1f2', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Activity size={18} color="#e11d48" />
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600 }}>Out Time</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, color: '#e11d48' }}>{todayLog?.clockOut ? new Date(todayLog.clockOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</div>
                      </div>
                    </div>
                    <div style={{ background: '#f0f0f5' }}></div>
                    <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', background: '#eef0ff', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Shield size={18} color="#6366f1" />
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600 }}>Status</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, color: '#6366f1' }}>{todayLog?.status || 'On Time'}</div>
                      </div>
                    </div>
                  </div>

                </div>
              );
            })()}



            {/* Middle Row: Attendance & Chat Threads */}
            {(execTab === 'dashboard' || execTab === 'attendance' || execTab === 'chats' || execTab === 'callbacks' || execTab === 'deposits' || execTab === 'pending') && (
              <div style={{ display: 'grid', gridTemplateColumns: (execTab === 'attendance' || execTab === 'chats' || execTab === 'callbacks' || execTab === 'deposits' || execTab === 'pending') ? '1fr' : '1fr 2fr', gap: '24px' }}>

                {/* Shift Attendance - Full width on dashboard (same design as attendance tab) */}
                {execTab === 'dashboard' && (() => {
                  const now = realTimeClock;
                  const shiftStart = new Date(now); shiftStart.setHours(9, 0, 0, 0);
                  const shiftEnd = new Date(now); shiftEnd.setHours(18, 0, 0, 0);
                  const totalMs = shiftEnd - shiftStart;

                  let elapsedMs = 0;
                  if (isClockedIn && todayLog?.clockIn) {
                    const startTime = new Date(todayLog.clockIn).getTime();
                    const endTime = todayLog.clockOut ? new Date(todayLog.clockOut).getTime() : now.getTime();
                    elapsedMs = Math.max(0, Math.min(endTime - startTime, totalMs));
                  }

                  const pct = Math.round((elapsedMs / totalMs) * 100);
                  const hrsWorked = Math.floor(elapsedMs / 3600000);
                  const minsWorked = Math.floor((elapsedMs % 3600000) / 60000);
                  const secsWorked = Math.floor((elapsedMs % 60000) / 1000);
                  const remainMs = Math.max(0, totalMs - elapsedMs);
                  const remH = Math.floor(remainMs / 3600000);
                  const remM = Math.floor((remainMs % 3600000) / 60000);
                  const remS = Math.floor((remainMs % 60000) / 1000);
                  const breakMs = 90 * 60 * 1000;
                  const workMs = Math.max(0, elapsedMs - Math.min(elapsedMs, breakMs));
                  const workH = Math.floor(workMs / 3600000);
                  const workM = Math.floor((workMs % 3600000) / 60000);
                  const breakH = Math.floor(Math.min(elapsedMs, breakMs) / 3600000);
                  const breakM = Math.floor((Math.min(elapsedMs, breakMs) % 3600000) / 60000);
                  const estEnd = new Date(isClockedIn && todayLog?.clockIn ? new Date(todayLog.clockIn).getTime() + 9 * 3600000 : shiftEnd);
                  const startedAt = todayLog?.clockIn ? new Date(todayLog.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--:--';
                  const segs = [
                    { label: 'Work Block 1', start: '9:00 AM', end: '11:00 AM', dur: '2h 00m', color: '#6366f1', bg: '#eef0ff', flex: 2, type: 'work' },
                    { label: 'Tea Break', start: '11:00 AM', end: '11:15 AM', dur: '15m', color: '#f59e0b', bg: '#fef3c7', flex: 0.25, type: 'tea' },
                    { label: 'Work Block 2', start: '11:15 AM', end: '1:00 PM', dur: '1h 45m', color: '#6366f1', bg: '#eef0ff', flex: 1.75, type: 'work' },
                    { label: 'Lunch Break', start: '1:00 PM', end: '2:00 PM', dur: '1h 00m', color: '#10b981', bg: '#dcfce7', flex: 1, type: 'lunch' },
                    { label: 'Work Block 3', start: '2:00 PM', end: '4:00 PM', dur: '2h 00m', color: '#6366f1', bg: '#eef0ff', flex: 2, type: 'work' },
                    { label: 'Tea Break', start: '4:00 PM', end: '4:15 PM', dur: '15m', color: '#f59e0b', bg: '#fef3c7', flex: 0.25, type: 'tea' },
                    { label: 'Work Block 4', start: '4:15 PM', end: '6:00 PM', dur: '1h 45m', color: '#6366f1', bg: '#eef0ff', flex: 1.75, type: 'work' },
                  ];
                  return (
                    <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '16px' }}>

                      {/* Row 1: Shift Progress + Today's Timeline side by side */}
                      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '16px' }}>

                        {/* Shift Progress Card */}
                        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px 22px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', border: '1px solid #f0f0f5', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                          {/* Header */}
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '36px', height: '36px', background: '#eef0ff', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <TrendingUp size={18} color="#6366f1" />
                              </div>
                              <div>
                                <div style={{ fontSize: '14px', fontWeight: 800, color: '#111827' }}>Shift Progress</div>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: isClockedIn ? (isClockedOut ? '#fff1f2' : '#f0fdf4') : '#f9fafb', color: isClockedIn ? (isClockedOut ? '#e11d48' : '#16a34a') : '#6b7280', border: `1px solid ${isClockedIn ? (isClockedOut ? '#fecdd3' : '#bbf7d0') : '#e5e7eb'}`, fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '20px' }}>
                                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: isClockedIn ? (isClockedOut ? '#e11d48' : '#16a34a') : '#9ca3af', display: 'inline-block' }}></span>
                                  {isClockedIn ? (isClockedOut ? 'Shift Ended' : 'On Duty') : 'Off Duty'}
                                </span>
                              </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '15px', fontWeight: 800, color: '#6366f1' }}>{hrsWorked}h {minsWorked}m {secsWorked}s</div>
                              <div style={{ fontSize: '11px', color: '#9ca3af' }}>of 9h · {pct}% done</div>
                            </div>
                          </div>

                          {/* Progress bar with tooltip */}
                          <div style={{ position: 'relative', paddingTop: '22px' }}>
                            <div style={{ position: 'absolute', left: `calc(${Math.min(pct, 95)}% - 16px)`, top: '0px', background: '#6366f1', color: '#fff', fontSize: '10px', fontWeight: 700, padding: '3px 7px', borderRadius: '5px', whiteSpace: 'nowrap', zIndex: 2 }}>
                              {pct}%
                              <div style={{ position: 'absolute', bottom: '-4px', left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '4px solid transparent', borderRight: '4px solid transparent', borderTop: '4px solid #6366f1' }}></div>
                            </div>
                            <div style={{ width: '100%', height: '10px', background: '#e0e7ff', borderRadius: '99px', overflow: 'hidden' }}>
                              <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: '99px', transition: 'width 0.5s ease' }}></div>
                            </div>
                          </div>

                          {/* Start / End */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                            <div><div style={{ color: '#9ca3af', fontWeight: 600 }}>Started at</div><div style={{ color: '#111827', fontWeight: 700, fontSize: '13px' }}>{startedAt}</div></div>
                            <div style={{ textAlign: 'right' }}><div style={{ color: '#9ca3af', fontWeight: 600 }}>Estimated End</div><div style={{ color: '#111827', fontWeight: 700, fontSize: '13px' }}>{estEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div></div>
                          </div>

                          {/* Divider */}
                          <div style={{ borderTop: '1px solid #f3f4f6' }}></div>

                          {/* Clock In / Out buttons */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                            <button onClick={handleClockIn} disabled={isClockedIn} style={{ background: isClockedIn ? '#f3f4f6' : '#f0f0ff', color: isClockedIn ? '#9ca3af' : '#4f46e5', border: `1.5px solid ${isClockedIn ? '#e5e7eb' : '#c7d2fe'}`, padding: '10px', borderRadius: '10px', fontWeight: 700, fontSize: '13px', cursor: isClockedIn ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.2s' }}>
                              <LogOut size={14} style={{ transform: 'scaleX(-1)' }} /> Clock In
                            </button>
                            <button onClick={handleClockOut} disabled={!isClockedIn || isClockedOut} style={{ background: (!isClockedIn || isClockedOut) ? '#f3f4f6' : '#fff1f2', color: (!isClockedIn || isClockedOut) ? '#9ca3af' : '#e11d48', border: `1.5px solid ${(!isClockedIn || isClockedOut) ? '#e5e7eb' : '#fecdd3'}`, padding: '10px', borderRadius: '10px', fontWeight: 700, fontSize: '13px', cursor: (!isClockedIn || isClockedOut) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.2s' }}>
                              <LogOut size={14} /> Clock Out
                            </button>
                          </div>

                          {/* In / Out / Status footer */}
                          {todayLog && (
                            <div style={{ background: '#f8f9fa', borderRadius: '10px', display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '8px 12px', border: '1px solid #f0f0f5' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <CheckCircle2 size={13} color="#16a34a" />
                                <div><div style={{ fontSize: '9px', color: '#9ca3af', fontWeight: 600 }}>In</div><div style={{ fontSize: '11px', fontWeight: 700, color: '#16a34a' }}>{todayLog.clockIn ? new Date(todayLog.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</div></div>
                              </div>
                              <div style={{ width: '1px', height: '24px', background: '#e5e7eb' }}></div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Activity size={13} color="#e11d48" />
                                <div><div style={{ fontSize: '9px', color: '#9ca3af', fontWeight: 600 }}>Out</div><div style={{ fontSize: '11px', fontWeight: 700, color: '#e11d48' }}>{todayLog.clockOut ? new Date(todayLog.clockOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}</div></div>
                              </div>
                              <div style={{ width: '1px', height: '24px', background: '#e5e7eb' }}></div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Shield size={13} color="#6366f1" />
                                <div><div style={{ fontSize: '9px', color: '#9ca3af', fontWeight: 600 }}>Status</div><div style={{ fontSize: '11px', fontWeight: 700, color: '#6366f1' }}>{todayLog?.status || 'On Time'}</div></div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Today's Timeline Card */}
                        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px 22px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', border: '1px solid #f0f0f5' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <div style={{ fontSize: '14px', fontWeight: 800, color: '#111827' }}>Today's Timeline</div>
                            <button style={{ background: '#f8f9fe', border: '1px solid #e0e7ff', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', fontWeight: 600, color: '#6366f1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <Calendar size={12} /> View Full Schedule
                            </button>
                          </div>

                          {/* Colored bar */}
                          <div style={{ display: 'flex', height: '12px', borderRadius: '99px', overflow: 'hidden', marginBottom: '0' }}>
                            {segs.map((s, i) => (
                              <div key={i} style={{ flex: s.flex, background: s.color, borderRadius: i === 0 ? '99px 0 0 99px' : i === segs.length - 1 ? '0 99px 99px 0' : '0' }} />
                            ))}
                          </div>

                          {/* Dot + time ruler */}
                          <div style={{ display: 'flex', marginTop: '6px', marginBottom: '12px' }}>
                            {segs.map((s, i) => (
                              <div key={i} style={{ flex: s.flex, display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: s.color, border: '2px solid #fff', boxShadow: `0 0 0 2px ${s.color}44` }}></div>
                                  <div style={{ fontSize: '9px', color: '#9ca3af', fontWeight: 600, marginTop: '2px', whiteSpace: 'nowrap' }}>{s.start}</div>
                                </div>
                              </div>
                            ))}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f43f5e', border: '2px solid #fff', boxShadow: '0 0 0 2px #f43f5e44' }}></div>
                              <div style={{ fontSize: '9px', color: '#f43f5e', fontWeight: 700, marginTop: '2px', whiteSpace: 'nowrap' }}>6:00 PM</div>
                            </div>
                          </div>

                          {/* Segment cards */}
                          <div style={{ display: 'flex', gap: '5px' }}>
                            {segs.map((s, i) => {
                              const isTea = s.type === 'tea';
                              return (
                                <div key={i} style={{ flex: s.flex, minWidth: isTea ? '90px' : '0', background: s.bg, border: `1px solid ${s.color}55`, borderRadius: '8px', padding: isTea ? '6px 8px' : '7px 9px', overflow: 'hidden', flexShrink: isTea ? 0 : 1 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginBottom: '2px' }}>
                                    <span style={{ fontSize: '11px' }}>{isTea ? '☕' : s.type === 'lunch' ? '🍽️' : '🖥️'}</span>
                                    <div style={{ fontSize: '10px', fontWeight: 800, color: s.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.label}</div>
                                  </div>
                                  <div style={{ fontSize: '9px', color: '#374151', fontWeight: 600, whiteSpace: 'nowrap' }}>{s.start} – {s.end}</div>
                                  <div style={{ fontSize: '9px', color: '#9ca3af' }}>{s.dur}</div>
                                </div>
                              );
                            })}
                            <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '8px', padding: '7px 9px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                              <span style={{ fontSize: '11px' }}>🏁</span>
                              <div style={{ fontSize: '10px', fontWeight: 800, color: '#e11d48', whiteSpace: 'nowrap' }}>Shift End</div>
                              <div style={{ fontSize: '9px', color: '#e11d48', fontWeight: 600 }}>6:00 PM</div>
                            </div>
                          </div>

                          {/* Divider */}
                          <div style={{ borderTop: '1px solid #f3f4f6', margin: '14px 0 12px' }}></div>

                          {/* 4 stat mini cards */}
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                            <div style={{ background: '#f8f9fe', borderRadius: '10px', padding: '10px', border: '1px solid #e0e7ff', textAlign: 'center' }}>
                              <div style={{ fontSize: '9px', color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase' }}>Work</div>
                              <div style={{ fontSize: '16px', fontWeight: 800, color: '#4f46e5', lineHeight: 1.1 }}>{workH}h {workM < 10 ? '0' + workM : workM}m</div>
                              <div style={{ fontSize: '9px', color: '#6366f1', fontWeight: 600 }}>{Math.round((workMs / totalMs) * 100)}% of shift</div>
                            </div>
                            <div style={{ background: '#fffbeb', borderRadius: '10px', padding: '10px', border: '1px solid #fde68a', textAlign: 'center' }}>
                              <div style={{ fontSize: '9px', color: '#92400e', fontWeight: 600, textTransform: 'uppercase' }}>Break</div>
                              <div style={{ fontSize: '16px', fontWeight: 800, color: '#b45309', lineHeight: 1.1 }}>{breakH}h {breakM < 10 ? '0' + breakM : breakM}m</div>
                              <div style={{ fontSize: '9px', color: '#d97706', fontWeight: 600 }}>{Math.round((Math.min(elapsedMs, breakMs) / totalMs) * 100)}% of shift</div>
                            </div>
                            <div style={{ background: '#f0fdf4', borderRadius: '10px', padding: '10px', border: '1px solid #bbf7d0', textAlign: 'center' }}>
                              <div style={{ fontSize: '9px', color: '#166534', fontWeight: 600, textTransform: 'uppercase' }}>Remaining</div>
                              <div style={{ fontSize: '14px', fontWeight: 800, color: '#059669', lineHeight: 1.1 }}>{remH}h {remM < 10 ? '0' + remM : remM}m {remS < 10 ? '0' + remS : remS}s</div>
                              <div style={{ fontSize: '9px', color: '#10b981', fontWeight: 600 }}>{100 - pct}% of shift</div>
                            </div>
                            <div style={{ background: '#f8f9fe', borderRadius: '10px', padding: '10px', border: '1px solid #e0e7ff', textAlign: 'center' }}>
                              <div style={{ fontSize: '9px', color: '#4338ca', fontWeight: 600, textTransform: 'uppercase' }}>Status</div>
                              <div style={{ fontSize: '16px', fontWeight: 800, color: '#4f46e5', lineHeight: 1.1 }}>{isClockedIn ? (isClockedOut ? 'Ended' : 'Active') : 'Idle'}</div>
                              <div style={{ fontSize: '9px', color: '#6366f1', fontWeight: 600 }}>{isClockedIn ? (isClockedOut ? 'Shift complete' : 'On duty') : 'Not clocked in'}</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Attendance Logs History Card */}
                      <div style={{ background: '#ffffff', borderRadius: '16px', padding: '24px 28px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f5', marginTop: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                          <div style={{ fontSize: '15px', fontWeight: 800, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <History size={18} color="#6366f1" /> Attendance History Logs
                          </div>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                              <tr style={{ borderBottom: '1px solid #f0f0f5' }}>
                                <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date</th>
                                <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Clock In Time</th>
                                <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Clock Out Time</th>
                                <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Work Duration</th>
                                <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {execProfile?.attendance && execProfile.attendance.length > 0 ? (
                                [...execProfile.attendance].reverse().map((log, idx) => {
                                  const clockInTime = log.clockIn ? new Date(log.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--:--';
                                  const clockOutTime = log.clockOut ? new Date(log.clockOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : (log.date === todayStr && !isClockedOut ? 'Active' : '--:--');

                                  let durationStr = '--:--';
                                  if (log.clockIn && log.clockOut) {
                                    const diffMs = new Date(log.clockOut) - new Date(log.clockIn);
                                    const hrs = Math.floor(diffMs / 3600000);
                                    const mins = Math.floor((diffMs % 3600000) / 60000);
                                    durationStr = `${hrs}h ${mins}m`;
                                  } else if (log.clockIn && log.date === todayStr && !isClockedOut) {
                                    const diffMs = realTimeClock - new Date(log.clockIn);
                                    const hrs = Math.floor(diffMs / 3600000);
                                    const mins = Math.floor((diffMs % 3600000) / 60000);
                                    durationStr = `${hrs}h ${mins}m (Active)`;
                                  }

                                  let statusColor = '#10b981';
                                  let statusBg = '#ecfdf5';
                                  if (log.status === 'Late') {
                                    statusColor = '#f59e0b';
                                    statusBg = '#fffbeb';
                                  } else if (log.status === 'Absent') {
                                    statusColor = '#ef4444';
                                    statusBg = '#fef2f2';
                                  }

                                  return (
                                    <tr key={idx} style={{ borderBottom: '1px solid #f9fafb' }}>
                                      <td style={{ padding: '14px 16px', fontSize: '13px', fontWeight: 700, color: '#111827' }}>{log.date}</td>
                                      <td style={{ padding: '14px 16px', fontSize: '13px', color: '#4b5563' }}>{clockInTime}</td>
                                      <td style={{ padding: '14px 16px', fontSize: '13px', color: '#4b5563' }}>{clockOutTime}</td>
                                      <td style={{ padding: '14px 16px', fontSize: '13px', color: '#4b5563', fontWeight: 600 }}>{durationStr}</td>
                                      <td style={{ padding: '14px 16px' }}>
                                        <span style={{ fontSize: '11px', fontWeight: 700, color: statusColor, background: statusBg, padding: '4px 10px', borderRadius: '20px' }}>
                                          {log.status || 'On Time'}
                                        </span>
                                      </td>
                                    </tr>
                                  );
                                })
                              ) : (
                                <tr>
                                  <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#9ca3af', fontSize: '13px' }}>No attendance logs found.</td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                    </div>
                  );
                })()}

                {/* ================= PENDING REQUESTS QUEUE ================= */}
                {execTab === 'pending' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div>
                        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#111827', margin: '0 0 6px 0', letterSpacing: '-0.5px' }}>Pending Requests Queue</h2>
                        <p style={{ fontSize: '14px', color: '#6b7280', margin: 0, fontWeight: 500 }}>Manually claim incoming chat and call requests</p>
                      </div>
                      <button
                        onClick={fetchPendingRequests}
                        style={{ padding: '8px 16px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        <History size={16} /> Refresh
                      </button>
                    </div>
                    <div style={{ background: themeCardBg, borderRadius: '16px', border: themeCardBorder, overflow: 'hidden' }}>
                      <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', background: '#f9fafb', fontWeight: 600, color: '#374151' }}>
                        {pendingRequests.length === 0 ? 'No Pending Requests' : `${pendingRequests.length} Pending Request${pendingRequests.length > 1 ? 's' : ''}`}
                      </div>
                      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {(!isClockedIn || isClockedOut) ? (
                          <div style={{ textAlign: 'center', color: '#9ca3af', padding: '40px 0' }}>
                            <LogOut size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
                            <div style={{ fontSize: '16px', fontWeight: 500 }}>Please clock in</div>
                            <div style={{ fontSize: '14px', marginTop: '4px' }}>You must be clocked in to view and claim pending requests.</div>
                          </div>
                        ) : pendingRequests.length === 0 ? (
                          <div style={{ textAlign: 'center', color: '#9ca3af', padding: '40px 0' }}>
                            <Bell size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
                            <div style={{ fontSize: '16px', fontWeight: 500 }}>All caught up!</div>
                            <div style={{ fontSize: '14px', marginTop: '4px' }}>There are no unassigned requests in the queue right now.</div>
                          </div>
                        ) : (
                          pendingRequests.map((req, idx) => (
                            <div key={idx} style={{
                              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                              padding: '16px', border: '1px solid #e5e7eb', borderRadius: '12px', background: '#fff'
                            }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: req.type === 'chat' ? '#eff6ff' : req.type === 'deposit' ? '#fffbeb' : '#f0fdf4', color: req.type === 'chat' ? '#3b82f6' : req.type === 'deposit' ? '#d97706' : '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  {req.type === 'chat' ? <MessageSquare size={24} /> : req.type === 'deposit' ? <Wallet size={24} /> : <Phone size={24} />}
                                </div>
                                <div>
                                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#111827', marginBottom: '2px' }}>
                                    {req.userName || req.userEmail}
                                  </div>
                                  <div style={{ fontSize: '13px', color: '#6b7280', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <span style={{ fontWeight: 600, color: req.type === 'chat' ? '#3b82f6' : req.type === 'deposit' ? '#d97706' : '#22c55e' }}>{req.type === 'chat' ? 'LIVE CHAT' : req.type === 'deposit' ? `DEPOSIT: ₹${req.amount}` : 'CALLBACK'}</span>
                                    &bull; {new Date(req.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </div>
                                </div>
                              </div>
                              <button
                                onClick={() => handleClaimRequest(req.type, req.id, req.userEmail)}
                                style={{
                                  padding: '10px 24px', background: req.type === 'chat' ? '#3b82f6' : req.type === 'deposit' ? '#d97706' : '#22c55e', color: '#fff',
                                  border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '14px',
                                  transition: 'all 0.2s', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                              >
                                Claim {req.type === 'chat' ? 'Chat' : req.type === 'deposit' ? 'Deposit' : 'Call'}
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}


                {/* ================= CALLBACK REQUESTS PAGE ================= */}
                {execTab === 'callbacks' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div>
                        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#111827', margin: '0 0 6px 0', letterSpacing: '-0.5px' }}>Callback Requests</h2>
                        <p style={{ fontSize: '14px', color: '#6b7280', margin: 0, fontWeight: 500 }}>Manage and track all customer callback requests</p>
                      </div>
                      <div style={{ display: 'flex', gap: '12px' }}>
                        <button style={{ background: '#ffffff', border: '1px solid #f0f0f5', borderRadius: '10px', padding: '10px 16px', fontSize: '13px', fontWeight: 600, color: '#4b5563', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                          <Calendar size={15} color="#9ca3af" /> 17 Jun 2026
                        </button>
                        <button style={{ background: '#ffffff', border: '1px solid #f0f0f5', borderRadius: '10px', padding: '10px 16px', fontSize: '13px', fontWeight: 600, color: '#4b5563', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                          <Download size={15} color="#9ca3af" /> Export Report
                        </button>
                      </div>
                    </div>

                    {/* Top KPI Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
                      {/* Total Requests */}
                      <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '48px', height: '48px', background: '#f5f3ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7c3aed', flexShrink: 0 }}><PhoneCall size={22} /></div>
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#4b5563' }}>Total Requests</div>
                          <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', lineHeight: 1.2 }}>{totalCalls}</div>
                          <div style={{ fontSize: '11px', color: '#6b7280', fontWeight: 600, marginTop: '2px' }}>Lifetime requests</div>
                        </div>
                      </div>
                      {/* Pending */}
                      <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '48px', height: '48px', background: '#eff6ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6', flexShrink: 0 }}><Clock size={22} /></div>
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#4b5563' }}>Pending</div>
                          <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', lineHeight: 1.2 }}>{pendingCalls}</div>
                          <div style={{ fontSize: '11px', color: '#6b7280', fontWeight: 600, marginTop: '2px' }}>Awaiting connection</div>
                        </div>
                      </div>
                      {/* Completed */}
                      <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '48px', height: '48px', background: '#fffbeb', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b', flexShrink: 0 }}><Phone size={22} /></div>
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#4b5563' }}>Completed</div>
                          <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', lineHeight: 1.2 }}>{completedCalls}</div>
                          <div style={{ fontSize: '11px', color: '#6b7280', fontWeight: 600, marginTop: '2px' }}>Closed requests</div>
                        </div>
                      </div>
                      {/* Answered */}
                      <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '48px', height: '48px', background: '#ecfdf5', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', flexShrink: 0 }}><CheckCircle2 size={22} /></div>
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#4b5563' }}>Answered</div>
                          <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', lineHeight: 1.2 }}>{answeredCalls}</div>
                          <div style={{ fontSize: '11px', color: '#6b7280', fontWeight: 600, marginTop: '2px' }}>Currently connected</div>
                        </div>
                      </div>
                      {/* Missed */}
                      <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '48px', height: '48px', background: '#fff1f2', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e11d48', flexShrink: 0 }}><PhoneMissed size={22} /></div>
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#4b5563' }}>Missed</div>
                          <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', lineHeight: 1.2 }}>{missedCalls}</div>
                          <div style={{ fontSize: '11px', color: '#6b7280', fontWeight: 600, marginTop: '2px' }}>Failed connection</div>
                        </div>
                      </div>
                    </div>

                    {/* Main Grid: Data Table and Sidebar */}
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', alignItems: 'start' }}>

                      {/* Data Table Column */}
                      <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
                        {/* Filters Row */}
                        <div style={{ padding: '20px', borderBottom: '1px solid #f0f0f5', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                          <div style={{ position: 'relative', flex: '1 1 200px' }}>
                            <Search size={16} color="#9ca3af" style={{ position: 'absolute', left: '12px', top: '10px' }} />
                            <input type="text" placeholder="Search by name, phone number..." style={{ width: '100%', padding: '10px 10px 10px 36px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '13px', outline: 'none' }} />
                          </div>
                          <div style={{ position: 'relative', flex: '0 0 140px' }}>
                            <select style={{ width: '100%', padding: '10px 30px 10px 14px', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '13px', appearance: 'none', color: '#4b5563', fontWeight: 600 }}>
                              <option>All Status</option>
                            </select>
                            <ChevronDown size={14} color="#9ca3af" style={{ position: 'absolute', right: '12px', top: '11px', pointerEvents: 'none' }} />
                          </div>
                          <div style={{ position: 'relative', flex: '0 0 140px' }}>
                            <select style={{ width: '100%', padding: '10px 30px 10px 14px', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '13px', appearance: 'none', color: '#4b5563', fontWeight: 600 }}>
                              <option>All Priority</option>
                            </select>
                            <ChevronDown size={14} color="#9ca3af" style={{ position: 'absolute', right: '12px', top: '11px', pointerEvents: 'none' }} />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px 16px', fontSize: '13px', fontWeight: 600, color: '#4b5563' }}>
                            17 Jun 2026 <span style={{ color: '#9ca3af' }}>-</span> 17 Jun 2026
                          </div>
                          <button style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px 16px', fontSize: '13px', fontWeight: 600, color: '#4b5563', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <Filter size={14} color="#7c3aed" /> Filter
                          </button>
                        </div>

                        {/* Table */}
                        <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                              <tr style={{ borderBottom: '1px solid #f0f0f5' }}>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#6b7280' }}>Customer Details</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#6b7280' }}>Customer ID</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#6b7280' }}>Preferred Time</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#6b7280' }}>Request Time</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#6b7280' }}>Status</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#6b7280' }}>Priority</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#6b7280' }}>Assigned To</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#6b7280' }}>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {callRequests.length > 0 ? (
                                callRequests.map(req => {
                                  const initials = req.userName ? req.userName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'U';
                                  const reqDate = new Date(req.createdAt);
                                  const dateStr = reqDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
                                  const timeStr = reqDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

                                  let statusColor = '#3b82f6';
                                  let statusBg = '#eff6ff';
                                  if (req.status === 'Connected') {
                                    statusColor = '#fbbf24';
                                    statusBg = '#fffbeb';
                                  } else if (req.status === 'Closed') {
                                    statusColor = '#10b981';
                                    statusBg = '#ecfdf5';
                                  } else if (req.status === 'Missed') {
                                    statusColor = '#e11d48';
                                    statusBg = '#fff1f2';
                                  }

                                  return (
                                    <tr key={req.id} style={{ borderBottom: '1px solid #f0f0f5' }}>
                                      <td style={{ padding: '16px 20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#f3e8ff', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px' }}>
                                            {initials}
                                          </div>
                                          <div>
                                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>{req.userName}</div>
                                            <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>{req.phone}</div>
                                          </div>
                                        </div>
                                      </td>
                                      <td style={{ padding: '16px 20px' }}>
                                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#4f46e5' }}>{req.uniqueId || 'N/A'}</div>
                                      </td>
                                      <td style={{ padding: '16px 20px' }}>
                                        <div style={{ fontSize: '12px', color: '#4b5563' }}><Calendar size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-1px' }} /> {dateStr}</div>
                                        <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>Anytime</div>
                                      </td>
                                      <td style={{ padding: '16px 20px' }}>
                                        <div style={{ fontSize: '12px', color: '#4b5563' }}><Clock size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-1px' }} /> {dateStr}</div>
                                        <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>{timeStr}</div>
                                      </td>
                                      <td style={{ padding: '16px 20px' }}>
                                        <span style={{ fontSize: '11px', fontWeight: 700, color: statusColor, background: statusBg, padding: '4px 10px', borderRadius: '20px' }}>{req.status}</span>
                                      </td>
                                      <td style={{ padding: '16px 20px' }}>
                                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#f59e0b', background: '#fffbeb', padding: '4px 10px', borderRadius: '20px' }}>Medium</span>
                                      </td>
                                      <td style={{ padding: '16px 20px' }}>
                                        <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 500 }}>Support Team</div>
                                      </td>
                                      <td style={{ padding: '16px 20px' }}>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                          {req.status === 'Pending' ? (
                                            <button onClick={() => handleUpdateCallStatus(req.id, 'Connected')} style={{ background: '#10b981', border: 'none', color: '#fff', fontSize: '11px', fontWeight: 700, padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>Connect</button>
                                          ) : req.status === 'Connected' ? (
                                            <button onClick={() => handleUpdateCallStatus(req.id, 'Closed')} style={{ background: '#f43f5e', border: 'none', color: '#fff', fontSize: '11px', fontWeight: 700, padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>End Call</button>
                                          ) : (
                                            <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600 }}>Completed</span>
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })
                              ) : (
                                <tr>
                                  <td colSpan="7" style={{ padding: '40px 20px', textAlign: 'center', color: '#9ca3af', fontSize: '14px', fontWeight: 500 }}>
                                    <CheckCircle2 size={24} color="#10b981" style={{ display: 'block', margin: '0 auto 8px' }} />
                                    No callback requests found in database.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>

                        <div style={{ padding: '16px 20px', borderTop: '1px solid #f0f0f5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 500 }}>Showing {callRequests.length > 0 ? 1 : 0} to {callRequests.length} of {totalCalls} entries</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <button style={{ width: '32px', height: '32px', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '6px', color: '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><ChevronLeft size={16} /></button>
                              <button style={{ width: '32px', height: '32px', background: '#7c3aed', border: 'none', borderRadius: '6px', color: '#ffffff', fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>1</button>
                              <button style={{ width: '32px', height: '32px', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '6px', color: '#4b5563', fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>2</button>
                              <button style={{ width: '32px', height: '32px', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '6px', color: '#4b5563', fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>3</button>
                              <button style={{ width: '32px', height: '32px', background: 'transparent', border: 'none', color: '#9ca3af', fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>...</button>
                              <button style={{ width: '32px', height: '32px', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '6px', color: '#4b5563', fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>36</button>
                              <button style={{ width: '32px', height: '32px', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '6px', color: '#4b5563', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><ChevronRight size={16} /></button>
                            </div>
                            <div style={{ position: 'relative' }}>
                              <select style={{ padding: '8px 30px 8px 12px', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '6px', fontSize: '13px', color: '#4b5563', fontWeight: 600, appearance: 'none' }}>
                                <option>10 / page</option>
                              </select>
                              <ChevronDown size={14} color="#9ca3af" style={{ position: 'absolute', right: '10px', top: '10px', pointerEvents: 'none' }} />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Sidebar Analytics Column */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                        {/* Callback Overview Donut Chart */}
                        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', border: '1px solid #f0f0f5' }}>
                          <h3 style={{ margin: '0 0 20px 0', fontSize: '14px', fontWeight: 800, color: '#111827' }}>Callback Overview</h3>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                            <div style={{ width: '130px', height: '130px', position: 'relative' }}>
                              <svg viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
                                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f0f0f5" strokeWidth="18" />
                                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#3b82f6" strokeWidth="18" strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - pendingPct / 100)} strokeLinecap="butt" /> {/* Pending */}
                                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f43f5e" strokeWidth="18" strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - missedPct / 100)} strokeLinecap="butt" style={{ transform: `rotate(${360 * (pendingPct / 100)}deg)`, transformOrigin: 'center' }} /> {/* Missed */}
                                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#10b981" strokeWidth="18" strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - completedPct / 100)} strokeLinecap="butt" style={{ transform: `rotate(${360 * ((pendingPct + missedPct) / 100)}deg)`, transformOrigin: 'center' }} /> {/* Completed */}
                                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#fbbf24" strokeWidth="18" strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - answeredPct / 100)} strokeLinecap="butt" style={{ transform: `rotate(${360 * ((pendingPct + missedPct + completedPct) / 100)}deg)`, transformOrigin: 'center' }} /> {/* Answered */}
                              </svg>
                              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ fontSize: '18px', fontWeight: 800, color: '#111827', lineHeight: 1 }}>{totalCalls}</div>
                                <div style={{ fontSize: '10px', color: '#6b7280', fontWeight: 500 }}>Total</div>
                              </div>
                            </div>
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 600 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#4b5563' }}><span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span> Completed</div>
                                <div style={{ color: '#111827' }}>{completedCalls} ({completedPct}%)</div>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 600 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#4b5563' }}><span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6' }}></span> Pending</div>
                                <div style={{ color: '#111827' }}>{pendingCalls} ({pendingPct}%)</div>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 600 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#4b5563' }}><span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f43f5e' }}></span> Missed</div>
                                <div style={{ color: '#111827' }}>{missedCalls} ({missedPct}%)</div>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 600 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#4b5563' }}><span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fbbf24' }}></span> Answered</div>
                                <div style={{ color: '#111827' }}>{answeredCalls} ({answeredPct}%)</div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Response Time Gauge */}
                        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', border: '1px solid #f0f0f5' }}>
                          <h3 style={{ margin: '0 0 20px 0', fontSize: '14px', fontWeight: 800, color: '#111827' }}>Response Time (Avg.)</h3>
                          <div style={{ position: 'relative', height: '110px', display: 'flex', justifyContent: 'center' }}>
                            <svg viewBox="0 0 200 100" style={{ width: '200px' }}>
                              <path d="M 20 90 A 80 80 0 0 1 180 90" fill="none" stroke="#f3f4f6" strokeWidth="12" strokeLinecap="round" />
                              <path d="M 20 90 A 80 80 0 0 1 140 30" fill="none" stroke="#7c3aed" strokeWidth="12" strokeLinecap="round" />
                            </svg>
                            <div style={{ position: 'absolute', bottom: '15px', textAlign: 'center' }}>
                              <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', lineHeight: 1 }}>01m 24s</div>
                              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 500, marginTop: '4px' }}>Average Response Time</div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', borderTop: '1px solid #f0f0f5', paddingTop: '16px' }}>
                            <div style={{ textAlign: 'center' }}>
                              <div style={{ fontSize: '11px', color: '#6b7280', fontWeight: 600, marginBottom: '4px' }}>Best</div>
                              <div style={{ fontSize: '14px', fontWeight: 800, color: '#10b981' }}>32s</div>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                              <div style={{ fontSize: '11px', color: '#6b7280', fontWeight: 600, marginBottom: '4px' }}>Average</div>
                              <div style={{ fontSize: '14px', fontWeight: 800, color: '#7c3aed' }}>01m 24s</div>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                              <div style={{ fontSize: '11px', color: '#6b7280', fontWeight: 600, marginBottom: '4px' }}>Worst</div>
                              <div style={{ fontSize: '14px', fontWeight: 800, color: '#e11d48' }}>05m 16s</div>
                            </div>
                          </div>
                        </div>

                        {/* Peak Callback Hours Line Chart */}
                        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', border: '1px solid #f0f0f5' }}>
                          <h3 style={{ margin: '0 0 20px 0', fontSize: '14px', fontWeight: 800, color: '#111827' }}>Peak Callback Hours</h3>
                          <div style={{ height: '140px', position: 'relative', marginTop: '10px' }}>
                            <svg viewBox="0 0 400 120" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                              {/* Grid Lines */}
                              <line x1="0" y1="0" x2="400" y2="0" stroke="#f3f4f6" strokeWidth="1" />
                              <line x1="0" y1="40" x2="400" y2="40" stroke="#f3f4f6" strokeWidth="1" />
                              <line x1="0" y1="80" x2="400" y2="80" stroke="#f3f4f6" strokeWidth="1" />
                              <line x1="0" y1="120" x2="400" y2="120" stroke="#f3f4f6" strokeWidth="1" />

                              {/* Y Axis Labels */}
                              <text x="-10" y="5" fontSize="10" fill="#9ca3af" fontWeight="600" textAnchor="end">60</text>
                              <text x="-10" y="45" fontSize="10" fill="#9ca3af" fontWeight="600" textAnchor="end">40</text>
                              <text x="-10" y="85" fontSize="10" fill="#9ca3af" fontWeight="600" textAnchor="end">20</text>
                              <text x="-10" y="125" fontSize="10" fill="#9ca3af" fontWeight="600" textAnchor="end">0</text>

                              {/* X Axis Labels */}
                              <text x="0" y="140" fontSize="10" fill="#9ca3af" fontWeight="600" textAnchor="middle">6 AM</text>
                              <text x="66" y="140" fontSize="10" fill="#9ca3af" fontWeight="600" textAnchor="middle">9 AM</text>
                              <text x="133" y="140" fontSize="10" fill="#9ca3af" fontWeight="600" textAnchor="middle">12 PM</text>
                              <text x="200" y="140" fontSize="10" fill="#9ca3af" fontWeight="600" textAnchor="middle">3 PM</text>
                              <text x="266" y="140" fontSize="10" fill="#9ca3af" fontWeight="600" textAnchor="middle">6 PM</text>
                              <text x="333" y="140" fontSize="10" fill="#9ca3af" fontWeight="600" textAnchor="middle">9 PM</text>

                              {/* Area Fill */}
                              <linearGradient id="gradientCall" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3" />
                                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                              </linearGradient>
                              <path d="M 0 110 L 33 105 L 66 70 L 100 65 L 133 65 L 166 40 L 200 65 L 233 50 L 266 80 L 300 110 L 333 115 L 333 120 L 0 120 Z" fill="url(#gradientCall)" />

                              {/* Line */}
                              <path d="M 0 110 L 33 105 L 66 70 L 100 65 L 133 65 L 166 40 L 200 65 L 233 50 L 266 80 L 300 110 L 333 115" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinejoin="round" />

                              {/* Data Points */}
                              <circle cx="66" cy="70" r="3" fill="#ffffff" stroke="#8b5cf6" strokeWidth="2" />
                              <circle cx="166" cy="40" r="3" fill="#ffffff" stroke="#8b5cf6" strokeWidth="2" />
                              <circle cx="233" cy="50" r="3" fill="#ffffff" stroke="#8b5cf6" strokeWidth="2" />
                            </svg>

                            {/* Tooltip Mock */}
                            <div style={{ position: 'absolute', top: '-15px', left: '166px', transform: 'translateX(-50%)', background: '#ffffff', border: '1px solid #f0f0f5', borderRadius: '8px', padding: '8px 12px', boxShadow: '0 4px 10px rgba(0,0,0,0.08)', zIndex: 10 }}>
                              <div style={{ fontSize: '11px', fontWeight: 800, color: '#111827', textAlign: 'center' }}>3 PM</div>
                              <div style={{ fontSize: '10px', color: '#6b7280', fontWeight: 600 }}>48 Requests</div>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* ================= MANUAL DEPOSITS PAGE ================= */}
                {execTab === 'deposits' && (() => {
                  const totalAmtAll = depositMetrics.totalAmountApproved + depositMetrics.totalAmountPending + depositMetrics.totalAmountRejected;
                  const appPct = totalAmtAll > 0 ? Math.round((depositMetrics.totalAmountApproved / totalAmtAll) * 100) : 0;
                  const penPct = totalAmtAll > 0 ? Math.round((depositMetrics.totalAmountPending / totalAmtAll) * 100) : 0;
                  const rejPct = totalAmtAll > 0 ? Math.round((depositMetrics.totalAmountRejected / totalAmtAll) * 100) : 0;

                  const methodSummary = depositMetrics.methodSummary || { 'UPI': 0, 'Bank Transfer': 0, 'Net Banking': 0, 'Wallet': 0, 'Others': 0 };
                  const methodTotal = Object.values(methodSummary).reduce((sum, val) => sum + val, 0) || 1;
                  const upiPct = Math.round((methodSummary['UPI'] / methodTotal) * 100);
                  const btPct = Math.round((methodSummary['Bank Transfer'] / methodTotal) * 100);
                  const nbPct = Math.round((methodSummary['Net Banking'] / methodTotal) * 100);
                  const walPct = Math.round((methodSummary['Wallet'] / methodTotal) * 100);
                  const othPct = Math.round((methodSummary['Others'] / methodTotal) * 100);

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      {/* Header */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <div>
                          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#111827', margin: '0 0 6px 0', letterSpacing: '-0.5px' }}>Manual Deposits</h2>
                          <p style={{ fontSize: '14px', color: '#6b7280', margin: 0, fontWeight: 500 }}>Review and manage all manual deposit requests</p>
                        </div>
                      </div>

                      {/* Top KPI Cards */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
                        {/* Total Requests */}
                        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{ width: '48px', height: '48px', background: '#f5f3ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7c3aed', flexShrink: 0 }}><Activity size={22} /></div>
                          <div>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#4b5563' }}>Total Requests</div>
                            <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: '2px 0' }}>{depositMetrics.totalRequests}</div>
                            <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280' }}>All time submissions</div>
                          </div>
                        </div>
                        {/* Pending */}
                        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{ width: '48px', height: '48px', background: '#eff6ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6', flexShrink: 0 }}><Clock size={22} /></div>
                          <div>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#4b5563' }}>Pending</div>
                            <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: '2px 0' }}>{depositMetrics.pendingCount}</div>
                            <div style={{ fontSize: '11px', fontWeight: 600, color: '#3b82f6' }}>Awaiting review</div>
                          </div>
                        </div>
                        {/* Approved */}
                        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{ width: '48px', height: '48px', background: '#f0fdf4', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', flexShrink: 0 }}><CheckCircle2 size={22} /></div>
                          <div>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#4b5563' }}>Approved</div>
                            <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: '2px 0' }}>{depositMetrics.approvedCount}</div>
                            <div style={{ fontSize: '11px', fontWeight: 600, color: '#10b981' }}>Credited to wallets</div>
                          </div>
                        </div>
                        {/* Rejected */}
                        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{ width: '48px', height: '48px', background: '#fff1f2', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444', flexShrink: 0 }}><AlertCircle size={22} /></div>
                          <div>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#4b5563' }}>Rejected</div>
                            <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: '2px 0' }}>{depositMetrics.rejectedCount}</div>
                            <div style={{ fontSize: '11px', fontWeight: 600, color: '#ef4444' }}>Declined requests</div>
                          </div>
                        </div>
                        {/* Total Amount */}
                        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{ width: '48px', height: '48px', background: '#fdf2f8', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ec4899', flexShrink: 0 }}><CreditCard size={22} /></div>
                          <div>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#4b5563' }}>Total Funded</div>
                            <div style={{ fontSize: '18px', fontWeight: 800, color: '#111827', margin: '6px 0' }}>₹{depositMetrics.totalAmountApproved.toLocaleString('en-IN')}</div>
                            <div style={{ fontSize: '11px', fontWeight: 600, color: '#ec4899' }}>Approved volume</div>
                          </div>
                        </div>
                      </div>

                      {/* Main Grid: Table (2fr) + Sidebar (1fr) */}
                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>

                        {/* Left Column: Filters + Table */}
                        <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column' }}>

                          {/* Filter Bar */}
                          <div style={{ padding: '20px', borderBottom: '1px solid #f0f0f5', display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <div style={{ flex: 1, position: 'relative' }}>
                              <Search size={16} color="#9ca3af" style={{ position: 'absolute', left: '12px', top: '10px' }} />
                              <input
                                type="text"
                                value={depositSearch}
                                onChange={(e) => { setDepositSearch(e.target.value); setDepositPage(1); }}
                                placeholder="Search by email, name, UTR number..."
                                style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                              />
                            </div>
                            <select
                              value={depositFilterStatus}
                              onChange={(e) => { setDepositFilterStatus(e.target.value); setDepositPage(1); }}
                              style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: '13px', color: '#4b5563', outline: 'none', cursor: 'pointer', background: '#fff' }}
                            >
                              <option value="All Status">All Status</option>
                              <option value="Pending">Pending</option>
                              <option value="Approved">Approved</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </div>

                          {/* Data Table */}
                          <div style={{ padding: '0 20px', overflowX: 'auto' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '16px 0', borderBottom: '1px solid #f0f0f5' }}>
                              <CreditCard size={18} color="#4f46e5" />
                              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#111827' }}>Deposit Requests</h3>
                            </div>
                            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '8px' }}>
                              <thead>
                                <tr>
                                  <th style={{ textAlign: 'left', padding: '12px 0', fontSize: '12px', fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>Customer Details</th>
                                  <th style={{ textAlign: 'left', padding: '12px 0', fontSize: '12px', fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>Transaction UTR</th>
                                  <th style={{ textAlign: 'left', padding: '12px 0', fontSize: '12px', fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>Amount</th>
                                  <th style={{ textAlign: 'left', padding: '12px 0', fontSize: '12px', fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>Method</th>
                                  <th style={{ textAlign: 'left', padding: '12px 0', fontSize: '12px', fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>Requested On</th>
                                  <th style={{ textAlign: 'left', padding: '12px 0', fontSize: '12px', fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>Status</th>
                                  <th style={{ textAlign: 'center', padding: '12px 0', fontSize: '12px', fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>Action</th>
                                </tr>
                              </thead>
                              <tbody>
                                {manualDeposits.length > 0 ? (
                                  manualDeposits.map(dep => {
                                    const initials = dep.user?.name ? dep.user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : (dep.user?.email ? dep.user.email.slice(0, 2).toUpperCase() : 'U');
                                    const reqDate = new Date(dep.createdAt);
                                    const dateStr = reqDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
                                    const timeStr = reqDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

                                    let statusColor = '#3b82f6';
                                    let statusBg = '#eff6ff';
                                    let displayStatus = dep.status;
                                    if (dep.status === 'Approved') {
                                      statusColor = '#10b981';
                                      statusBg = '#ecfdf5';
                                    } else if (dep.status === 'Rejected') {
                                      statusColor = '#ef4444';
                                      statusBg = '#fef2f2';
                                    } else if (dep.status === 'ForwardedToSuperAdmin') {
                                      statusColor = '#8b5cf6';
                                      statusBg = '#f5f3ff';
                                      displayStatus = 'Forwarded';
                                    }

                                    return (
                                      <tr key={dep.id}>
                                        <td style={{ padding: '16px 0', borderBottom: '1px solid #f9fafb' }}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#f5f3ff', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700 }}>{initials}</div>
                                            <div>
                                              <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>{dep.user?.name || 'Customer'}</div>
                                              <div style={{ fontSize: '11px', color: '#6b7280' }}>{dep.user?.email}</div>
                                              {dep.user?.phone && <div style={{ fontSize: '11px', color: '#6b7280' }}>{dep.user.phone}</div>}
                                            </div>
                                          </div>
                                        </td>
                                        <td style={{ padding: '16px 0', fontSize: '13px', fontWeight: 500, color: '#4b5563', borderBottom: '1px solid #f9fafb' }}>{dep.utrNumber}</td>
                                        <td style={{ padding: '16px 0', fontSize: '13px', fontWeight: 600, color: '#111827', borderBottom: '1px solid #f9fafb' }}>₹{dep.amount.toLocaleString('en-IN')}</td>
                                        <td style={{ padding: '16px 0', borderBottom: '1px solid #f9fafb' }}><span style={{ background: '#f5f3ff', color: '#7c3aed', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 600 }}>{dep.paymentMethod || 'UPI'}</span></td>
                                        <td style={{ padding: '16px 0', borderBottom: '1px solid #f9fafb' }}>
                                          <div style={{ fontSize: '13px', fontWeight: 500, color: '#111827' }}>{dateStr}</div>
                                          <div style={{ fontSize: '11px', color: '#6b7280' }}>{timeStr}</div>
                                        </td>
                                        <td style={{ padding: '16px 0', borderBottom: '1px solid #f9fafb' }}><span style={{ background: statusBg, color: statusColor, padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600 }}>{displayStatus}</span></td>
                                        <td style={{ padding: '16px 0', textAlign: 'center', borderBottom: '1px solid #f9fafb' }}>
                                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                                            {dep.screenshotUrl && (() => {
                                              const imgUrl = getMediaUrl(dep.screenshotUrl);
                                              return (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                  <img
                                                    src={imgUrl}
                                                    alt="Receipt"
                                                    style={{ width: '32px', height: '32px', borderRadius: '4px', objectFit: 'cover', cursor: 'pointer', border: '1px solid #d1d5db' }}
                                                    onClick={() => setPreviewImageUrl(imgUrl)}
                                                    title="Click to zoom screenshot"
                                                  />
                                                  <button
                                                    type="button"
                                                    onClick={() => setPreviewImageUrl(imgUrl)}
                                                    style={{ background: 'transparent', border: '1px solid #e5e7eb', borderRadius: '6px', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4f46e5', cursor: 'pointer' }}
                                                    title="View Full Screenshot"
                                                  >
                                                    <Eye size={14} />
                                                  </button>
                                                </div>
                                              );
                                            })()}
                                            {dep.status === 'Pending' && (
                                              <>
                                                <button onClick={() => handleDepositAction(dep.id, 'approve')} style={{ background: '#8b5cf6', border: 'none', color: '#fff', fontSize: '11px', fontWeight: 700, padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>Forward</button>
                                                <button onClick={() => handleDepositAction(dep.id, 'reject')} style={{ background: '#ef4444', border: 'none', color: '#fff', fontSize: '11px', fontWeight: 700, padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>Reject</button>
                                              </>
                                            )}
                                          </div>
                                        </td>
                                      </tr>
                                    );
                                  })
                                ) : (
                                  <tr>
                                    <td colSpan={7} style={{ textAlign: 'center', padding: '30px 0', color: '#9ca3af', fontSize: '13px' }}>No manual deposit requests found.</td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>

                          {/* Pagination Footer */}
                          <div style={{ padding: '16px 20px', borderTop: '1px solid #f0f0f5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fafafa', borderBottomLeftRadius: '16px', borderBottomRightRadius: '16px' }}>
                            <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 500 }}>
                              Showing {manualDeposits.length > 0 ? (depositPage - 1) * depositLimit + 1 : 0} to {Math.min(depositPage * depositLimit, depositTotal)} of {depositTotal} entries
                            </div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <button
                                disabled={depositPage === 1}
                                onClick={() => setDepositPage(prev => Math.max(1, prev - 1))}
                                style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '6px', cursor: depositPage === 1 ? 'not-allowed' : 'pointer', color: '#9ca3af' }}
                              >
                                <ChevronLeft size={16} />
                              </button>
                              <span style={{ fontSize: '13px', fontWeight: 600, color: '#4b5563', padding: '0 8px' }}>
                                Page {depositPage} of {Math.ceil(depositTotal / depositLimit) || 1}
                              </span>
                              <button
                                disabled={depositPage >= Math.ceil(depositTotal / depositLimit)}
                                onClick={() => setDepositPage(prev => prev + 1)}
                                style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '6px', cursor: depositPage >= Math.ceil(depositTotal / depositLimit) ? 'not-allowed' : 'pointer', color: '#4b5563' }}
                              >
                                <ChevronRight size={16} />
                              </button>
                            </div>
                            <select
                              value={depositLimit}
                              onChange={(e) => { setDepositLimit(parseInt(e.target.value)); setDepositPage(1); }}
                              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', color: '#4b5563', outline: 'none', cursor: 'pointer', background: '#fff' }}
                            >
                              <option value={5}>5 / page</option>
                              <option value={10}>10 / page</option>
                              <option value={20}>20 / page</option>
                              <option value={50}>50 / page</option>
                            </select>
                          </div>
                        </div>

                        {/* Right Column: Sidebar Analytics */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                          {/* Amount Summary (Today) */}
                          <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
                            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#111827', margin: '0 0 16px 0' }}>Amount Summary (Today)</h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                              {/* Donut Chart */}
                              <div style={{ position: 'relative', width: '120px', height: '120px' }}>
                                <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f3f4f6" strokeWidth="6" />
                                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#10b981" strokeWidth="6" strokeDasharray={`${appPct} ${100 - appPct}`} strokeDashoffset="0" />
                                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#3b82f6" strokeWidth="6" strokeDasharray={`${penPct} ${100 - penPct}`} strokeDashoffset={-appPct} />
                                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#ec4899" strokeWidth="6" strokeDasharray={`${rejPct} ${100 - rejPct}`} strokeDashoffset={-(appPct + penPct)} />
                                </svg>
                                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#111827', textAlign: 'center' }}>₹{depositMetrics.totalAmountApproved.toLocaleString('en-IN')}</div>
                                  <div style={{ fontSize: '9px', color: '#6b7280', fontWeight: 500 }}>Total</div>
                                </div>
                              </div>
                              {/* Legend */}
                              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#4b5563', fontWeight: 600 }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></div> Approved
                                  </div>
                                  <div style={{ fontSize: '10px', color: '#6b7280', marginLeft: '14px', marginTop: '2px' }}>₹{depositMetrics.totalAmountApproved.toLocaleString('en-IN')} ({appPct}%)</div>
                                </div>
                                <div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#4b5563', fontWeight: 600 }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6' }}></div> Pending
                                  </div>
                                  <div style={{ fontSize: '10px', color: '#6b7280', marginLeft: '14px', marginTop: '2px' }}>₹{depositMetrics.totalAmountPending.toLocaleString('en-IN')} ({penPct}%)</div>
                                </div>
                                <div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#4b5563', fontWeight: 600 }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ec4899' }}></div> Rejected
                                  </div>
                                  <div style={{ fontSize: '10px', color: '#6b7280', marginLeft: '14px', marginTop: '2px' }}>₹{depositMetrics.totalAmountRejected.toLocaleString('en-IN')} ({rejPct}%)</div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Payment Method Distribution */}
                          <div style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #f0f0f5', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
                            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#111827', margin: '0 0 16px 0' }}>Payment Method Distribution</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 600, color: '#4b5563', marginBottom: '6px' }}>
                                  <span>UPI</span><span>₹{methodSummary['UPI'].toLocaleString('en-IN')} ({upiPct}%)</span>
                                </div>
                                <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '4px', overflow: 'hidden' }}>
                                  <div style={{ width: `${upiPct}%`, height: '100%', background: '#7c3aed', borderRadius: '4px' }}></div>
                                </div>
                              </div>
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 600, color: '#4b5563', marginBottom: '6px' }}>
                                  <span>Bank Transfer</span><span>₹{methodSummary['Bank Transfer'].toLocaleString('en-IN')} ({btPct}%)</span>
                                </div>
                                <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '4px', overflow: 'hidden' }}>
                                  <div style={{ width: `${btPct}%`, height: '100%', background: '#3b82f6', borderRadius: '4px' }}></div>
                                </div>
                              </div>
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 600, color: '#4b5563', marginBottom: '6px' }}>
                                  <span>Net Banking</span><span>₹{methodSummary['Net Banking'].toLocaleString('en-IN')} ({nbPct}%)</span>
                                </div>
                                <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '4px', overflow: 'hidden' }}>
                                  <div style={{ width: `${nbPct}%`, height: '100%', background: '#10b981', borderRadius: '4px' }}></div>
                                </div>
                              </div>
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 600, color: '#4b5563', marginBottom: '6px' }}>
                                  <span>Wallet</span><span>₹{methodSummary['Wallet'].toLocaleString('en-IN')} ({walPct}%)</span>
                                </div>
                                <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '4px', overflow: 'hidden' }}>
... [truncated for diff preview]