
import React, { useState, useEffect, useMemo } from 'react';
import { X, Trophy, User, ChevronLeft, Edit2, Check, Loader2 } from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, query, orderBy, limit, updateDoc, doc, onSnapshot, getDocs } from 'firebase/firestore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  myProfit: number;
  myAvatar?: string | null;
  myName?: string;
  myCountry?: string; 
}

interface RankedUser {
  id: string;
  name: string;
  profit: number;
  country: string;
  isMe?: boolean;
  rank?: number;
}

// ভার্চুয়াল ইউজার তৈরির জন্য ডাটা
const VIRTUAL_NAMES = [
    'Alexander_FX', 'CryptoWhale', 'Elena_Pro', 'MarketMaster', 'BinaryKing', 
    'ProfitHunter', 'TradeWizard', 'BullRunner', 'SkyTrader', 'Alpha_Trade',
    'Visionary', 'Zenith_FX', 'Velocity', 'Quantum', 'NexusTrader',
    'Titan_Trade', 'ApexPredator', 'GlobalEdge', 'Insight_Pro', 'SwiftBinary'
];

const COUNTRIES = ['us', 'gb', 'bd', 'in', 'br', 'ru', 'jp', 'de', 'fr', 'ae', 'sa', 'my', 'id', 'vn', 'tr', 'ng', 'ca', 'au', 'es', 'it'];

