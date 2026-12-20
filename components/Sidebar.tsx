
import React, { useEffect, useState, useMemo } from 'react';
import { 
  X, Settings, HelpCircle, Trophy, Zap, Share2, ChevronRight, User, Wallet, 
  LogOut, Calendar, GraduationCap, Compass, MessageSquare, Lock, Crown, 
  Star, BarChart2, ArrowRight, FileText, Layers
} from 'lucide-react';
import { UserRole, UserData } from '../types';
import { TRANSLATIONS, LanguageCode } from '../translations';
import { auth } from '../firebase';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenSignals: () => void;
  onOpenTournaments: () => void;
  onOpenLeaderboard: () => void;
  onOpenCalendar: () => void;
  onOpenFinancialHistory: () => void;
  onOpenReferral: () => void;
  onOpenSettings: () => void;
  onOpenSupport: () => void;
  onOpenAbout: () => void;
  onOpenAcademy: () => void;
  onOpenStrategies: () => void;
  onOpenChat: () => void;
  onOpenAdmin: () => void;
  onLogout?: () => void;
  userRole?: UserRole; 
  language?: LanguageCode;
  accountId?: string;
  userData: UserData | null;
}

const Sidebar: React.FC<Props> = ({ 
  isOpen, onClose, onOpenSignals, onOpenTournaments, onOpenLeaderboard, onOpenCalendar,
  onOpenFinancialHistory, onOpenReferral, onOpenSettings, onOpenSupport, onOpenAbout,
  onOpenAcademy, onOpenStrategies, onOpenChat, onOpenAdmin, onLogout, userRole = 'USER', language = 'EN', accountId = '...', userData
}) => {
  
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
    } else {
      const timer = setTimeout(() => setIsVisible(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Level Logic
  const levelData = useMemo(() => {
      const totalTraded = userData?.totalTraded || 0;
      const thresholds = [0, 500, 2500, 10000, 50000, 250000]; // Level 1 to 6 starts
      let currentLevel = 1;
      let minVol = 0;
      let maxVol = 500;

      for (let i = 0; i < thresholds.length; i++) {
          if (totalTraded >= thresholds[i]) {
              currentLevel = i + 1;
              minVol = thresholds[i];
              maxVol = thresholds[i+1] || (thresholds[i] * 5); 
          }
      }
      
      const progress = Math.min(100, Math.max(0, ((totalTraded - minVol) / (maxVol - minVol)) * 100));
      return { level: currentLevel, progress };
  }, [userData]);

  if (!isVisible && !isOpen) return null;

  const t = (key: string) => TRANSLATIONS[language]?.[key] || TRANSLATIONS['EN'][key] || key;
  const hasAdminAccess = ['SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER', 'SUPPORT_AGENT', 'RISK_MANAGER'].includes(userRole);

  return (
    <div className={`fixed inset-0 z-[999] flex justify-start ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}>
      
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ease-out ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />

      {/* Sidebar Container */}
      <div 
        className={`
            relative w-full md:w-[380px] h-full bg-main border-r border-border 
            transform transition-transform duration-300 cubic-bezier(0.2, 0.0, 0.2, 1) flex flex-col shadow-2xl
            ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        
        {/* Header */}
        <div className="px-6 py-5 flex items-center justify-between border-b border-border bg-card">
            <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-[#315CFD] flex items-center justify-center shadow-lg shadow-blue-500/20 overflow-hidden">
                    <img src="https://i.imghippo.com/files/mA4251YjM.jpg" alt="Logo" className="w-full h-full object-cover" />
                </div>
                <div>
                    <h2 className="text-lg font-black text-txt leading-none tracking-tight">Menu</h2>
                    <p className="text-[10px] text-muted font-bold uppercase tracking-widest mt-1">Dashboard</p>
                </div>
            </div>
            <button 
                onClick={onClose} 
                className="w-9 h-9 rounded-full bg-hover flex items-center justify-center text-muted hover:text-txt hover:bg-red-500/10 hover:text-red-500 transition-all active:scale-90 border border-border"
            >
                <X size={18} />
            </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-6 bg-main">
            
            {/* User Profile Card */}
            <div className="bg-card p-5 rounded-[1.5rem] border border-border relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#315CFD]/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-[#315CFD]/20 transition-colors"></div>
                
                <div className="flex items-center space-x-4 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-hover flex items-center justify-center border border-border shadow-inner text-muted">
                        <User size={24} />
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between items-start">
                            <h3 className="text-txt font-black text-base">Trader</h3>
                            <div className="bg-[#315CFD]/10 text-[#315CFD] px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border border-[#315CFD]/20">
                                {userRole === 'USER' ? 'Standard' : userRole}
                            </div>
                        </div>
                        <p className="text-[10px] text-muted font-mono mb-2 tracking-wide">ID: {accountId}</p>
                        
                        <div className="h-1.5 w-full bg-hover rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-[#315CFD] rounded-full transition-all duration-1000 ease-out" 
                                style={{ width: `${levelData.progress}%` }}
                            ></div>
                        </div>
                        <p className="text-[8px] text-muted mt-1 text-right font-bold uppercase">Level {levelData.level}</p>
                    </div>
                </div>
            </div>

            {/* Feature Grid */}
            <div>
                <h3 className="text-[10px] font-black text-muted uppercase tracking-widest mb-3 pl-2 flex items-center">
                    <Star size={10} className="mr-1 text-[#315CFD]" /> Pro Features
                </h3>
                <div className="grid grid-cols-2 gap-3">
                    <FeatureCard title="AI Signals" sub="93% Accuracy" icon={<Zap size={22} className="text-white" fill="currentColor" />} gradient="from-amber-500 to-orange-600" onClick={() => { onClose(); onOpenSignals(); }} />
                    <FeatureCard title="Tournaments" sub="Win Prizes" icon={<Trophy size={22} className="text-white" fill="currentColor" />} gradient="from-rose-500 to-pink-600" onClick={() => { onClose(); onOpenTournaments(); }} />
                    <FeatureCard title="Strategies" sub="Pro Guides" icon={<Compass size={22} className="text-white" />} gradient="from-violet-500 to-purple-600" onClick={() => { onClose(); onOpenStrategies(); }} />
                    <FeatureCard title="Academy" sub="Learn Free" icon={<GraduationCap size={22} className="text-white" />} gradient="from-blue-500 to-cyan-500" onClick={() => { onClose(); onOpenAcademy(); }} />
                </div>
            </div>

            {/* Menu Sections */}
            <div className="space-y-6">
                <MenuSection title="Community & Social">
                    <MenuItem icon={<BarChart2 />} label={t('leaderboard')} onClick={() => { onClose(); onOpenLeaderboard(); }} color="text-emerald-400" />
                    <MenuItem icon={<MessageSquare />} label="Global Chat" onClick={() => { onClose(); onOpenChat(); }} color="text-blue-400" />
                    <MenuItem icon={<Calendar />} label="News Calendar" onClick={() => { onClose(); onOpenCalendar(); }} color="text-indigo-400" />
                    <MenuItem icon={<Share2 />} label="Affiliate Program" onClick={() => { onClose(); onOpenReferral(); }} color="text-amber-400" badge="Earn" />
                </MenuSection>

                <MenuSection title="Account & Settings">
                    <MenuItem icon={<Wallet />} label="Transactions" onClick={() => { onClose(); onOpenFinancialHistory(); }} color="text-[#315CFD]" />
                    <MenuItem icon={<Settings />} label={t('settings')} onClick={() => { onClose(); onOpenSettings(); }} />
                    <MenuItem icon={<HelpCircle />} label={t('support')} onClick={() => { onClose(); onOpenSupport(); }} />
                    <MenuItem icon={<Layers />} label="About Platform" onClick={() => { onClose(); onOpenAbout(); }} />
                </MenuSection>

                {hasAdminAccess && (
                    <button onClick={() => { onClose(); onOpenAdmin(); }} className="w-full p-1 rounded-2xl bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 group">
                        <div className="flex items-center justify-between px-4 py-3 bg-card/80 backdrop-blur rounded-xl">
                            <div className="flex items-center space-x-3">
                                <div className="p-1.5 bg-red-500 rounded-lg text-white shadow-lg shadow-red-500/20"><Lock size={14} /></div>
                                <div className="text-left">
                                    <p className="text-sm font-black text-txt group-hover:text-red-400 transition-colors">Admin Panel</p>
                                    <p className="text-[9px] text-muted font-bold uppercase">Restricted Area</p>
                                </div>
                            </div>
                            <ArrowRight size={16} className="text-red-500" />
                        </div>
                    </button>
                )}

                <button onClick={() => { if(onLogout) onLogout(); onClose(); }} className="w-full py-4 rounded-2xl bg-card hover:bg-red-500/10 border border-border hover:border-red-500/30 text-muted hover:text-red-500 font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center space-x-2 active:scale-95 group">
                    <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" />
                    <span>{t('logOut')}</span>
                </button>
            </div>

            <div className="text-center pt-4 pb-8">
                <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Hamproo v4.2.0 • Pro Trading</p>
            </div>
        </div>
      </div>
    </div>
  );
};

const MenuSection = ({ title, children }: { title: string, children?: React.ReactNode }) => (
    <div>
        <h4 className="px-2 text-[10px] font-black text-muted uppercase tracking-widest mb-3">{title}</h4>
        <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">{children}</div>
    </div>
);

const MenuItem = ({ icon, label, onClick, color, badge }: any) => (
    <button onClick={onClick} className="w-full flex items-center justify-between p-4 hover:bg-hover transition-colors group active:bg-hover/80">
        <div className="flex items-center space-x-3.5">
            <div className={`${color || 'text-muted'} group-hover:scale-110 transition-transform duration-300`}>{React.cloneElement(icon, { size: 18 })}</div>
            <span className="text-sm font-bold text-txt/80 group-hover:text-txt transition-colors">{label}</span>
        </div>
        <div className="flex items-center space-x-2">
            {badge && <span className="text-[9px] font-black uppercase bg-[#00C076] text-white px-2 py-0.5 rounded-full shadow-sm">{badge}</span>}
            <ChevronRight size={14} className="text-muted group-hover:text-txt transition-colors" />
        </div>
    </button>
);

const FeatureCard = ({ title, sub, icon, gradient, onClick }: any) => (
    <button onClick={onClick} className="relative overflow-hidden rounded-2xl p-4 text-left transition-all active:scale-95 group border border-border hover:border-txt/10 bg-card">
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
        <div className="relative z-10 flex flex-col h-full">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg mb-3 group-hover:scale-110 transition-transform duration-300`}>{icon}</div>
            <span className="text-sm font-black text-txt leading-tight mb-0.5">{title}</span>
            <span className="text-[10px] font-bold text-muted uppercase tracking-wide group-hover:text-txt">{sub}</span>
        </div>
        <div className="absolute -bottom-2 -right-2 opacity-5 group-hover:opacity-10 transition-opacity transform rotate-12">{React.cloneElement(icon, { size: 60 })}</div>
    </button>
);

export default Sidebar;
