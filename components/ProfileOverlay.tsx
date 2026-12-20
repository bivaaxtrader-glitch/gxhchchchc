
import React, { useState, useRef, useEffect } from 'react';
import { 
  X, User, ShieldCheck, Camera, CheckCircle2, 
  ChevronRight, CreditCard, HelpCircle, 
  Phone, Edit3, Wallet, ChevronLeft, Settings, LogOut, Loader2, AlertCircle, FileText, Smartphone, CameraIcon, Check
} from 'lucide-react';
import { db, auth } from '../firebase';
import { doc, setDoc, updateDoc, getDoc } from 'firebase/firestore';
import { UserData } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  demoBalance: number;
  realBalance: number;
  onOpenBilling: () => void;
  onOpenSettings: () => void;
  onOpenSupport: () => void;
  onLogout: () => void;
  userData: UserData | null;
}

type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
type ViewState = 'MAIN' | 'VERIFICATION';

const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1000; 
        const MAX_HEIGHT = 1000;
        let width = img.width;
        let height = img.height;
        if (width > height) { if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; } }
        else { if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; } }
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) { ctx.drawImage(img, 0, 0, width, height); resolve(canvas.toDataURL('image/jpeg', 0.6)); }
        else { reject(new Error("Canvas context failed")); }
      };
      img.onerror = () => reject(new Error("Failed to load image"));
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
  });
};