const LeaderboardOverlay: React.FC<Props> = ({ isOpen, onClose, myProfit, myName, myCountry }) => {
  const [realUsers, setRealUsers] = useState<RankedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState(myName || 'Trader');
  
  useEffect(() => { setEditNameValue(myName || 'Trader'); }, [myName]);

  // রিয়েল ইউজার ডাটা ফেচ করা
  useEffect(() => {
    if (!isOpen) return;

    setIsLoading(true);
    const usersRef = collection(db, "users");
    const q = query(usersRef, orderBy("dailyProfit", "desc"), limit(20));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetched = snapshot.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
                id: docSnap.id,
                name: d.username || `ID-${docSnap.id.substring(0,6)}`,
                profit: d.dailyProfit || 0,
                country: d.country || 'un',
                isMe: docSnap.id === auth.currentUser?.uid
            };
        });
        setRealUsers(fetched);
        setIsLoading(false);
    }, (error) => {
        console.warn("Leaderboard sync error:", error);
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [isOpen]);

  // ভার্চুয়াল এবং রিয়েল ডাটা একসাথে মিশিয়ে র‍্যাঙ্কিং তৈরি করা
  const rankedList = useMemo(() => {
    // ১. ভার্চুয়াল ইউজার তৈরি করা
    const virtualList: RankedUser[] = VIRTUAL_NAMES.map((name, index) => {
        let profit = 0;
        if (index === 0) profit = 1500 + (Math.random() * 50);
        else {
            // Rank 1 to 20: 1500 down to 100
            const decay = Math.pow(0.86, index);
            profit = 1500 * decay + (Math.random() * 20);
        }

        return {
            id: `v-${index}`,
            name: name,
            profit: Math.floor(profit * 100) / 100,
            country: COUNTRIES[index % COUNTRIES.length],
            isMe: false
        };
    });

    // ২. রিয়েল ইউজারদের সাথে যোগ করা
    const combined = [...virtualList, ...realUsers.filter(ru => !ru.isMe)];
    
    // আমার নিজের ডাটা নিশ্চিত করা
    if (!combined.find(u => u.isMe)) {
        combined.push({
            id: auth.currentUser?.uid || 'me',
            name: myName || 'Trader',
            profit: myProfit,
            country: myCountry || 'bd',
            isMe: true
        });
    } else {
        const meIdx = combined.findIndex(u => u.isMe);
        if (meIdx !== -1) combined[meIdx].profit = myProfit;
    }

    // ৩. সর্টিং এবং টপ ২০ নির্বাচন
    return combined
        .sort((a, b) => b.profit - a.profit)
        .slice(0, 20)
        .map((user, idx) => ({ ...user, rank: idx + 1 }));

  }, [realUsers, myProfit, myName, myCountry]);

  const handleSaveName = async () => {
      if (!auth.currentUser || !editNameValue.trim()) return;
      try {
          await updateDoc(doc(db, "users", auth.currentUser.uid), { username: editNameValue.trim() });
          setIsEditingName(false);
      } catch (e) { console.error("Update failed"); }
  };

  if (!isOpen) return null;

  const myRank = rankedList.find(u => u.isMe)?.rank || '20+';

  return (
    <div className="fixed inset-0 z-[500] bg-[#02050A] flex flex-col animate-in slide-in-from-right duration-300 text-white font-sans">
      
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between bg-[#0B1222] border-b border-[#1C2433] shrink-0 sticky top-0 z-30 shadow-xl">
        <div className="flex items-center space-x-4">
            <button onClick={onClose} className="p-2 bg-[#161F32] hover:bg-[#1C2433] rounded-full transition-all active:scale-90 text-gray-400">
                <ChevronLeft size={24} />
            </button>
            <div>
                <h2 className="text-lg font-black text-white leading-tight uppercase tracking-tight">Leaderboard</h2>
                <p className="text-[10px] font-bold text-[#315CFD] uppercase tracking-widest">Global Top 20 Live</p>
            </div>
        </div>
        <button onClick={onClose} className="p-2 text-gray-500 hover:text-white transition-colors">
            <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar bg-[#02050A]">
        
        {/* My Current Rank Card */}
        <div className="p-5 bg-gradient-to-br from-[#161F32] to-[#0B1222] border-b border-[#1C2433] shadow-lg sticky top-0 z-20">
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    <div className="relative">
                        <div className="w-12 h-12 rounded-2xl bg-[#315CFD] flex items-center justify-center font-black text-xl shadow-lg shadow-blue-500/20">
                            {typeof myRank === 'number' && myRank <= 3 ? <Trophy size={24} className="text-white" /> : <User size={24} className="text-white" />}
                        </div>
                        <div className="absolute -top-2 -right-2 bg-[#00B589] text-[9px] font-black px-1.5 py-0.5 rounded-md border border-[#0B1222] shadow-sm">
                            #{myRank}
                        </div>
                    </div>
                    <div>
                        <div className="flex items-center space-x-2">
                            {isEditingName ? (
                                <div className="flex items-center bg-[#06090F] rounded-xl border border-[#315CFD] px-2 py-1">
                                    <input 
                                        type="text" 
                                        value={editNameValue} 
                                        onChange={e => setEditNameValue(e.target.value)} 
                                        className="bg-transparent text-white text-sm font-bold w-32 outline-none" 
                                        autoFocus 
                                    />
                                    <button onClick={handleSaveName} className="text-[#00B589] p-1 hover:scale-110 transition-transform"><Check size={16} /></button>
                                </div>
                            ) : (
                                <>
                                    <span className="text-base font-black text-white tracking-wide">{myName || 'Trader'}</span>
                                    <button onClick={() => setIsEditingName(true)} className="text-gray-500 hover:text-[#315CFD] transition-colors"><Edit2 size={12} /></button>
                                </>
                            )}
                        </div>
                        <div className="flex items-center space-x-2 mt-0.5">
                            <img src={`https://flagcdn.com/w40/${myCountry || 'bd'}.png`} className="w-4 h-3 rounded-sm object-cover" alt="flag" />
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Your Daily Profit</span>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <p className={`text-2xl font-black tracking-tighter ${myProfit >= 0 ? 'text-[#00B589]' : 'text-[#FF4B4B]'}`}>
                        ${myProfit.toLocaleString(undefined, {minimumFractionDigits: 2})}
                    </p>
                </div>
            </div>
        </div>

        {/* The List */}
        <div className="px-4 py-6 space-y-2 pb-24">
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 opacity-40">
                    <Loader2 className="animate-spin text-[#315CFD] mb-4" size={32} />
                    <span className="text-xs uppercase font-black tracking-[0.2em] text-[#315CFD]">Syncing Global Data...</span>
                </div>
            ) : (
                rankedList.map((user) => (
                    <div 
                        key={user.id} 
                        className={`group flex items-center justify-between py-4 px-5 rounded-2xl transition-all duration-300 border ${
                            user.isMe 
                            ? 'bg-[#315CFD]/10 border-[#315CFD] shadow-lg shadow-blue-500/5' 
                            : 'bg-[#0B1222] border-[#1C2433] hover:border-gray-700'
                        }`}
                    >
                        <div className="flex items-center space-x-4">
                            <div className="w-8 flex justify-center">
                                <span className={`text-sm font-black ${
                                    user.rank === 1 ? 'text-[#FCD535] text-lg' : 
                                    user.rank === 2 ? 'text-[#E0E0E0]' : 
                                    user.rank === 3 ? 'text-[#CD7F32]' : 
                                    'text-gray-600'
                                }`}>
                                    {user.rank}
                                </span>
                            </div>
                            
                            <div className="relative">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
                                    user.isMe ? 'bg-[#315CFD] border-white/20' : 'bg-[#161F32] border-white/5 group-hover:bg-[#1C2433]'
                                }`}>
                                    <User size={18} className={user.isMe ? 'text-white' : 'text-gray-500'} />
                                </div>
                                <img 
                                    src={`https://flagcdn.com/w20/${user.country}.png`} 
                                    className="absolute -bottom-1 -right-1 w-4 h-3 rounded-sm shadow-md border border-[#02050A]" 
                                    alt={user.country} 
                                />
                            </div>

                            <div className="flex flex-col">
                                <span className={`text-sm font-black tracking-tight ${user.isMe ? 'text-[#315CFD]' : 'text-gray-200'}`}>
                                    {user.name}
                                </span>
                                {user.isMe && <span className="text-[8px] font-black text-[#00B589] uppercase tracking-widest">You</span>}
                            </div>
                        </div>

                        <div className="text-right">
                            <span className={`text-base font-black font-mono tracking-tight ${user.profit >= 0 ? 'text-[#00B589]' : 'text-[#FF4B4B]'}`}>
                                ${user.profit.toLocaleString(undefined, {minimumFractionDigits: 2})}
                            </span>
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>

      {/* Info Bar */}
      <div className="p-4 bg-[#0B1222] border-t border-[#1C2433] text-center">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Top 20 Rankings refresh every 24 hours at 00:00 UTC</p>
      </div>
    </div>
  );
};

export default LeaderboardOverlay;
