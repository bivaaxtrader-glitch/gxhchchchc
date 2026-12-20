
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  ChevronDown, Wallet, Trophy, Activity, Clock, BarChart2, HelpCircle, Repeat, 
  ShoppingBag, ArrowUp, ArrowDown, Compass, Minus, Plus
} from 'lucide-react';
import TradingChart from './components/TradingChart';
import AssetSelector from './components/AssetSelector';
import Sidebar from './components/Sidebar';
import AccountSwitcher from './components/AccountSwitcher';
import TimeframeSelector from './components/TimeframeSelector';
import SignalsOverlay from './components/SignalsOverlay';
import EconomicCalendarOverlay from './components/EconomicCalendarOverlay';
import LeaderboardOverlay from './components/LeaderboardOverlay';
import FinancialHistoryOverlay from './components/FinancialHistoryOverlay';
import ReferralOverlay from './components/ReferralOverlay';
import SettingsOverlay from './components/SettingsOverlay';
import SupportOverlay from './components/SupportOverlay';
import AboutOverlay from './components/AboutOverlay';
import DepositOverlay from './components/DepositOverlay';
import WithdrawOverlay from './components/WithdrawOverlay';
import GlobalChatOverlay from './components/GlobalChatOverlay';
import AdminPanelOverlay from './components/AdminPanelOverlay';
import AuthOverlay from './components/AuthOverlay'; 
import HomePage from './components/HomePage'; 
import IndicatorsOverlay from './components/IndicatorsOverlay';
import AiAnalysisOverlay from './components/AiAnalysisOverlay';
import { Asset, Trade, AccountType, UserSettings, UserRole, ActiveIndicator, IndicatorType, DrawingObject, DrawingToolType, UserData } from './types';
import { ASSETS, AVAILABLE_CURRENCIES } from './constants';
import { TRANSLATIONS } from './translations';
import { db, auth } from './firebase'; 
import { doc, onSnapshot, updateDoc, setDoc, increment, collection, query, where } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth'; 
import { getDeterministicPrice, getSyncedNow } from './marketEngine'; 

