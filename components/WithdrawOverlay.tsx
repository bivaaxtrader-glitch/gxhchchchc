
import React, { useState, useEffect } from 'react';
import { X, ArrowLeft, ScanLine, History, HelpCircle, ChevronDown, CheckCircle2, Shield, Lock, Eye, EyeOff, AlertCircle, Fingerprint, ShieldAlert, Loader2, Wallet } from 'lucide-react';
import { db, auth } from '../firebase';
import { doc, setDoc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { PaymentMethodConfig, UserData } from '../types';
import { AVAILABLE_CURRENCIES } from '../constants';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  realBalance: number;
  exchangeRate: number;
  onWithdraw: (amount: number) => boolean;
  paymentConfig: PaymentMethodConfig[];
  onOpenProfile?: () => void;
  userData: UserData | null;
}

type Tab = 'CRYPTO' | 'FIAT';
type Step = 'FORM' | 'SECURITY' | 'SUCCESS';

const WithdrawOverlay: React.FC<Props> = ({ isOpen, onClose, realBalance, exchangeRate, paymentConfig, onOpenProfile, userData }) => {
  const [activeTab, setActiveTab] = useState<Tab>('FIAT');
  const [step, setStep] = useState<Step>('FORM');
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedFiatMethod, setSelectedFiatMethod] = useState<PaymentMethodConfig | null>(null);
  const [fiatNumber, setFiatNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isMethodDropdownOpen, setIsMethodDropdownOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fiatMethods = paymentConfig.filter(m => m.type === 'FIAT' && m.isActive && m.isOnWithdraw);
  const cryptoMethods = paymentConfig.filter(m => m.type === 'CRYPTO' && m.isActive && m.isOnWithdraw);

  useEffect(() => {
    if (isOpen && fiatMethods.length > 0 && !selectedFiatMethod) {
      setSelectedFiatMethod(fiatMethods[0]);
    }
  }, [isOpen, fiatMethods, selectedFiatMethod]);

  if (!isOpen) return null;

  if (!userData || userData.verificationStatus !== 'VERIFIED') {
    return (
      <div className="fixed inset-0 z-[500] bg-main flex flex-col animate-in zoom-in duration-300">
        <div className="px-5 py-4 border-b border-border flex justify-end">
          <button onClick={onClose}><X size={24} className="text-muted hover:text-white" /></button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto">
          <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mb-6 relative">
            <ShieldAlert size={48} className="text-red-500" />
            <div className="absolute -bottom-2 -right-2 bg-main p-1.5 rounded-full border border-border">
              <Lock size={16} className="text-muted" />
            </div>
          </div>
          <h2 className="text-2xl font-black text-white mb-3">Withdrawal Locked</h2>
          <p className="text-gray-400 text-sm leading-relaxed mb-8">Security Policy: Withdrawals are only available for verified accounts. Please verify your identity to unlock funds.</p>
          <button onClick={() => { onClose(); if (onOpenProfile) onOpenProfile(); }} className="w-full py-4 bg-[#315CFD] hover:bg-blue-600 text-white rounded-xl font-black text-sm uppercase tracking-widest shadow-lg flex items-center justify-center space-x-2 active:scale-95">
            <Fingerprint size={18} />
            <span>Verify Account</span>
          </button>
        </div>
      </div>
    );
  }

  const methodSymbol = activeTab === 'FIAT' ? '৳' : '$';

  const initiateWithdraw = () => {
    const inputVal = parseFloat(amount);
    if (isNaN(inputVal) || inputVal <= 0) { alert("Invalid amount."); return; }
    if (activeTab === 'FIAT' && inputVal < 1000) { alert("Minimum withdrawal ৳1000"); return; }
    if (activeTab === 'CRYPTO' && inputVal < 10) { alert("Minimum withdrawal $10"); return; }
    setStep('SECURITY');
  };

  const confirmWithdraw = async () => {
    if (!password || !auth.currentUser?.email) return;
    setIsSubmitting(true);
    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, password);
      await reauthenticateWithCredential(auth.currentUser, credential);
      
      const transactionId = `WTH_${Date.now()}`;
      await setDoc(doc(db, "transactions", transactionId), { 
        id: transactionId, 
        userId: auth.currentUser.uid, 
        type: 'WITHDRAWAL', 
        amount: parseFloat(amount), 
        status: 'PENDING', 
        method: activeTab === 'FIAT' ? selectedFiatMethod?.name : 'USDT', 
        accountNumber: activeTab === 'FIAT' ? fiatNumber : address, 
        timestamp: Date.now() 
      });
      
      await updateDoc(doc(db, "users", auth.currentUser.uid), { realBalance: increment(-(parseFloat(amount) / exchangeRate)) });
      setIsSubmitting(false); 
      setStep('SUCCESS');
    } catch (e) { 
      setIsSubmitting(false); 
      alert("Error: Withdrawal failed. Check password."); 
    }
  };

  return (
    <div className="fixed inset-0 z-[500] bg-main flex flex-col animate-in slide-in-from-right duration-300 text-txt font-sans">
      <div className="px-5 py-4 border-b border-border bg-card sticky top-0 flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-4">
          <button onClick={() => step === 'SECURITY' ? setStep('FORM') : onClose()} className="text-muted p-1">
            <ArrowLeft size={22} />
          </button>
          <h2 className="text-lg font-bold">{step === 'SECURITY' ? 'Security' : 'Withdrawal'}</h2>
        </div>
        <X size={22} className="text-muted cursor-pointer" onClick={onClose} />
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {step === 'FORM' ? (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-5">
              <p className="text-[10px] text-[#00C076] font-black uppercase">Withdrawable Amount</p>
              <h3 className="text-4xl font-black text-white tracking-tighter">{methodSymbol}{realBalance.toLocaleString()}</h3>
            </div>

            <div className="flex p-1 bg-card border border-border rounded-xl">
              <button onClick={() => setActiveTab('FIAT')} className={`flex-1 py-2 rounded-lg text-xs font-black uppercase ${activeTab === 'FIAT' ? 'bg-[#315CFD] text-white' : 'text-muted'}`}>P2P</button>
              <button onClick={() => setActiveTab('CRYPTO')} className={`flex-1 py-2 rounded-lg text-xs font-black uppercase ${activeTab === 'CRYPTO' ? 'bg-[#315CFD] text-white' : 'text-muted'}`}>Crypto</button>
            </div>

            {activeTab === 'FIAT' ? (
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Method</label>
                  <div className="bg-card border border-border p-4 rounded-xl flex justify-between items-center" onClick={() => setIsMethodDropdownOpen(!isMethodDropdownOpen)}>
                    <span className="font-bold text-sm">{selectedFiatMethod?.name || 'Select'}</span>
                    <ChevronDown size={18} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Number</label>
                  <input type="text" value={fiatNumber} onChange={e => setFiatNumber(e.target.value)} className="w-full bg-card border border-border p-4 rounded-xl text-sm" placeholder="017..." />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Wallet Address</label>
                  <input type="text" value={address} onChange={e => setAddress(e.target.value)} className="w-full bg-card border border-border p-4 rounded-xl text-sm" placeholder="Address..." />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-500 uppercase">Amount ({methodSymbol})</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-card border border-border p-4 rounded-xl text-lg font-black" placeholder="0" />
            </div>

            <button onClick={initiateWithdraw} className="w-full py-4 bg-[#FCD535] text-black rounded-xl font-black uppercase shadow-lg">Submit Request</button>
          </div>
        ) : step === 'SECURITY' ? (
          <div className="space-y-6">
            <div className="text-center py-4">
              <Shield size={48} className="text-[#FCD535] mx-auto mb-4" />
              <h3 className="text-xl font-bold">Authorize Transaction</h3>
              <p className="text-muted text-sm">Enter password to confirm.</p>
            </div>
            <div className="relative">
              <input type={showPassword ? "text" : "password"} className="w-full bg-card border border-border p-4 rounded-xl text-lg font-bold" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
              <button onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-4 text-muted">
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <button onClick={confirmWithdraw} disabled={isSubmitting} className="w-full py-4 bg-[#FCD535] text-black rounded-xl font-black uppercase">
              {isSubmitting ? 'Verifying...' : 'Verify & Send'}
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <CheckCircle2 size={64} className="text-[#00C076] mb-4" />
            <h3 className="text-2xl font-black uppercase">Successful</h3>
            <p className="text-muted mt-2">Request is being processed.</p>
            <button onClick={onClose} className="w-full mt-10 py-4 bg-card border border-border rounded-xl font-bold">Done</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WithdrawOverlay;
