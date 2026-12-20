
import React, { useState } from 'react';
import { 
  X, ArrowLeft, User, Shield, Zap, Monitor, ChevronRight, 
  Globe, Volume2, Moon, Lock, BellRing, Check, Smartphone, 
  RefreshCcw, LogOut, CheckCircle2, Speaker, Coins, Sun, Search,
  Loader2, KeyRound, Clock
} from 'lucide-react';
import { UserSettings } from '../types';
import { LANGUAGES } from '../translations';
import { AVAILABLE_CURRENCIES, TIMEZONES } from '../constants';
import { auth, db } from '../firebase';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
}

type View = 'MAIN' | 'LANGUAGE' | 'THEME' | 'SECURITY' | 'PASSWORD' | 'CURRENCY' | 'TIMEZONE';

const SettingsOverlay: React.FC<Props> = ({ isOpen, onClose, settings, updateSettings }) => {
  const [activeView, setActiveView] = useState<View>('MAIN');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Password State
  const [passForm, setPassForm] = useState({ current: '', new: '', confirm: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleBack = () => {
    if (activeView === 'MAIN') onClose();
    else {
        setActiveView('MAIN');
        setSearchTerm('');
        setErrorMsg(null);
        setSuccessMsg(null);
        setPassForm({ current: '', new: '', confirm: '' });
    }
  };

  const selectedLang = LANGUAGES.find(l => l.code === settings.language) || LANGUAGES[0];
  const selectedCurrency = AVAILABLE_CURRENCIES.find(c => c.code === settings.currency) || AVAILABLE_CURRENCIES[0];
  // Simple check to find label, otherwise show code
  const selectedTimezoneLabel = TIMEZONES.find(t => t.code === settings.timezone)?.label || settings.timezone;

  const handle2FAToggle = async () => {
      const newVal = !settings.twoFactorAuth;
      updateSettings({ twoFactorAuth: newVal });
      if (auth.currentUser) {
          try {
              await updateDoc(doc(db, "users", auth.currentUser.uid), {
                  twoFactorAuth: newVal
              });
          } catch(e) { console.error("Failed to save 2FA setting", e instanceof Error ? e.message : String(e)); }
      }
  };

  const handleChangePassword = async () => {
      setErrorMsg(null);
      setSuccessMsg(null);
      
      if (!passForm.current || !passForm.new || !passForm.confirm) {
          setErrorMsg("All fields are required");
          return;
      }
      if (passForm.new !== passForm.confirm) {
          setErrorMsg("New passwords do not match");
          return;
      }
      if (passForm.new.length < 6) {
          setErrorMsg("Password must be at least 6 characters");
          return;
      }

      setIsLoading(true);
      try {
          const user = auth.currentUser;
          if (user && user.email) {
              const cred = EmailAuthProvider.credential(user.email, passForm.current);
              await reauthenticateWithCredential(user, cred);
              await updatePassword(user, passForm.new);
              setSuccessMsg("Password updated successfully!");
              setPassForm({ current: '', new: '', confirm: '' });
          } else {
              setErrorMsg("User session expired. Please relogin.");
          }
      } catch (e: any) {
          console.error("Password Update Error", e instanceof Error ? e.message : String(e));
          if (e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') setErrorMsg("Incorrect current password");
          else if (e.code === 'auth/too-many-requests') setErrorMsg("Too many attempts. Try again later.");
          else if (e.code === 'auth/requires-recent-login') setErrorMsg("Please log out and log in again to change password.");
          else setErrorMsg("Failed to update password. Try again.");
      }
      setIsLoading(false);
  };

  const renderCurrencyView = () => {
    const filteredCurrencies = AVAILABLE_CURRENCIES.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-5 h-full flex flex-col animate-in slide-in-from-right duration-300">
            <div className="mb-4">
                <div className="relative">
                    <Search className="absolute left-3 top-3 text-muted" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search currency..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-hover border border-border rounded-xl py-3 pl-10 pr-4 text-sm font-bold text-txt outline-none focus:border-[#315CFD]"
                    />
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pb-20">
                {filteredCurrencies.map(curr => (
                    <button 
                        key={curr.code}
                        onClick={() => { updateSettings({ currency: curr.code }); handleBack(); }}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                            settings.currency === curr.code 
                            ? 'bg-card border-blue-500/50 shadow-lg shadow-blue-500/10' 
                            : 'bg-hover border-border hover:border-gray-500'
                        }`}
                    >
                        <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 rounded-full overflow-hidden border border-border relative">
                                <img src={`https://flagcdn.com/w80/${curr.flag}.png`} className="w-full h-full object-cover" alt={curr.code} />
                            </div>
                            <div className="text-left">
                                <p className="font-bold text-txt">{curr.code} - {curr.symbol}</p>
                                <p className="text-xs text-muted font-medium">{curr.name}</p>
                            </div>
                        </div>
                        {settings.currency === curr.code && <CheckCircle2 className="text-[#315CFD]" size={20} />}
                    </button>
                ))}
            </div>
        </div>
    );
  };

  const renderTimezoneView = () => {
      const filteredTimezones = TIMEZONES.filter(tz => 
          tz.label.toLowerCase().includes(searchTerm.toLowerCase()) || 
          tz.code.toLowerCase().includes(searchTerm.toLowerCase())
      );

      return (
          <div className="p-5 h-full flex flex-col animate-in slide-in-from-right duration-300">
              <div className="mb-4">
                  <div className="relative">
                      <Search className="absolute left-3 top-3 text-muted" size={18} />
                      <input 
                          type="text" 
                          placeholder="Search city or zone..." 
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full bg-hover border border-border rounded-xl py-3 pl-10 pr-4 text-sm font-bold text-txt outline-none focus:border-[#315CFD]"
                      />
                  </div>
              </div>
              
              <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pb-20">
                  {filteredTimezones.map(tz => (
                      <button 
                          key={tz.code}
                          onClick={() => { updateSettings({ timezone: tz.code }); handleBack(); }}
                          className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                              settings.timezone === tz.code 
                              ? 'bg-card border-blue-500/50 shadow-lg shadow-blue-500/10' 
                              : 'bg-hover border-border hover:border-gray-500'
                          }`}
                      >
                          <div className="flex items-center space-x-4">
                              <div className="text-left">
                                  <p className="font-bold text-txt">{tz.label}</p>
                                  <p className="text-xs text-muted font-medium font-mono">{tz.offset} (UTC)</p>
                              </div>
                          </div>
                          {settings.timezone === tz.code && <CheckCircle2 className="text-[#315CFD]" size={20} />}
                      </button>
                  ))}
              </div>
          </div>
      );
  };

  const renderLanguageView = () => (
    <div className="p-5 animate-in slide-in-from-right duration-300">
      <h3 className="text-xs font-black text-muted uppercase tracking-widest mb-4 px-2">Select Language</h3>
      <div className="grid grid-cols-1 gap-2">
        {LANGUAGES.map((lang) => (
            <button 
            key={lang.code}
            onClick={() => {
                updateSettings({ language: lang.code as any });
                handleBack();
            }}
            className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                settings.language === lang.code 
                ? 'bg-card border-blue-500/50 shadow-sm' 
                : 'bg-hover border-border hover:border-gray-500'
            }`}
            >
            <div className="flex items-center space-x-4">
                <span className="text-2xl">{lang.flag}</span>
                <span className={`text-sm font-bold ${settings.language === lang.code ? 'text-[#315CFD]' : 'text-txt'}`}>
                {lang.label}
                </span>
            </div>
            {settings.language === lang.code && <CheckCircle2 size={18} className="text-[#315CFD]" />}
            </button>
        ))}
      </div>
    </div>
  );

  const renderThemeView = () => (
    <div className="p-5 space-y-4 animate-in slide-in-from-right duration-300">
      <h3 className="text-xs font-black text-muted uppercase tracking-widest px-2">Appearance</h3>
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => updateSettings({ theme: 'LIGHT' })}
          className={`p-6 rounded-3xl border-2 transition-all relative overflow-hidden flex flex-col items-center justify-center space-y-3 ${
            settings.theme === 'LIGHT' ? 'border-[#315CFD] bg-white text-black' : 'border-border bg-hover text-muted'
          }`}
        >
          <Sun size={32} className={settings.theme === 'LIGHT' ? 'text-orange-500' : 'text-muted'} />
          <p className="text-sm font-black">Light Mode</p>
          {settings.theme === 'LIGHT' && <div className="absolute top-3 right-3 text-[#315CFD]"><CheckCircle2 size={20} /></div>}
        </button>

        <button 
          onClick={() => updateSettings({ theme: 'DARK' })}
          className={`p-6 rounded-3xl border-2 transition-all relative overflow-hidden flex flex-col items-center justify-center space-y-3 ${
            settings.theme === 'DARK' ? 'border-[#315CFD] bg-[#0B1222] text-white' : 'border-border bg-hover text-muted'
          }`}
        >
          <Moon size={32} className={settings.theme === 'DARK' ? 'text-blue-400' : 'text-muted'} />
          <p className="text-sm font-black">Dark Mode</p>
          {settings.theme === 'DARK' && <div className="absolute top-3 right-3 text-[#315CFD]"><CheckCircle2 size={20} /></div>}
        </button>
      </div>
    </div>
  );

  const renderSecurityView = () => (
    <div className="p-5 space-y-6 animate-in slide-in-from-right duration-300">
       <div className="space-y-4">
          <h3 className="text-xs font-black text-muted uppercase tracking-widest px-2">Authentication</h3>
          <div className="bg-card border border-border rounded-3xl overflow-hidden">
             <div className="p-5 flex items-center justify-between border-b border-border">
                <div className="flex items-center space-x-4">
                   <div className="p-2 bg-[#315CFD]/20 text-[#315CFD] rounded-xl"><Smartphone size={20} /></div>
                   <div>
                      <p className="text-sm font-bold text-txt">Two-Factor Auth (2FA)</p>
                      <p className="text-xs text-muted">Google Authenticator</p>
                   </div>
                </div>
                <button 
                  onClick={handle2FAToggle}
                  className={`w-12 h-6 rounded-full transition-all relative ${settings.twoFactorAuth ? 'bg-green-500' : 'bg-hover'}`}
                >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${settings.twoFactorAuth ? 'left-7' : 'left-1'}`} />
                </button>
             </div>
             
             <button 
               onClick={() => { setActiveView('PASSWORD'); }}
               className="w-full p-5 flex items-center justify-between hover:bg-hover transition-colors text-left"
             >
                <div className="flex items-center space-x-4">
                   <div className="p-2 bg-hover text-muted rounded-xl"><Lock size={20} /></div>
                   <div>
                      <p className="text-sm font-bold text-txt">Change Password</p>
                      <p className="text-xs text-muted">Secure your account</p>
                   </div>
                </div>
                <ChevronRight size={18} className="text-muted" />
             </button>
          </div>
       </div>
    </div>
  );

  const renderPasswordView = () => (
      <div className="p-5 space-y-6 animate-in slide-in-from-right duration-300">
          <div className="bg-card border border-border rounded-3xl p-6">
              <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-[#315CFD]/10 rounded-full flex items-center justify-center mx-auto mb-4 text-[#315CFD]">
                      <KeyRound size={32} />
                  </div>
                  <h3 className="text-lg font-black text-txt">Update Password</h3>
                  <p className="text-xs text-muted">Ensure your account stays secure</p>
              </div>

              {errorMsg && <div className="p-3 bg-red-500/10 text-red-500 text-xs font-bold rounded-xl mb-4 text-center">{errorMsg}</div>}
              {successMsg && <div className="p-3 bg-green-500/10 text-green-500 text-xs font-bold rounded-xl mb-4 text-center">{successMsg}</div>}

              <div className="space-y-4">
                  <div>
                      <label className="text-[10px] font-bold text-muted uppercase tracking-widest ml-1">Current Password</label>
                      <input 
                          type="password" 
                          value={passForm.current}
                          onChange={e => setPassForm({...passForm, current: e.target.value})}
                          className="w-full bg-hover border border-border rounded-xl px-4 py-3 text-sm font-bold text-txt outline-none focus:border-[#315CFD] transition-all mt-1"
                          placeholder="••••••••"
                      />
                  </div>
                  <div>
                      <label className="text-[10px] font-bold text-muted uppercase tracking-widest ml-1">New Password</label>
                      <input 
                          type="password" 
                          value={passForm.new}
                          onChange={e => setPassForm({...passForm, new: e.target.value})}
                          className="w-full bg-hover border border-border rounded-xl px-4 py-3 text-sm font-bold text-txt outline-none focus:border-[#315CFD] transition-all mt-1"
                          placeholder="••••••••"
                      />
                  </div>
                  <div>
                      <label className="text-[10px] font-bold text-muted uppercase tracking-widest ml-1">Confirm New Password</label>
                      <input 
                          type="password" 
                          value={passForm.confirm}
                          onChange={e => setPassForm({...passForm, confirm: e.target.value})}
                          className="w-full bg-hover border border-border rounded-xl px-4 py-3 text-sm font-bold text-txt outline-none focus:border-[#315CFD] transition-all mt-1"
                          placeholder="••••••••"
                      />
                  </div>

                  <button 
                      onClick={handleChangePassword}
                      disabled={isLoading}
                      className="w-full py-4 bg-[#315CFD] hover:bg-blue-600 text-white rounded-xl font-black text-sm uppercase tracking-widest shadow-lg shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 mt-4"
                  >
                      {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Update Password'}
                  </button>
              </div>
          </div>
      </div>
  );

  return (
    <div className="fixed inset-0 z-[250] bg-main flex flex-col animate-in slide-in-from-right duration-300 text-txt">
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-border bg-card sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <button onClick={handleBack} className="p-2 hover:bg-hover rounded-full transition-colors">
            <ArrowLeft size={22} className="text-muted hover:text-txt" />
          </button>
          <h2 className="text-xl font-bold">
            {activeView === 'MAIN' && 'Settings'}
            {activeView === 'LANGUAGE' && 'Language'}
            {activeView === 'THEME' && 'Appearance'}
            {activeView === 'SECURITY' && 'Security'}
            {activeView === 'PASSWORD' && 'Security'}
            {activeView === 'CURRENCY' && 'Currency'}
            {activeView === 'TIMEZONE' && 'Timezone'}
          </h2>
        </div>
        <button onClick={onClose} className="p-2 text-muted hover:text-txt hover:bg-hover rounded-full transition-colors">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-main">
        {activeView === 'MAIN' ? (
          <div className="px-5 space-y-6 py-6">
              <div className="space-y-3">
                  <h4 className="px-2 text-[11px] font-black text-muted uppercase tracking-[0.2em]">General</h4>
                  <div className="bg-card rounded-[2rem] border border-border overflow-hidden shadow-sm">
                    <SelectItem 
                        icon={<Coins size={18} />} 
                        label="Currency" 
                        value={selectedCurrency.code}
                        iconRight={<img src={`https://flagcdn.com/w40/${selectedCurrency.flag}.png`} className="w-5 h-3.5 rounded-sm object-cover shadow-sm" alt="flag" />}
                        onClick={() => setActiveView('CURRENCY')}
                    />
                    <SelectItem 
                        icon={<Clock size={18} />} 
                        label="Timezone" 
                        value={selectedTimezoneLabel}
                        onClick={() => setActiveView('TIMEZONE')}
                    />
                    <SelectItem 
                        icon={<Globe size={18} />} 
                        label="Language" 
                        value={selectedLang.label}
                        iconRight={<span className="text-lg">{selectedLang.flag}</span>}
                        onClick={() => setActiveView('LANGUAGE')}
                    />
                    <SelectItem 
                        icon={settings.theme === 'LIGHT' ? <Sun size={18} /> : <Moon size={18} />} 
                        label="Theme" 
                        value={settings.theme === 'LIGHT' ? 'Light' : 'Dark'}
                        onClick={() => setActiveView('THEME')}
                    />
                  </div>
              </div>

              <div className="space-y-3">
                  <h4 className="px-2 text-[11px] font-black text-muted uppercase tracking-[0.2em]">Trading</h4>
                  <div className="bg-card rounded-[2rem] border border-border overflow-hidden shadow-sm">
                    <ToggleItem 
                        icon={<Zap size={18} />} 
                        label="One-click Trading" 
                        sub="Trade instantly without confirmation"
                        enabled={settings.oneClickTrade}
                        onToggle={() => updateSettings({ oneClickTrade: !settings.oneClickTrade })}
                    />
                    <ToggleItem 
                        icon={<BellRing size={18} />} 
                        label="Notifications" 
                        sub="Show popups for trade results"
                        enabled={settings.tradeConfirmations}
                        onToggle={() => updateSettings({ tradeConfirmations: !settings.tradeConfirmations })}
                    />
                  </div>
              </div>

              <div className="space-y-3">
                  <h4 className="px-2 text-[11px] font-black text-muted uppercase tracking-[0.2em]">Security</h4>
                  <div className="bg-card rounded-[2rem] border border-border overflow-hidden shadow-sm">
                    <SelectItem 
                        icon={<Shield size={18} />} 
                        label="Security Settings" 
                        value={settings.twoFactorAuth ? "High" : "Medium"}
                        onClick={() => setActiveView('SECURITY')}
                    />
                  </div>
              </div>
          </div>
        ) : activeView === 'LANGUAGE' ? renderLanguageView()
          : activeView === 'THEME' ? renderThemeView()
          : activeView === 'SECURITY' ? renderSecurityView()
          : activeView === 'PASSWORD' ? renderPasswordView()
          : activeView === 'TIMEZONE' ? renderTimezoneView()
          : renderCurrencyView()
        }
      </div>
    </div>
  );
};

