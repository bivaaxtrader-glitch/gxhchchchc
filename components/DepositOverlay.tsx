
import React, { useState, useEffect, useRef } from 'react';
/* Added Wallet and Check to lucide-react imports */
import { X, ArrowLeft, ChevronRight, Copy, QrCode, ShieldCheck, CheckCircle2, AlertTriangle, Info, Image as ImageIcon, Loader2, Lock, ShieldAlert, Fingerprint, Scan, Ticket, Gift, Wallet, Check } from 'lucide-react';
import { PaymentMethodConfig, BonusCode } from '../types';
import { db, auth } from '../firebase';
import { doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';
import ExternalPaymentGateway from './ExternalPaymentGateway';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onDeposit: (amount: number) => void;
  paymentConfig: PaymentMethodConfig[];
  paymentInstructions?: { title: string; subtitle: string }; 
  onOpenProfile?: () => void;
}

type Tab = 'CRYPTO' | 'FIAT';
type View = 'LIST' | 'CRYPTO_DETAILS' | 'FIAT_AMOUNT' | 'GATEWAY';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("File processing failed"));
  });
};

const DepositOverlay: React.FC<Props> = ({ isOpen, onClose, onDeposit, paymentConfig, paymentInstructions, onOpenProfile }) => {
  const [activeTab, setActiveTab] = useState<Tab>('FIAT');
  const [view, setView] = useState<View>('LIST');
  const [fiatAmount, setFiatAmount] = useState('');
  const [cryptoAmount, setCryptoAmount] = useState('');
  const [selectedConfig, setSelectedConfig] = useState<PaymentMethodConfig | null>(null);
  const [currentAgentNumber, setCurrentAgentNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [promoCode, setPromoCode] = useState('');
  const [appliedBonusPercent, setAppliedBonusPercent] = useState<number>(0);
  const [turnoverMultiplier, setTurnoverMultiplier] = useState<number>(0); 
  const [promoMessage, setPromoMessage] = useState<{type: 'SUCCESS'|'ERROR', text: string} | null>(null);
  const [isCheckingPromo, setIsCheckingPromo] = useState(false);

  const [isContentLoading, setIsContentLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  
  const [proofImage, setProofImage] = useState<string | null>(null);
  const proofInputRef = useRef<HTMLInputElement>(null);

  const BDT_TO_USD_RATE = 120.5;

  useEffect(() => {
      if (selectedConfig && selectedConfig.numbers && selectedConfig.numbers.length > 0) {
          const numbers = selectedConfig.numbers;
          const randomIndex = Math.floor(Math.random() * numbers.length);
          setCurrentAgentNumber(numbers[randomIndex]);
      } 
      if (view === 'FIAT_AMOUNT' && selectedConfig) {
          setFiatAmount(selectedConfig.minDeposit.toString());
      }
  }, [selectedConfig, view]);

  if (!isOpen) return null;

  const handleBack = () => {
    if (view === 'LIST') onClose();
    else if (view === 'GATEWAY') setView('FIAT_AMOUNT');
    else setView('LIST');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyPromo = async () => {
      const code = promoCode.trim().toUpperCase();
      if (!code) return;
      setIsCheckingPromo(true);
      setPromoMessage(null);
      try {
          const docRef = doc(db, "bonus_codes", code);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
              const data = docSnap.data() as BonusCode;
              if (data.isActive) {
                  setAppliedBonusPercent(data.percent);
                  setTurnoverMultiplier(data.turnoverMultiplier);
                  setPromoMessage({ type: 'SUCCESS', text: `${data.percent}% Bonus Applied` });
              } else {
                  setPromoMessage({ type: 'ERROR', text: 'Expired Code' });
              }
          } else {
              setPromoMessage({ type: 'ERROR', text: 'Invalid Code' });
          }
      } catch (e) { setPromoMessage({ type: 'ERROR', text: 'Error Checking Code' }); }
      setIsCheckingPromo(false);
  };

  const handleFiatSubmit = async (transactionIdInput: string) => {
    if (!transactionIdInput || !auth.currentUser) return;
    try {
        let username = "Trader";
        const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
        if (userDoc.exists()) username = userDoc.data().username || "Trader";

        const dbTxId = `DEP_${Date.now()}`;
        const finalAmount = parseFloat(fiatAmount);
        const usdAmount = finalAmount / BDT_TO_USD_RATE;
        const bonusAmount = (finalAmount * appliedBonusPercent) / 100;
        const bonusUsd = bonusAmount / BDT_TO_USD_RATE;

        await setDoc(doc(db, "transactions", dbTxId), {
            id: dbTxId,
            userId: auth.currentUser.uid,
            username: username,
            type: 'DEPOSIT',
            amount: finalAmount,
            bonusAmount: bonusAmount,
            usdAmount: usdAmount,
            bonusUsd: bonusUsd,
            turnoverRequired: bonusAmount * turnoverMultiplier,
            currency: 'BDT', 
            status: 'PENDING',
            method: selectedConfig?.name || 'Unknown',
            accountNumber: currentAgentNumber || 'N/A', 
            transactionId: transactionIdInput, 
            promoCode: appliedBonusPercent > 0 ? promoCode : null,
            timestamp: Date.now()
        });
        onClose();
        alert(`Deposit submitted for Approval! Total Receive: $${(usdAmount + bonusUsd).toFixed(2)}`);
    } catch (e) { alert("Submission failed."); }
  };

  const handleCryptoSubmit = async () => {
      if (!auth.currentUser || !selectedConfig) return;
      setIsSubmitting(true);
      try {
          let username = "Trader";
          const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
          if (userDoc.exists()) username = userDoc.data().username || "Trader";

          const transactionId = `CRYP_${Date.now()}`;
          const finalAmount = cryptoAmount ? parseFloat(cryptoAmount) : selectedConfig.minDeposit;
          const bonusAmount = (finalAmount * appliedBonusPercent) / 100;

          await setDoc(doc(db, "transactions", transactionId), {
              id: transactionId,
              userId: auth.currentUser.uid,
              username: username,
              type: 'DEPOSIT',
              amount: finalAmount,
              bonusAmount: bonusAmount,
              usdAmount: finalAmount,
              bonusUsd: bonusAmount,
              turnoverRequired: bonusAmount * turnoverMultiplier,
              currency: 'USD',
              status: 'PENDING',
              method: selectedConfig.name,
              accountNumber: selectedConfig.walletAddress || 'N/A', 
              transactionId: trxId || 'PROOF_ATTACHED',
              screenshotUrl: proofImage || null, 
              promoCode: appliedBonusPercent > 0 ? promoCode : null,
              timestamp: Date.now()
          });
          setIsSubmitting(false);
          onClose();
          alert("Crypto deposit submitted for verification.");
      } catch(e) { setIsSubmitting(false); alert("Submission failed."); }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if(file) {
          try {
              const base64 = await fileToBase64(file);
              setProofImage(base64);
          } catch(err) { console.error("Upload error", err); }
      }
  };

  const renderHeader = (title: string) => (
    <div className="px-5 py-4 border-b border-border bg-card sticky top-0 z-10 shadow-sm flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <button onClick={handleBack} className="text-muted hover:text-txt transition-colors p-1 rounded-full"><ArrowLeft size={22} /></button>
        <h2 className="text-lg font-bold text-txt">{title}</h2>
      </div>
      <ShieldCheck size={20} className="text-[#FCD535]" />
    </div>
  );

  const fiatMethods = paymentConfig.filter(m => m.type === 'FIAT' && m.isActive && m.isOnDeposit);
  const cryptoMethods = paymentConfig.filter(m => m.type === 'CRYPTO' && m.isActive && m.isOnDeposit);

  const calcFiatAmount = parseFloat(fiatAmount || '0');
  const fiatBonus = (calcFiatAmount * appliedBonusPercent) / 100;
  const fiatReceiveUsd = (calcFiatAmount + fiatBonus) / BDT_TO_USD_RATE;

  if (view === 'GATEWAY' && selectedConfig) {
      return (
          <ExternalPaymentGateway 
            methodName={selectedConfig.name}
            agentNumber={currentAgentNumber}
            amount={calcFiatAmount}
            onSubmit={handleFiatSubmit}
            onCancel={() => setView('FIAT_AMOUNT')}
            instructions={paymentInstructions} 
          />
      );
  }

  return (
    <div className="fixed inset-0 z-[500] bg-main flex flex-col animate-in slide-in-from-right duration-300 text-txt font-sans">
      {view === 'LIST' && (
        <>
          {renderHeader('Deposit')}
          <div className="p-5">
            <div className="flex p-1 bg-card border border-border rounded-xl mb-6 shadow-inner">
              <button onClick={() => setActiveTab('FIAT')} className={`flex-1 py-2.5 rounded-lg text-sm font-black uppercase transition-all ${activeTab === 'FIAT' ? 'bg-[#315CFD] text-white shadow-lg' : 'text-muted hover:text-txt'}`}>Fiat (P2P)</button>
              <button onClick={() => setActiveTab('CRYPTO')} className={`flex-1 py-2.5 rounded-lg text-sm font-black uppercase transition-all ${activeTab === 'CRYPTO' ? 'bg-[#315CFD] text-white shadow-lg' : 'text-muted hover:text-txt'}`}>Crypto</button>
            </div>
            <div className="space-y-3">
              {activeTab === 'FIAT' ? (
                  fiatMethods.map(method => (
                      <div key={method.id} onClick={() => { setSelectedConfig(method); setView('FIAT_AMOUNT'); }} className="bg-card p-4 rounded-2xl flex justify-between items-center cursor-pointer hover:bg-hover border border-border transition-all">
                          <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center p-1 overflow-hidden border border-border">
                                  {method.iconUrl ? <img src={method.iconUrl} alt={method.name} className="w-full h-full object-contain" /> : <Wallet className="text-black" />}
                              </div>
                              <div><h4 className="font-bold text-txt">{method.name}</h4><p className="text-[10px] text-muted uppercase font-bold">{method.feePercent > 0 ? `${method.feePercent}% Fee` : 'No Fee'}</p></div>
                          </div>
                          <ChevronRight size={20} className="text-muted" />
                      </div>
                  ))
              ) : (
                  cryptoMethods.map(method => (
                      <div key={method.id} onClick={() => { setSelectedConfig(method); setProofImage(null); setView('CRYPTO_DETAILS'); }} className="bg-card p-4 rounded-2xl flex justify-between items-center cursor-pointer hover:bg-hover border border-border transition-all">
                          <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center p-1 overflow-hidden border border-border">
                                  {method.iconUrl ? <img src={method.iconUrl} alt={method.name} className="w-full h-full object-contain" /> : <Wallet className="text-black" />}
                              </div>
                              <div><h4 className="font-bold text-txt">{method.name}</h4><p className="text-[10px] text-muted uppercase font-bold">{method.network}</p></div>
                          </div>
                          <ChevronRight size={20} className="text-muted" />
                      </div>
                  ))
              )}
            </div>
          </div>
        </>
      )}

      {view === 'FIAT_AMOUNT' && selectedConfig && (
          <>
            {renderHeader(selectedConfig.name)}
            <div className="p-6 space-y-6 bg-main flex-1 animate-in slide-in-from-right duration-300">
                <div className="bg-card p-4 rounded-2xl border border-border flex justify-between items-center">
                    <span className="text-xs text-muted font-bold uppercase">Limits</span>
                    <span className="text-xs text-txt font-black">৳{selectedConfig.minDeposit.toLocaleString()} - ৳{selectedConfig.maxDeposit.toLocaleString()}</span>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] ml-1">Amount (BDT)</label>
                    <div className="relative"><span className="absolute left-4 top-4 text-txt font-black text-lg">৳</span><input type="number" value={fiatAmount} onChange={(e) => setFiatAmount(e.target.value)} className="w-full bg-card border border-border rounded-2xl py-4 pl-10 pr-4 text-2xl font-black text-white outline-none focus:ring-1 focus:ring-[#315CFD] shadow-inner" placeholder="0" /></div>
                </div>
                <div className="space-y-2 pt-4 border-t border-white/5">
                    <div className="flex items-center space-x-2 text-[#315CFD] mb-2"><Ticket size={14} /><span className="text-[10px] font-black uppercase">Promo Code</span></div>
                    <div className="flex gap-2"><input type="text" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} className="flex-1 bg-card border border-border rounded-xl px-4 py-3 text-sm font-bold uppercase outline-none" placeholder="Enter Code" disabled={appliedBonusPercent > 0}/><button onClick={handleApplyPromo} className="px-4 py-2 bg-hover rounded-xl font-bold text-xs uppercase transition-all">{appliedBonusPercent > 0 ? 'Applied' : 'Apply'}</button></div>
                </div>
                <div className="bg-[#11161D] p-5 rounded-2xl border border-border space-y-3">
                    <div className="flex justify-between items-center"><span className="text-[10px] text-gray-500 font-bold uppercase">Bonus Reward</span><span className="text-[10px] text-green-500 font-black">+{appliedBonusPercent}% (৳{fiatBonus.toFixed(0)})</span></div>
                    <div className="flex justify-between items-center pt-2 border-t border-white/5"><span className="text-xs text-gray-400 font-bold uppercase">Estimated Value</span><span className="text-xl font-black text-white">${fiatReceiveUsd.toFixed(2)} USD</span></div>
                </div>
                <button onClick={() => { if(calcFiatAmount < selectedConfig.minDeposit) return alert("Below minimum."); setView('GATEWAY'); }} className="w-full py-4 bg-[#315CFD] text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-blue-900/20 active:scale-95 transition-all mt-4">Continue to Pay</button>
            </div>
          </>
      )}

      {view === 'CRYPTO_DETAILS' && selectedConfig && (
          <>
            {renderHeader(selectedConfig.name)}
            <div className="p-6 space-y-6 flex-1 overflow-y-auto animate-in slide-in-from-right duration-300">
                <div className="flex flex-col items-center"><div className="bg-white p-4 rounded-2xl shadow-xl mb-4">{selectedConfig.qrCodeUrl ? <img src={selectedConfig.qrCodeUrl} className="w-40 h-40 object-contain" /> : <div className="w-40 h-40 bg-gray-200 flex items-center justify-center text-black font-black">ADDRESS QR</div>}</div><p className="text-[10px] font-bold text-muted uppercase text-center max-w-[200px]">Send only {selectedConfig.network} {selectedConfig.currency}</p></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Wallet Address</label><div className="bg-card border border-border p-4 rounded-xl flex justify-between items-center shadow-inner"><span className="text-xs font-mono font-bold text-txt truncate mr-2">{selectedConfig.walletAddress}</span><button onClick={() => copyToClipboard(selectedConfig.walletAddress || '')} className="p-2 bg-hover rounded-lg text-[#FCD535]">{copied ? <Check size={18} /> : <Copy size={18} />}</button></div></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Amount ($)</label><input type="number" value={cryptoAmount} onChange={(e) => setCryptoAmount(e.target.value)} placeholder={`Min ${selectedConfig.minDeposit}`} className="w-full bg-card border border-border rounded-xl px-4 py-3 text-lg font-black outline-none focus:border-[#FCD535] shadow-inner" /></div>
                <div className="space-y-4">
                    <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Payment Proof</label>
                    <div onClick={() => proofInputRef.current?.click()} className="border-2 border-dashed border-border rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer bg-card hover:border-[#FCD535] transition-colors min-h-[140px] relative overflow-hidden">
                        {proofImage ? <img src={proofImage} className="w-full h-full object-cover absolute inset-0" /> : <><ImageIcon size={24} className="text-muted mb-2"/><span className="text-xs text-muted font-bold">Tap to Upload Screenshot</span></>}
                        <input type="file" ref={proofInputRef} className="hidden" accept="image/*" onChange={handleProofUpload} />
                    </div>
                    <input type="text" placeholder="Transaction Hash / ID" value={trxId} onChange={(e) => setTrxId(e.target.value)} className="w-full bg-card border border-border rounded-xl px-4 py-3 text-xs font-mono outline-none shadow-inner" />
                </div>
                <button onClick={handleCryptoSubmit} disabled={isSubmitting} className="w-full py-4 bg-[#FCD535] text-black rounded-2xl font-black uppercase tracking-widest shadow-lg active:scale-95 flex items-center justify-center gap-2">{isSubmitting ? <Loader2 className="animate-spin" size={18} /> : 'Submit for Verification'}</button>
            </div>
          </>
      )}
    </div>
  );
};

export default DepositOverlay;
