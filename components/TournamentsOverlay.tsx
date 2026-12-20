
import React, { useState, useEffect } from 'react';
import { X, Trophy, Users, Clock, ChevronRight, ArrowLeft, BrainCircuit, Sparkles, Zap, Crown, Medal, Calendar, CheckCircle2, Wallet, AlertCircle, History, Loader2, Wifi } from 'lucide-react';
import { Tournament } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onJoin: (tournament: Tournament) => void;
  realBalance: number;
}

const generateTournaments = (): Tournament[] => {
    const now = new Date();
    const currentTime = now.getTime();

    // 1. Daily Sprint Cup: Runs daily, ends at Midnight (23:59:59) today
    const dailyEnd = new Date(now);
    dailyEnd.setHours(23, 59, 59, 999);
    const dailyEndTime = dailyEnd.getTime();
    const dailyStartTime = dailyEndTime - (24 * 60 * 60 * 1000); // Started 24h ago

    // 2. Weekly VIP Legends: Ends next Sunday at Midnight
    const weeklyEnd = new Date(now);
    const dayOfWeek = weeklyEnd.getDay(); // 0 (Sun) to 6 (Sat)
    const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek; // If today is Sun, end today, else next Sun
    weeklyEnd.setDate(weeklyEnd.getDate() + daysUntilSunday);
    weeklyEnd.setHours(23, 59, 59, 999);
    const weeklyEndTime = weeklyEnd.getTime();
    const weeklyStartTime = weeklyEndTime - (7 * 24 * 60 * 60 * 1000);

    // 3. Monthly Masters: Ends on the last day of the current month
    const monthlyEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    monthlyEnd.setHours(23, 59, 59, 999);
    const monthlyEndTime = monthlyEnd.getTime();
    const monthlyStartTime = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    // Dynamic Participant Count based on time of day to look real
    const timeFactor = now.getHours() * 15; 

    return [
        { 
            id: 'daily_sprint', 
            name: 'Daily Sprint Cup', 
            prizePool: 50000, 
            entryFee: 100, 
            status: 'LIVE', 
            participants: 450 + timeFactor, 
            startingBalance: 5000, 
            startTime: dailyStartTime, 
            endTime: dailyEndTime,  
            image: 'https://images.unsplash.com/photo-1551818255-e6e10975bc17?auto=format&fit=crop&q=80&w=600' 
        },
        { 
            id: 'weekly_vip', 
            name: 'Weekly VIP Legends', 
            prizePool: 500000, 
            entryFee: 500, 
            status: 'LIVE', 
            participants: 1240 + (now.getDay() * 50), 
            startingBalance: 10000, 
            startTime: weeklyStartTime, 
            endTime: weeklyEndTime, 
            image: 'https://images.unsplash.com/photo-1605792657660-596af9009e82?q=80&w=2002&auto=format&fit=crop' 
        },
        { 
            id: 'monthly_master', 
            name: 'Monthly Masters', 
            prizePool: 2500000, 
            entryFee: 2000, 
            status: 'LIVE', 
            participants: 3890 + (now.getDate() * 20), 
            startingBalance: 20000, 
            startTime: monthlyStartTime, 
            endTime: monthlyEndTime, 
            image: 'https://images.unsplash.com/photo-1518544801976-3e159e50e5bb?auto=format&fit=crop&q=80&w=600' 
        },
        {
            id: 'past_1',
            name: 'Morning Scalp',
            prizePool: 20000,
            entryFee: 50,
            status: 'FINISHED',
            participants: 200,
            startingBalance: 1000,
            startTime: dailyStartTime - (12 * 60 * 60 * 1000), // Yesterday
            endTime: dailyStartTime,
            image: 'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?q=80&w=600&auto=format&fit=crop'
        }
    ];
};