const ToggleItem = ({ icon, label, sub, enabled, onToggle }: any) => (
  <div className="flex items-center justify-between p-5 border-b border-border last:border-0 hover:bg-hover transition-colors">
     <div className="flex items-center space-x-4">
        <div className="text-muted">{icon}</div>
        <div>
           <p className="text-sm font-bold text-txt">{label}</p>
           <p className="text-[10px] text-muted font-medium">{sub}</p>
        </div>
     </div>
     <button onClick={onToggle} className={`w-12 h-6 rounded-full transition-all relative ${enabled ? 'bg-[#315CFD]' : 'bg-hover'}`}>
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${enabled ? 'left-7' : 'left-1'}`} />
     </button>
  </div>
);

const SelectItem = ({ icon, label, value, iconRight, onClick }: any) => (
  <button onClick={onClick} className="w-full flex items-center justify-between p-5 border-b border-border last:border-0 hover:bg-hover transition-colors text-left group">
     <div className="flex items-center space-x-4">
        <div className="text-muted group-hover:text-[#315CFD] transition-colors">{icon}</div>
        <p className="text-sm font-bold text-txt group-hover:text-txt transition-colors">{label}</p>
     </div>
     <div className="flex items-center space-x-2">
        {iconRight}
        <span className="text-xs font-bold text-[#315CFD] truncate max-w-[120px] text-right">{value}</span>
        <ChevronRight size={16} className="text-border group-hover:text-[#315CFD] transition-colors" />
     </div>
  </button>
);

export default SettingsOverlay;