const NavBtn = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick} 
    className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-200 ${active ? 'text-white' : 'text-gray-500 hover:text-white'}`}
  >
    <div className="mb-0.5">{icon}</div>
    <span className="text-[9px] font-bold tracking-tight uppercase">{label}</span>
  </button>
);

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<UserRole>('USER'); 
  const [userData, setUserData] = useState<UserData | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAuthScreen, setShowAuthScreen] = useState(false); 

  const [activeTab, setActiveTab] = useState<'chart' | 'trades' | 'market' | 'rewards' | 'help'>('chart');
  const [selectedAsset, setSelectedAsset] = useState(ASSETS.find(a => a.id === 'eurusd_otc') || ASSETS[0]); 
  
  const [activeIndicators, setActiveIndicators] = useState<ActiveIndicator[]>([]);
  const [activeDrawings, setActiveDrawings] = useState<DrawingObject[]>([]);
  const [currentDrawingTool, setCurrentDrawingTool] = useState<DrawingToolType>(null);
  const [isIndicatorsOpen, setIsIndicatorsOpen] = useState(false);

  const [currentPrice, setCurrentPrice] = useState(selectedAsset.basePrice);
  const [trades, setTrades] = useState<Trade[]>([]); 
  
  const [accountType, setAccountType] = useState<AccountType>('REAL');
  const [demoBalance, setDemoBalance] = useState(10000); 
  const [realBalance, setRealBalance] = useState(0); 
  
  const [investmentAmount, setInvestmentAmount] = useState(120); 
  const [tradeDuration, setTradeDuration] = useState('duration:00:01:00');
  const [candleTimeframe, setCandleTimeframe] = useState('1m'); 
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isSignalsOpen, setIsSignalsOpen] = useState(false);
  const [isAiAnalysisOpen, setIsAiAnalysisOpen] = useState(false);
  const [isTimeframeOpen, setIsTimeframeOpen] = useState(false);

  const [userSettings, setUserSettings] = useState<UserSettings>({
    oneClickTrade: false,
    tradeConfirmations: true,
    soundEffects: true,
    language: 'BN',
    theme: 'DARK',
    twoFactorAuth: false,
    currency: 'BDT',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  });

  const currentCurrency = AVAILABLE_CURRENCIES.find(c => c.code === userSettings.currency) || AVAILABLE_CURRENCIES[0];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        const userRef = doc(db, "users", user.uid);
        
        onSnapshot(userRef, (snap) => {
          if (snap.exists()) {
            const data = snap.data() as UserData;
            setUserData(data);
            setRealBalance(data.realBalance || 0);
            setDemoBalance(data.demoBalance || 0);
            setUserRole(data.role || 'USER');
          }
        }, (err) => console.warn("User sync error:", err.message));

        const tradesQuery = query(collection(db, "trades"), where("userId", "==", user.uid), where("status", "==", "OPEN"));
        onSnapshot(tradesQuery, (snap) => {
            const list = snap.docs.map(d => ({ ...d.data(), id: d.id } as Trade));
            setTrades(list);
        }, (err) => console.warn("Trades sync error:", err.message));

      } else {
        setCurrentUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = getSyncedNow(); 
      const syncedPrice = getDeterministicPrice(selectedAsset, now);
      setCurrentPrice(syncedPrice);
    }, 50); 
    return () => clearInterval(interval);
  }, [selectedAsset]);

  const displayBalance = useMemo(() => {
    const base = accountType === 'REAL' ? realBalance : demoBalance;
    return (base * currentCurrency.rate).toLocaleString(undefined, { minimumFractionDigits: 2 });
  }, [accountType, realBalance, demoBalance, currentCurrency.rate]);

  const executeTrade = async (type: 'HIGHER' | 'LOWER') => {
      if (!currentUser) return;
      const now = getSyncedNow();
      const durationParts = tradeDuration.replace('duration:', '').split(':').map(Number);
      const durationMs = (durationParts[0] * 3600 + durationParts[1] * 60 + durationParts[2]) * 1000;
      const expiry = now + durationMs;
      const investInUsd = investmentAmount / currentCurrency.rate;
      const currentBal = accountType === 'REAL' ? realBalance : demoBalance;

      if (currentBal < investInUsd) { alert("Insufficient balance!"); return; }

      const tradeId = `TRD_${Date.now()}`;
      try {
          const userRef = doc(db, "users", currentUser.uid);
          const balanceKey = accountType === 'REAL' ? 'realBalance' : 'demoBalance';
          await updateDoc(userRef, { [balanceKey]: increment(-investInUsd) });
          await setDoc(doc(db, "trades", tradeId), {
              id: tradeId, asset: selectedAsset.name, amount: investInUsd, type,
              entryPrice: currentPrice, timestamp: now, expiry, status: 'OPEN',
              accountType, userId: currentUser.uid, currencyRate: currentCurrency.rate,
              currencySymbol: userSettings.currency === 'BDT' ? '৳' : '$'
          });
      } catch (e) { alert("Trade failed."); }
  };

  if (authLoading) return <div className="h-screen bg-main flex items-center justify-center text-white">Loading...</div>;
  if (!currentUser) return showAuthScreen ? <AuthOverlay onAuthenticated={setCurrentUser} onBack={() => setShowAuthScreen(false)} /> : <HomePage onLoginClick={() => setShowAuthScreen(true)} />;

  return (
    <div className="flex flex-col h-[100dvh] overflow-hidden bg-main text-txt font-sans select-none">
      
      {/* HEADER */}
      <header className="flex items-center justify-between px-4 h-12 bg-[#02050A] border-b border-white/5 z-50 shrink-0">
        <div onClick={() => setIsSidebarOpen(true)} className="relative cursor-pointer">
            <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-[#161F32] bg-[#0B1222]">
                <img src={userData?.avatarUrl || "https://i.imghippo.com/files/mA4251YjM.jpg"} alt="User" className="w-full h-full object-cover" />
            </div>
        </div>

        <div onClick={() => setIsAccountModalOpen(true)} className="flex flex-col items-center cursor-pointer active:opacity-70 transition-opacity">
            <span className="text-white text-sm font-black tracking-tight">{userSettings.currency} {displayBalance}</span>
            <div className="flex items-center text-gray-500 text-[8px] font-bold uppercase">
                <span>{accountType === 'REAL' ? 'Real Account' : 'Demo Account'}</span>
                <ChevronDown size={10} className="ml-1" />
            </div>
        </div>

        <button onClick={() => setIsDepositOpen(true)} className="w-8 h-8 bg-[#00C076] rounded-lg flex items-center justify-center text-white shadow-lg active:scale-95 transition-transform">
          <Wallet size={16} strokeWidth={2.5} />
        </button>
      </header>

      {/* ASSET BAR */}
      <div className="flex items-center justify-between px-4 h-9 bg-[#02050A] border-b border-white/5 shrink-0 z-40">
        <button onClick={() => setIsAssetModalOpen(true)} className="flex items-center space-x-2">
          <span className="text-white font-black text-[11px] uppercase tracking-tighter">{selectedAsset.name}</span>
          <span className="text-[#0FAF59] font-bold text-[11px]">{selectedAsset.profitability}%</span>
          <ChevronDown size={12} className="text-gray-500" />
        </button>
        
        <div className="flex items-center space-x-3">
          <button onClick={() => setIsAiAnalysisOpen(true)} className="text-gray-400"><Activity size={16} /></button>
          <button onClick={() => setIsIndicatorsOpen(true)} className="text-gray-400"><Compass size={16} /></button>
          <button onClick={() => setIsTimeframeOpen(true)} className="text-white font-bold text-[10px] bg-[#0B1222] px-1.5 py-0.5 rounded-md border border-white/5">{candleTimeframe}</button>
        </div>
      </div>

      {/* CHART AREA */}
      <div className="flex-1 relative overflow-hidden bg-main">
        <TradingChart 
          asset={selectedAsset} activeTrades={trades} onPriceUpdate={() => {}} selectedTimeframe={candleTimeframe} 
          currentPriceProp={currentPrice} chartConfig={{type: 'candle', upColor: '#0FAF59', downColor: '#FF6251'}} 
          currencySymbol={userSettings.currency === 'BDT' ? '৳' : '$'} chartType="candle" theme="DARK" lastClosedTrade={null} timezone={userSettings.timezone}
        />
      </div>

      {/* COMPACT TRADING PANEL */}
      <div className="bg-[#0B1222] border-t border-white/5 pb-1 px-3 z-[100] shrink-0">
        <div className="flex items-center justify-between py-1 text-[8px] font-bold text-gray-500 uppercase tracking-tight">
            <span>Fixed Time mode</span>
            <span>Profit: +৳{(investmentAmount * (selectedAsset.profitability/100)).toFixed(2)}</span>
        </div>
        
        <div className="grid grid-cols-2 gap-2 mb-1.5">
            <div className="flex items-center bg-[#02050A] rounded-lg border border-white/5 h-10 overflow-hidden">
                <button className="w-8 h-full flex items-center justify-center text-gray-400"><Minus size={14} /></button>
                <div className="flex-1 text-center font-black text-white text-xs">1 min</div>
                <button className="w-8 h-full flex items-center justify-center text-gray-400"><Plus size={14} /></button>
            </div>
            
            <div className="flex items-center bg-[#02050A] rounded-lg border border-white/5 h-10 overflow-hidden">
                <button onClick={() => setInvestmentAmount(Math.max(1, investmentAmount - 20))} className="w-8 h-full flex items-center justify-center text-gray-400"><Minus size={14} /></button>
                <div className="flex-1 text-center font-black text-white text-xs">{userSettings.currency} {investmentAmount}</div>
                <button onClick={() => setInvestmentAmount(investmentAmount + 20)} className="w-8 h-full flex items-center justify-center text-gray-400"><Plus size={14} /></button>
            </div>
        </div>

        <div className="flex items-center space-x-2 h-12">
            <button onClick={() => executeTrade('LOWER')} className="flex-1 h-full bg-[#FF6251] rounded-xl flex items-center justify-between px-4 active:scale-95 transition-all shadow-lg"><span className="text-white text-sm font-black uppercase">Down</span><ArrowDown size={18} strokeWidth={3} className="text-white/70" /></button>
            <button onClick={() => setIsAiAnalysisOpen(true)} className="w-10 h-10 rounded-full bg-[#02050A] border border-white/5 flex items-center justify-center text-gray-400 active:bg-[#315CFD] active:text-white"><Clock size={18} /></button>
            <button onClick={() => executeTrade('HIGHER')} className="flex-1 h-full bg-[#0FAF59] rounded-xl flex items-center justify-between px-4 active:scale-95 transition-all shadow-lg"><span className="text-white text-sm font-black uppercase">Up</span><ArrowUp size={18} strokeWidth={3} className="text-white/70" /></button>
        </div>
      </div>

      {/* NAVIGATION BAR */}
      <nav className="flex items-center justify-around bg-[#02050A] border-t border-white/5 h-14 shrink-0 z-[110]">
        <NavBtn active={activeTab === 'chart'} onClick={() => setActiveTab('chart')} icon={<BarChart2 size={18} />} label="Terminal" />
        <NavBtn active={activeTab === 'trades'} onClick={() => setActiveTab('trades')} icon={<Repeat size={18} />} label="Trades" />
        <NavBtn active={activeTab === 'market'} onClick={() => setActiveTab('market')} icon={<ShoppingBag size={18} />} label="Market" />
        <NavBtn active={activeTab === 'rewards'} onClick={() => setActiveTab('rewards')} icon={<Trophy size={18} />} label="Rewards" />
        <NavBtn active={activeTab === 'help'} onClick={() => setActiveTab('help')} icon={<HelpCircle size={18} />} label="Help" />
      </nav>

      {/* Overlays */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} onOpenSignals={() => setIsSignalsOpen(true)} onOpenTournaments={() => {}} onOpenLeaderboard={() => {}} onOpenCalendar={() => {}} onOpenFinancialHistory={() => {}} onOpenReferral={() => {}} onOpenSettings={() => {}} onOpenSupport={() => {}} onOpenAbout={() => {}} onOpenAcademy={() => {}} onOpenStrategies={() => {}} onOpenChat={() => {}} onOpenAdmin={() => {}} onLogout={() => auth.signOut()} userRole={userRole} userData={userData} />
      <AssetSelector 
        isOpen={isAssetModalOpen} 
        onClose={() => setIsAssetModalOpen(false)} 
        onSelect={(asset) => {
          setSelectedAsset(asset);
          setIsAssetModalOpen(false); // FIXED: Select করার পর মেনু বন্ধ হবে
        }} 
        assets={ASSETS} 
      />
      <AccountSwitcher isOpen={isAccountModalOpen} onClose={() => setIsAccountModalOpen(false)} accountType={accountType} onSwitch={setAccountType} demoBalance={demoBalance} realBalance={realBalance} bonusBalance={0} tournamentBalance={0} onOpenDeposit={() => setIsDepositOpen(true)} onOpenWithdraw={() => setIsWithdrawOpen(true)} />
      <DepositOverlay isOpen={isDepositOpen} onClose={() => setIsDepositOpen(false)} onDeposit={() => {}} paymentConfig={[]} />
      <WithdrawOverlay isOpen={isWithdrawOpen} onClose={() => setIsWithdrawOpen(false)} realBalance={realBalance} exchangeRate={1} onWithdraw={() => true} paymentConfig={[]} userData={userData} />
      <IndicatorsOverlay isOpen={isIndicatorsOpen} onClose={() => setIsIndicatorsOpen(false)} activeIndicators={activeIndicators} onAddIndicator={() => {}} onRemoveIndicator={() => {}} />
    </div>
  );
}