const TournamentsOverlay: React.FC<Props> = ({ isOpen, onClose, onJoin, realBalance }) => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'history'>('all');
  const [isJoining, setIsJoining] = useState(false);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);
  const [balanceShake, setBalanceShake] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
        setIsLoading(true);
        // Simulate Network Delay based on "Internet Speed" (Randomized)
        const delay = Math.floor(Math.random() * 800) + 500; 
        
        const timer = setTimeout(() => {
            setTournaments(generateTournaments());
            setIsLoading(false);
        }, delay);
        return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
      const interval = setInterval(() => setCurrentTime(Date.now()), 1000);
      return () => clearInterval(interval);
  }, []);

  const handleJoinAction = () => {
    if (!selectedTournament) return;

    if (realBalance < selectedTournament.entryFee) {
        setBalanceShake(true);
        setTimeout(() => setBalanceShake(false), 500);
        return; 
    }

    setIsJoining(true);
    setTimeout(() => {
      setIsJoining(false);
      setJoinedIds(prev => [...prev, selectedTournament.id]);
      onJoin(selectedTournament);
    }, 1500);
  };

  const formatDuration = (ms: number) => {
      if (ms < 0) return "Ending...";
      const seconds = Math.floor((ms / 1000) % 60);
      const minutes = Math.floor((ms / (1000 * 60)) % 60);
      const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
      const days = Math.floor(ms / (1000 * 60 * 60 * 24));

      if (days > 0) return `${days}d ${hours}h left`;
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-main flex flex-col animate-in slide-in-from-right duration-300 text-txt">
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-border bg-card sticky top-0 z-10 shadow-lg">
        <div className="flex items-center space-x-3">
          {selectedTournament ? (
            <button onClick={() => setSelectedTournament(null)} className="p-2 hover:bg-hover rounded-full transition-colors">
              <ArrowLeft size={22} className="text-muted hover:text-txt" />
            </button>
          ) : (
            <div className="p-2 bg-yellow-500/10 rounded-xl">
               <Trophy size={22} className="text-yellow-500" />
            </div>
          )}
          <div>
            <h2 className="text-xl font-black text-txt tracking-tight uppercase">
                {selectedTournament ? 'Tournament Details' : 'Tournaments'}
            </h2>
            {!selectedTournament && (
                <p className="text-[10px] font-bold text-muted uppercase tracking-widest">AI Managed • Global Arena</p>
            )}
          </div>
        </div>
        <button onClick={onClose} className="p-2 text-muted hover:text-txt hover:bg-hover rounded-full transition-colors">
            <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-main pb-10 no-scrollbar relative">
        {isLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-main z-20">
                <div className="w-16 h-16 border-4 border-[#315CFD]/30 border-t-[#315CFD] rounded-full animate-spin mb-4"></div>
                <div className="flex items-center space-x-2 text-[10px] font-black text-muted uppercase tracking-widest bg-card px-4 py-2 rounded-full border border-border animate-pulse">
                    <Wifi size={12} />
                    <span>Fetching Data...</span>
                </div>
            </div>
        ) : selectedTournament ? (
          // --- DETAILED VIEW ---
          <div className="animate-in fade-in slide-in-from-right-8 duration-300">
            <div className="relative h-64 w-full">
               <div className="absolute inset-0 bg-gradient-to-t from-main via-main/60 to-transparent z-10" />
               <img src={selectedTournament.image} className="w-full h-full object-cover" alt="cover" />
               
               <div className="absolute bottom-0 left-0 w-full p-6 z-20">
                  <div className="flex items-center space-x-2 mb-2">
                     <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                         selectedTournament.status === 'LIVE' ? 'bg-red-500/20 text-red-500 border-red-500/30 animate-pulse' : 
                         selectedTournament.status === 'FINISHED' ? 'bg-gray-500/20 text-gray-400 border-gray-500/30' :
                         'bg-blue-500/20 text-blue-500 border-blue-500/30'
                     }`}>
                        {selectedTournament.status}
                     </span>
                     <span className="px-3 py-1 rounded-full bg-black/40 text-gray-300 border border-white/10 text-[10px] font-bold uppercase backdrop-blur-md flex items-center">
                        <Clock size={10} className="mr-1.5" />
                        {selectedTournament.status === 'LIVE' ? `${formatDuration(selectedTournament.endTime - currentTime)}` : 
                         selectedTournament.status === 'UPCOMING' ? `Starts in ${formatDuration(selectedTournament.startTime - currentTime)}` : 
                         'Ended'}
                     </span>
                  </div>
                  <h1 className="text-3xl font-black text-txt mb-1 shadow-sm">{selectedTournament.name}</h1>
               </div>
            </div>

            <div className="px-5 -mt-4 relative z-30">
               {/* Stats Grid */}
               <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-card p-4 rounded-2xl border border-border">
                     <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-1">Prize Pool</p>
                     <p className="text-2xl font-black text-yellow-500">৳{selectedTournament.prizePool.toLocaleString()}</p>
                  </div>
                  <div className="bg-card p-4 rounded-2xl border border-border">
                     <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-1">Entry Fee</p>
                     <p className="text-2xl font-black text-txt">৳{selectedTournament.entryFee}</p>
                  </div>
                  <div className="bg-card p-4 rounded-2xl border border-border">
                     <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-1">Starting Balance</p>
                     <p className="text-lg font-bold text-blue-400">৳{selectedTournament.startingBalance.toLocaleString()}</p>
                  </div>
                  <div className="bg-card p-4 rounded-2xl border border-border">
                     <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-1">Participants</p>
                     <div className="flex items-center space-x-2">
                        <Users size={16} className="text-muted" />
                        <p className="text-lg font-bold text-txt">{selectedTournament.participants}</p>
                     </div>
                  </div>
               </div>

               {/* Balance Check for Fee */}
               {(!joinedIds.includes(selectedTournament.id) && selectedTournament.status !== 'FINISHED') && (
                   <div className={`mb-6 bg-main p-4 rounded-2xl border ${realBalance < selectedTournament.entryFee ? 'border-red-500/30 bg-red-500/5' : 'border-border'} flex items-center justify-between transition-all ${balanceShake ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}>
                       <div className="flex items-center space-x-3">
                           <div className={`p-2 rounded-xl ${realBalance < selectedTournament.entryFee ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}>
                               <Wallet size={20} />
                           </div>
                           <div>
                               <p className="text-[10px] font-bold text-muted uppercase">Your Real Balance</p>
                               <p className={`text-sm font-black ${realBalance < selectedTournament.entryFee ? 'text-red-500' : 'text-txt'}`}>৳{realBalance.toLocaleString()}</p>
                           </div>
                       </div>
                       {realBalance < selectedTournament.entryFee && (
                           <div className="flex items-center space-x-1 text-red-500">
                               <AlertCircle size={14} />
                               <span className="text-[10px] font-black uppercase">Low Funds</span>
                           </div>
                       )}
                   </div>
               )}

               {/* Prize Distribution */}
               <div className="mb-8">
                  <h3 className="text-sm font-black text-muted uppercase tracking-widest mb-4 flex items-center">
                     <Crown size={16} className="mr-2 text-yellow-500" />
                     Prize Distribution
                  </h3>
                  <div className="bg-card rounded-3xl border border-border overflow-hidden">
                     <div className="p-4 flex items-center justify-between border-b border-border">
                        <div className="flex items-center space-x-3">
                           <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-500 font-black text-xs border border-yellow-500/30">1st</div>
                           <span className="font-bold text-txt">Champion</span>
                        </div>
                        <span className="font-black text-yellow-500">৳{(selectedTournament.prizePool * 0.5).toLocaleString()}</span>
                     </div>
                     <div className="p-4 flex items-center justify-between border-b border-border">
                        <div className="flex items-center space-x-3">
                           <div className="w-8 h-8 rounded-full bg-gray-400/20 flex items-center justify-center text-gray-400 font-black text-xs border border-gray-400/30">2nd</div>
                           <span className="font-bold text-txt">Runner Up</span>
                        </div>
                        <span className="font-black text-txt">৳{(selectedTournament.prizePool * 0.25).toLocaleString()}</span>
                     </div>
                     <div className="p-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                           <div className="w-8 h-8 rounded-full bg-orange-700/20 flex items-center justify-center text-orange-700 font-black text-xs border border-orange-700/30">3rd</div>
                           <span className="font-bold text-txt">3rd Place</span>
                        </div>
                        <span className="font-black text-txt">৳{(selectedTournament.prizePool * 0.1).toLocaleString()}</span>
                     </div>
                  </div>
               </div>

               {/* Action Button */}
               <div className="sticky bottom-5">
                  {selectedTournament.status === 'LIVE' || selectedTournament.status === 'UPCOMING' ? (
                      <button 
                        onClick={handleJoinAction}
                        disabled={isJoining || joinedIds.includes(selectedTournament.id)}
                        className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl flex items-center justify-center space-x-2 transition-all active:scale-95 ${
                            joinedIds.includes(selectedTournament.id) 
                            ? 'bg-green-600 text-white' 
                            : realBalance < selectedTournament.entryFee
                                ? 'bg-red-500 text-white opacity-90'
                                : 'bg-yellow-500 text-black hover:bg-yellow-400'
                        }`}
                      >
                        {isJoining ? (
                            <>
                            <Sparkles className="animate-spin" size={18} />
                            <span>Processing...</span>
                            </>
                        ) : joinedIds.includes(selectedTournament.id) ? (
                            <>
                            <Zap size={18} fill="currentColor" />
                            <span>{selectedTournament.status === 'LIVE' ? 'Play Now' : 'Registered'}</span>
                            </>
                        ) : realBalance < selectedTournament.entryFee ? (
                            <>
                                <AlertCircle size={18} />
                                <span>Insufficient Balance</span>
                            </>
                        ) : (
                            <>
                            <Zap size={18} fill="currentColor" />
                            <span>Pay ৳{selectedTournament.entryFee} & Join</span>
                            </>
                        )}
                      </button>
                  ) : (
                      <button disabled className="w-full py-4 bg-hover text-muted rounded-2xl font-black text-sm uppercase tracking-widest cursor-not-allowed">
                          Tournament Ended
                      </button>
                  )}
                  
                  {selectedTournament.status !== 'FINISHED' && (
                    <p className="text-center text-[10px] text-muted mt-3 font-medium">
                        {realBalance < selectedTournament.entryFee 
                            ? "Please deposit funds to your Real Account to participate." 
                            : "Entry fee will be deducted automatically from your Real Account."}
                    </p>
                  )}
               </div>
            </div>
          </div>
        ) : (
          // --- LIST VIEW ---
          <>
            {/* Tabs */}
            <div className="px-5 py-2 sticky top-0 bg-card/95 backdrop-blur z-20">
               <div className="bg-hover p-1 rounded-xl flex border border-border">
                  <button 
                     onClick={() => setActiveTab('all')}
                     className={`flex-1 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'all' ? 'bg-card text-txt shadow-sm' : 'text-muted hover:text-txt'}`}
                  >
                     Active Events
                  </button>
                  <button 
                     onClick={() => setActiveTab('history')}
                     className={`flex-1 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'history' ? 'bg-card text-txt shadow-sm' : 'text-muted hover:text-txt'}`}
                  >
                     History
                  </button>
               </div>
            </div>

            <div className="p-5 space-y-4">
              {tournaments
                  .filter(t => activeTab === 'all' ? t.status !== 'FINISHED' : t.status === 'FINISHED')
                  .length === 0 ? (
                 <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
                    <History size={48} className="text-muted mb-4" />
                    <p className="text-sm font-bold text-muted">No {activeTab} tournaments found.</p>
                 </div>
              ) : (
                 tournaments
                  .filter(t => activeTab === 'all' ? t.status !== 'FINISHED' : t.status === 'FINISHED')
                  .map((t) => (
                    <div 
                       key={t.id} 
                       onClick={() => setSelectedTournament(t)}
                       className={`group bg-card rounded-[2rem] overflow-hidden border border-border hover:border-yellow-500/50 transition-all cursor-pointer relative shadow-sm ${t.status === 'FINISHED' ? 'opacity-70 grayscale hover:grayscale-0' : ''}`}
                    >
                       {/* Image Area */}
                       <div className="h-36 relative overflow-hidden">
                          <img 
                             src={t.image} 
                             className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" 
                             alt={t.name} 
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                          
                          <div className="absolute top-4 left-4 flex space-x-2">
                             <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest backdrop-blur-md ${t.status === 'LIVE' ? 'bg-red-500/80 text-white animate-pulse' : t.status === 'FINISHED' ? 'bg-gray-600/80 text-white' : 'bg-blue-500/80 text-white'}`}>
                                {t.status}
                             </span>
                          </div>
                          
                          <div className="absolute bottom-2 left-4">
                             <h3 className="text-lg font-black text-white leading-none mb-1 shadow-black/50 shadow-sm">{t.name}</h3>
                             <div className="flex items-center text-[10px] font-bold text-gray-200">
                                <Clock size={10} className="mr-1 text-yellow-500" />
                                {t.status === 'LIVE' 
                                    ? `${formatDuration(t.endTime - currentTime)}` 
                                    : t.status === 'UPCOMING' 
                                        ? `Starts in ${formatDuration(t.startTime - currentTime)}`
                                        : 'Completed'}
                             </div>
                          </div>
                       </div>

                       {/* Info Area */}
                       <div className="p-5">
                          <div className="flex justify-between items-center mb-4">
                             <div>
                                <p className="text-[9px] text-muted font-black uppercase tracking-widest">Prize Pool</p>
                                <p className="text-xl font-black text-yellow-500">৳{t.prizePool.toLocaleString()}</p>
                             </div>
                             <div className="text-right">
                                <p className="text-[9px] text-muted font-black uppercase tracking-widest">Entry</p>
                                <p className="text-xl font-black text-txt">৳{t.entryFee}</p>
                             </div>
                          </div>

                          {joinedIds.includes(t.id) && t.status !== 'FINISHED' ? (
                             <div className="w-full py-3 bg-hover rounded-xl flex items-center justify-center space-x-2 text-green-500 font-black text-xs uppercase tracking-widest border border-green-500/20">
                                <Zap size={14} fill="currentColor" />
                                <span>Play Now</span>
                             </div>
                          ) : (
                             <div className="w-full py-3 bg-[#315CFD]/10 group-hover:bg-[#315CFD] rounded-xl flex items-center justify-center space-x-2 text-[#315CFD] group-hover:text-white font-black text-xs uppercase tracking-widest transition-colors">
                                <span>{t.status === 'FINISHED' ? 'View Results' : 'View Details'}</span>
                                <ChevronRight size={14} />
                             </div>
                          )}
                       </div>
                    </div>
                 ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TournamentsOverlay;