const ProfileOverlay: React.FC<Props> = ({ isOpen, onClose, demoBalance, realBalance, onOpenBilling, onOpenSettings, onOpenSupport, onLogout, userData }) => {
  const [view, setView] = useState<ViewState>('MAIN');
  const [kycStep, setKycStep] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // KYC Form States
  const [realName, setRealName] = useState(userData?.realName || '');
  const [dob, setDob] = useState(userData?.dob || '');
  const [nidNumber, setNidNumber] = useState(userData?.nidNumber || '');
  const [addressLine, setAddressLine] = useState(userData?.address || '');
  const [nidFront, setNidFront] = useState<string | null>(null);
  const [nidBack, setNidBack] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const nidFrontInputRef = useRef<HTMLInputElement>(null);
  const nidBackInputRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);
  
  const currentUid = auth.currentUser?.uid;

  useEffect(() => {
    if (view === 'VERIFICATION') {
        setKycStep(1);
        setErrorMsg(null);
    }
  }, [view]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && currentUid) { 
        setIsUploading(true);
        try { 
            const compressed = await compressImage(file); 
            await updateDoc(doc(db, "users", currentUid), { avatarUrl: compressed }); 
        } catch (e) { console.error("Upload error", e); } 
        setIsUploading(false);
    }
  };

  const validateStep = () => {
    if (kycStep === 1) {
        if (!realName || !dob || !nidNumber) {
            setErrorMsg("অনুগ্রহ করে সব তথ্য সঠিক ভাবে পূরণ করুন");
            return false;
        }
    } else if (kycStep === 2) {
        if (!nidFront || !nidBack) {
            setErrorMsg("এনআইডি কার্ডের উভয় পাশের ছবি অবশ্যই দিতে হবে");
            return false;
        }
    }
    setErrorMsg(null);
    return true;
  };

  const submitKYC = async () => {
    // Instant Rejection Logic: If documents are missing
    if (!nidFront || !nidBack || !selfie || !currentUid) {
        setErrorMsg("সব ডকুমেন্ট আপলোড করা বাধ্যতামূলক। ছবি ছাড়া ভেরিফিকেশন সম্ভব নয়।");
        return;
    }
    
    setIsUploading(true);
    setErrorMsg(null);
    
    try {
        // Auto-Verify Logic: Mark as 'VERIFIED' immediately upon submission
        const kycRef = doc(db, "kyc_requests", currentUid);
        await setDoc(kycRef, {
            id: currentUid,
            userId: currentUid,
            userName: userData?.username || 'Trader',
            email: auth.currentUser?.email || '',
            realName,
            dob,
            nidNumber,
            addressLine,
            nidFront,
            nidBack,
            selfie,
            status: 'VERIFIED', // Auto Verified
            submittedAt: Date.now(),
            autoVerified: true
        });

        const userRef = doc(db, "users", currentUid);
        await updateDoc(userRef, {
            verificationStatus: 'VERIFIED', // Account unlocked instantly
            realName,
            dob,
            address: addressLine,
            nidNumber
        });

        alert("অভিনন্দন! আপনার এনআইডি কার্ড সফলভাবে যাচাই করা হয়েছে। আপনার অ্যাকাউন্ট এখন সম্পূর্ণ ভেরিফাইড।");
        setView('MAIN');
        onClose(); // Close profile to refresh UI
    } catch (e: any) {
        console.error("KYC Submission Error:", e);
        setErrorMsg("জমা দিতে সমস্যা হয়েছে। ইন্টার চেক করে আবার চেষ্টা করুন।");
    } finally {
        setIsUploading(false);
    }
  };

  if (!isOpen) return null;

  const vStatus = (userData?.verificationStatus as VerificationStatus) || 'UNVERIFIED';

  return (
    <div className="fixed inset-0 z-[600] flex flex-col bg-[#06090F] animate-in fade-in duration-300 overflow-hidden" onClick={e => e.stopPropagation()}>
      
      {/* HEADER BAR */}
      <div className="px-5 py-4 flex justify-between items-center bg-[#0B1222] border-b border-white/5 shrink-0">
          <div className="flex items-center space-x-3">
              {view === 'VERIFICATION' && <button onClick={() => setView('MAIN')} className="text-gray-400 p-1"><ChevronLeft size={24}/></button>}
              <span className="font-black text-white uppercase tracking-tight">{view === 'VERIFICATION' ? 'Instant Verification' : 'Profile'}</span>
          </div>
          <button onClick={onClose} className="p-2 bg-[#161F32] hover:bg-[#1C2433] rounded-full text-gray-400 border border-white/5 transition-all active:scale-90">
              <X size={20} />
          </button>
      </div>

      {view === 'VERIFICATION' ? (
        <div className="flex-1 flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
           
           {/* Progress Stepper */}
           <div className="px-6 py-6 bg-[#0B1222] border-b border-white/5">
              <div className="flex items-center justify-between relative">
                  <div className="absolute top-1/2 left-0 w-full h-0.5 bg-[#161F32] -translate-y-1/2 z-0"></div>
                  <div className={`absolute top-1/2 left-0 h-0.5 bg-[#315CFD] -translate-y-1/2 z-0 transition-all duration-500`} style={{ width: `${((kycStep - 1) / 2) * 100}%` }}></div>
                  
                  {[1, 2, 3].map((step) => (
                      <div key={step} className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${kycStep >= step ? 'bg-[#315CFD] text-white shadow-[0_0_10px_rgba(49,92,253,0.5)]' : 'bg-[#161F32] text-gray-500'}`}>
                          {kycStep > step ? <Check size={16} strokeWidth={3} /> : step}
                      </div>
                  ))}
              </div>
              <div className="flex justify-between mt-3 px-1">
                  <span className={`text-[9px] font-black uppercase ${kycStep >= 1 ? 'text-[#315CFD]' : 'text-gray-600'}`}>Details</span>
                  <span className={`text-[9px] font-black uppercase ${kycStep >= 2 ? 'text-[#315CFD]' : 'text-gray-600'}`}>NID Photos</span>
                  <span className={`text-[9px] font-black uppercase ${kycStep >= 3 ? 'text-[#315CFD]' : 'text-gray-600'}`}>Finish</span>
              </div>
           </div>

           <div className="flex-1 overflow-y-auto no-scrollbar p-6">
               {errorMsg && (
                   <div className="mb-6 bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center space-x-3 text-red-500 animate-in shake">
                       <AlertCircle size={20} />
                       <span className="text-xs font-bold">{errorMsg}</span>
                   </div>
               )}

               {kycStep === 1 && (
                   <div className="space-y-4 animate-in fade-in duration-300">
                       <div className="bg-[#315CFD]/10 p-5 rounded-2xl border border-[#315CFD]/20 mb-6">
                           <h3 className="text-sm font-black text-[#315CFD] uppercase mb-2">Instant Account Approval</h3>
                           <p className="text-xs text-gray-400 leading-relaxed">এনআইডি কার্ড অনুযায়ী সঠিক তথ্য প্রদান করলে আপনার একাউন্ট **সাথে সাথে ভেরিফাই** হয়ে যাবে।</p>
                       </div>
                       <InputBox label="Full Name" value={realName} onChange={setRealName} placeholder="আপনার এনআইডি কার্ড অনুযায়ী নাম" />
                       <InputBox label="Date of Birth" value={dob} onChange={setDob} type="date" />
                       <InputBox label="NID Number" value={nidNumber} onChange={setNidNumber} placeholder="এনআইডি নম্বর লিখুন" />
                       <InputBox label="Full Address" value={addressLine} onChange={setAddressLine} placeholder="গ্রাম, থানা, জেলা" />
                   </div>
               )}

               {kycStep === 2 && (
                   <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="text-center mb-4">
                            <h3 className="text-base font-black text-white"> এনআইডি কার্ডের ছবি দিন</h3>
                            <p className="text-xs text-gray-500 mt-1">ভেরিফিকেশনের জন্য ছবি আবশ্যিক</p>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div onClick={() => nidFrontInputRef.current?.click()} className={`h-48 rounded-2xl border-2 border-dashed transition-all overflow-hidden flex flex-col items-center justify-center cursor-pointer ${nidFront ? 'border-[#00B589]' : 'border-[#1C2433] bg-[#0B1222] hover:border-[#315CFD]'}`}>
                                {nidFront ? <img src={nidFront} className="w-full h-full object-cover" /> : <><div className="p-4 bg-[#161F32] rounded-full text-[#315CFD] mb-3"><FileText size={28}/></div><span className="text-xs font-black text-gray-400 uppercase">Front Side</span></>}
                            </div>
                            <div onClick={() => nidBackInputRef.current?.click()} className={`h-48 rounded-2xl border-2 border-dashed transition-all overflow-hidden flex flex-col items-center justify-center cursor-pointer ${nidBack ? 'border-[#00B589]' : 'border-[#1C2433] bg-[#0B1222] hover:border-[#315CFD]'}`}>
                                {nidBack ? <img src={nidBack} className="w-full h-full object-cover" /> : <><div className="p-4 bg-[#161F32] rounded-full text-[#315CFD] mb-3"><FileText size={28}/></div><span className="text-xs font-black text-gray-400 uppercase">Back Side</span></>}
                            </div>
                        </div>
                        <input type="file" ref={nidFrontInputRef} hidden accept="image/*" onChange={e => { const f = e.target.files?.[0]; if(f) compressImage(f).then(setNidFront); }} />
                        <input type="file" ref={nidBackInputRef} hidden accept="image/*" onChange={e => { const f = e.target.files?.[0]; if(f) compressImage(f).then(setNidBack); }} />
                   </div>
               )}

               {kycStep === 3 && (
                   <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="text-center">
                            <h3 className="text-base font-black text-white">সেলফি ভেরিফিকেশন</h3>
                            <p className="text-xs text-gray-500 mt-1">এনআইডি কার্ড হাতে নিয়ে একটি সেলফি তুলুন</p>
                        </div>

                        <div onClick={() => selfieInputRef.current?.click()} className={`max-w-xs mx-auto aspect-square rounded-[3rem] border-4 border-dashed transition-all overflow-hidden flex flex-col items-center justify-center cursor-pointer ${selfie ? 'border-[#00B589]' : 'border-[#1C2433] bg-[#0B1222] hover:border-[#315CFD]'}`}>
                            {selfie ? <img src={selfie} className="w-full h-full object-cover" /> : <><CameraIcon size={48} className="text-gray-600 mb-4"/><span className="text-xs font-black text-gray-500 uppercase">Take Selfie</span></>}
                        </div>
                        <input type="file" ref={selfieInputRef} hidden accept="image/*" capture="user" onChange={e => { const f = e.target.files?.[0]; if(f) compressImage(f).then(setSelfie); }} />
                        
                        <div className="bg-[#00B589]/10 p-4 rounded-xl border border-[#00B589]/20 flex items-start space-x-3">
                            <CheckCircle2 className="text-[#00B589] shrink-0" size={20} />
                            <p className="text-[10px] text-gray-300 leading-relaxed font-bold">সাবমিট বাটনে ক্লিক করার সাথে সাথে আপনার একাউন্ট ভেরিফাই হয়ে যাবে এবং উইথড্র অপশন আনলক হবে।</p>
                        </div>
                   </div>
               )}
           </div>

           <div className="p-6 bg-[#0B1222] border-t border-white/5">
                <button 
                    disabled={isUploading}
                    onClick={() => { 
                        if (isUploading) return;
                        if (kycStep < 3) {
                            if (validateStep()) setKycStep(kycStep + 1);
                        } else {
                            submitKYC();
                        }
                    }}
                    className="w-full py-4 bg-[#315CFD] hover:bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-500/20 active:scale-95 flex items-center justify-center space-x-2"
                >
                    {isUploading ? <><Loader2 className="animate-spin" size={20} /><span>Verifying Account...</span></> : <span>{kycStep === 3 ? 'Verify Me Now' : 'Continue'}</span>}
                </button>
                {kycStep > 1 && !isUploading && (
                    <button onClick={() => setKycStep(kycStep - 1)} className="w-full mt-3 py-3 text-gray-500 font-bold text-xs uppercase tracking-widest">Back</button>
                )}
           </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar pb-10">
          
          {/* PROFILE SECTION */}
          <div className="flex flex-col items-center mt-8 px-6">
              <div className="relative mb-6">
                  <div className="w-28 h-28 rounded-[2.5rem] border-2 border-[#315CFD] p-1 shadow-[0_0_20px_rgba(49,92,253,0.3)] relative overflow-hidden bg-[#0B1222]">
                      <div className="w-full h-full rounded-[2.2rem] overflow-hidden flex items-center justify-center bg-[#161F32] relative group">
                          {userData?.avatarUrl ? (
                            <img src={userData.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                          ) : (
                            <User size={48} className="text-gray-700" />
                          )}
                          <button onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Camera size={20} className="text-white" />
                          </button>
                      </div>
                  </div>
                  
                  <div className={`absolute -bottom-1 -right-1 p-2 rounded-xl border-4 border-[#06090F] shadow-lg ${vStatus === 'VERIFIED' ? 'bg-[#00B589]' : vStatus === 'PENDING' ? 'bg-orange-500' : 'bg-gray-600'}`}>
                      <ShieldCheck size={14} className="text-white" strokeWidth={3} />
                  </div>
                  
                  <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleAvatarChange} />
              </div>

              <h1 className="text-2xl font-black text-white tracking-tight mb-1">{userData?.username || 'Trader'}</h1>
              <p className="text-xs text-gray-500 font-medium mb-6 font-mono opacity-60">{auth.currentUser?.email}</p>

              {/* Verified Status Pill */}
              <button 
                disabled={vStatus === 'VERIFIED'}
                onClick={() => setView('VERIFICATION')}
                className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl border mb-10 transition-all active:scale-95 ${
                    vStatus === 'VERIFIED' 
                    ? 'bg-[#00B589]/10 border-[#00B589]/30 text-[#00B589]' 
                    : 'bg-red-500/10 border-red-500/30 text-red-500 hover:bg-red-500/20'
                }`}
              >
                  {vStatus === 'VERIFIED' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  <span className="text-[11px] font-black uppercase tracking-widest">
                    {vStatus === 'VERIFIED' ? 'Verified Account' : 'Verify Identity Now'}
                  </span>
              </button>
          </div>

          <div className="h-px bg-white/5 w-full mb-8"></div>

          {/* MENU SECTIONS */}
          <div className="px-6 space-y-4 mb-8">
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-2">Finances</h3>
              <div onClick={onOpenBilling} className="bg-[#11161D] rounded-3xl p-6 border border-white/5 flex items-center justify-between cursor-pointer hover:bg-[#161F32] transition-all group">
                  <div className="flex items-center space-x-5">
                      <div className="w-14 h-14 bg-[#315CFD]/10 rounded-2xl flex items-center justify-center text-[#315CFD] shadow-inner border border-[#315CFD]/20 transition-transform group-hover:scale-105">
                          <Wallet size={28} />
                      </div>
                      <div>
                          <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Live Balance</p>
                          <p className="text-2xl font-black text-white tracking-tighter">৳{realBalance.toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
                      </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </div>
          </div>

          <div className="px-6 mb-10">
              <div className="bg-[#11161D] rounded-3xl border border-white/5 overflow-hidden shadow-xl">
                  <MenuRow icon={<Smartphone size={20}/>} label="App Settings" onClick={onOpenSettings} />
                  <MenuRow icon={<ShieldCheck size={20}/>} label="Instant Security" onClick={() => setView('VERIFICATION')} badge={vStatus === 'UNVERIFIED' ? 'Secure' : null} />
                  <MenuRow icon={<HelpCircle size={20}/>} label="Help & Support" onClick={onOpenSupport} />
              </div>
          </div>

          {/* SIGN OUT BUTTON */}
          <div className="px-6 mt-4">
              <button 
                onClick={() => { if(confirm("Confirm Logout?")) { onLogout(); onClose(); }}}
                className="w-full py-4 bg-red-500/10 hover:bg-red-500 border-2 border-red-500/20 text-red-500 hover:text-white rounded-full flex items-center justify-center space-x-3 font-black text-xs uppercase tracking-[0.2em] active:scale-95 transition-all group"
              >
                  <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                  <span>Logout</span>
              </button>
          </div>

        </div>
      )}
    </div>
  );
};

const MenuRow = ({ icon, label, onClick, badge }: any) => (
    <button onClick={onClick} className="w-full flex items-center justify-between p-5 hover:bg-white/5 border-b border-white/5 last:border-0 group transition-all text-left">
        <div className="flex items-center space-x-4">
            <div className="text-gray-500 group-hover:text-[#315CFD] transition-colors">{icon}</div>
            <span className="text-sm font-bold text-gray-200 group-hover:text-white transition-colors">{label}</span>
        </div>
        <div className="flex items-center space-x-2">
            {badge && <span className="text-[9px] font-black uppercase bg-[#315CFD]/20 text-[#315CFD] px-2 py-0.5 rounded-lg">{badge}</span>}
            <ChevronRight size={18} className="text-gray-700 group-hover:text-white group-hover:translate-x-1 transition-all" />
        </div>
    </button>
);

const InputBox = ({ label, value, onChange, placeholder, type = "text" }: any) => (
    <div className="space-y-2">
        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{label}</label>
        <div className="bg-[#0B1222] border border-[#1C2433] rounded-2xl px-4 py-4 focus-within:border-[#315CFD] transition-all">
            <input 
                type={type} 
                value={value} 
                onChange={e => onChange(e.target.value)} 
                placeholder={placeholder} 
                className="bg-transparent text-white font-bold w-full outline-none placeholder-gray-700 text-sm" 
            />
        </div>
    </div>
);

export default ProfileOverlay;
