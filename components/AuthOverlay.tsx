
import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, User, Loader2, AlertCircle, Globe, ChevronDown, Check, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc, query, collection, where, getDocs, getDoc, updateDoc } from 'firebase/firestore';

interface Props {
  onAuthenticated: (user: any) => void;
  onBack: () => void;
}

const COUNTRIES = [
    { code: 'bd', name: 'Bangladesh', flag: '🇧🇩' },
    { code: 'in', name: 'India', flag: '🇮🇳' },
    { code: 'pk', name: 'Pakistan', flag: '🇵🇰' },
    { code: 'us', name: 'United States', flag: '🇺🇸' },
    { code: 'gb', name: 'United Kingdom', flag: '🇬🇧' },
    { code: 'my', name: 'Malaysia', flag: '🇲🇾' },
    { code: 'ae', name: 'United Arab Emirates', flag: '🇦🇪' },
    { code: 'sa', name: 'Saudi Arabia', flag: '🇸🇦' },
    { code: 'vn', name: 'Vietnam', flag: '🇻🇳' },
    { code: 'ph', name: 'Philippines', flag: '🇵🇭' }
];

const AuthOverlay: React.FC<Props> = ({ onAuthenticated, onBack }) => {
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER' | 'RESET'>('LOGIN');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const getUserIp = async () => {
    try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip;
    } catch (e) {
        return 'unknown';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.toLowerCase().trim();
    const userIp = await getUserIp();

    if (authMode === 'RESET') {
        if (!email) { setError("Enter your registered email."); return; }
        setLoading(true);
        try { 
            await sendPasswordResetEmail(auth, cleanEmail); 
            alert("Password reset link sent to your email!"); 
            setAuthMode('LOGIN');
        } catch (err: any) { setError("Failed to send reset link."); }
        finally { setLoading(false); }
        return;
    }

    if (!email || !password || (authMode === 'REGISTER' && !username)) {
        setError("Please fill in all fields.");
        return;
    }
    
    setLoading(true);

    try {
      if (authMode === 'LOGIN') {
        const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const userRef = doc(db, "users", userCredential.user.uid);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
            const data = userDoc.data();
            if (data.isBlocked) {
                await auth.signOut();
                throw new Error("Account suspended for security reasons.");
            }
            await updateDoc(userRef, { 
                lastIp: userIp, 
                lastLogin: Date.now(),
                deviceInfo: navigator.userAgent
            });
            onAuthenticated({ ...userCredential.user, ...data });
        } else {
            onAuthenticated(userCredential.user);
        }
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        const user = userCredential.user;
        await updateProfile(user, { displayName: username });
        const accId = Math.floor(10000000 + Math.random() * 90000000).toString();
        
        const newUserObj = {
            uid: user.uid,
            email: cleanEmail,
            username: username,
            role: 'USER',
            realBalance: 0,
            demoBalance: 10000,
            lockedBonus: 0,
            totalTraded: 0,
            totalDeposited: 0,
            totalWithdrawn: 0,
            affiliateBalance: 0,
            createdAt: Date.now(),
            accountId: accId,
            country: selectedCountry.code,
            isBlocked: false,
            verificationStatus: 'UNVERIFIED',
            hasSeenOnboarding: false,
            registrationIp: userIp,
            lastIp: userIp,
            deviceInfo: navigator.userAgent,
            dailyProfit: 0
        };

        await setDoc(doc(db, "users", user.uid), newUserObj);
        onAuthenticated(user);
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[800] bg-[#02050A] flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
        <button onClick={onBack} className="absolute top-6 left-6 p-2 rounded-full bg-[#161F32] border border-[#252E3E] text-gray-400 hover:text-white transition-colors z-20"><ArrowLeft size={24} /></button>
        <div className="w-full max-w-md relative z-10">
            <div className="text-center mb-8">
                <div className="w-20 h-20 bg-gradient-to-br from-[#161F32] to-[#0B1222] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl border border-[#252E3E] overflow-hidden"><img src="https://i.imghippo.com/files/mA4251YjM.jpg" alt="Logo" className="w-full h-full object-cover" /></div>
                <h1 className="text-3xl font-black text-white mb-2 uppercase tracking-tight">{authMode}</h1>
                <p className="text-gray-400 text-sm font-medium">{authMode === 'LOGIN' ? 'Access your master terminal' : 'Create your global account'}</p>
            </div>

            {error && <div className="mb-6 bg-red-500/10 border border-red-500/20 p-4 rounded-2xl text-red-500 flex items-start space-x-2 animate-in shake"><AlertCircle size={20} className="shrink-0" /><p className="text-xs font-bold">{error}</p></div>}

            <form onSubmit={handleSubmit} className="space-y-4">
                {authMode === 'REGISTER' && (
                    <>
                        <div className="bg-[#0B1222] border border-[#252E3E] rounded-2xl px-4 py-4 flex items-center focus-within:border-[#315CFD] transition-all group">
                            <User size={20} className="text-gray-500 mr-3 group-focus-within:text-[#315CFD]" />
                            <input type="text" placeholder="Username" className="bg-transparent text-white font-bold w-full outline-none placeholder-gray-600" value={username} onChange={e => setUsername(e.target.value)} />
                        </div>
                        <div className="relative">
                            <div onClick={() => setIsCountryOpen(!isCountryOpen)} className="bg-[#0B1222] border border-[#252E3E] rounded-2xl px-4 py-4 flex items-center justify-between cursor-pointer hover:border-[#315CFD] transition-all"><div className="flex items-center"><Globe size={20} className="text-gray-500 mr-3" /><span className="text-white font-bold text-sm">{selectedCountry.flag} {selectedCountry.name}</span></div><ChevronDown size={18} className={`text-gray-500 transition-transform ${isCountryOpen ? 'rotate-180' : ''}`} /></div>
                            {isCountryOpen && (<div className="absolute z-50 w-full mt-2 bg-[#161F32] border border-[#252E3E] rounded-2xl overflow-hidden shadow-2xl max-h-60 overflow-y-auto no-scrollbar">{COUNTRIES.map(c => (<div key={c.code} onClick={() => { setSelectedCountry(c); setIsCountryOpen(false); }} className="p-4 hover:bg-[#315CFD] hover:text-white cursor-pointer transition-colors flex items-center justify-between"><span className="font-bold text-sm">{c.flag} {c.name}</span>{selectedCountry.code === c.code && <Check size={16} />}</div>))}</div>)}
                        </div>
                    </>
                )}

                <div className="bg-[#0B1222] border border-[#252E3E] rounded-2xl px-4 py-4 flex items-center focus-within:border-[#315CFD] transition-all group">
                    <Mail size={20} className="text-gray-500 mr-3 group-focus-within:text-[#315CFD]" />
                    <input type="email" placeholder="Email Address" className="bg-transparent text-white font-bold w-full outline-none placeholder-gray-600" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                
                {authMode !== 'RESET' && (
                    <div className="bg-[#0B1222] border border-[#252E3E] rounded-2xl px-4 py-4 flex items-center focus-within:border-[#315CFD] transition-all group relative">
                        <Lock size={20} className="text-gray-500 mr-3 group-focus-within:text-[#315CFD]" />
                        <input type={showPassword ? "text" : "password"} placeholder="Password" className="bg-transparent text-white font-bold w-full outline-none placeholder-gray-600" value={password} onChange={e => setPassword(e.target.value)} />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 text-gray-500 hover:text-[#315CFD] transition-colors p-1">{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}</button>
                    </div>
                )}

                <button type="submit" disabled={loading} className="w-full py-4 bg-[#315CFD] hover:bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2">{loading ? <Loader2 className="animate-spin" size={20} /> : <span>{authMode === 'LOGIN' ? 'Sign In' : authMode === 'REGISTER' ? 'Join Platform' : 'Send Link'}</span>}</button>
            </form>

            <div className="mt-8 text-center">
                <p className="text-gray-500 text-sm font-medium">{authMode === 'LOGIN' ? "Don't have an account?" : "Already have an account?"} <button onClick={() => setAuthMode(authMode === 'LOGIN' ? 'REGISTER' : 'LOGIN')} className="text-[#315CFD] font-bold ml-2 hover:underline">{authMode === 'LOGIN' ? 'Sign Up' : 'Log In'}</button></p>
            </div>
        </div>
    </div>
  );
};
export default AuthOverlay;
