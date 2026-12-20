
import React, { useState, useEffect } from 'react';
// Added Plus and Scale to the lucide-react imports
import { 
  X, ArrowLeft, Share2, Copy, Users, DollarSign, Award, ChevronRight, 
  CheckCircle2, TrendingUp, Gift, Zap, Crown, BarChart3, Wallet, 
  ArrowUpRight, Link2, Info, Trophy, Search, UserPlus, PieChart, LayoutTemplate, QrCode, Layers, ShieldCheck, Briefcase,
  FileText, Activity, Loader2, Download, Target, PenTool, Globe, ChevronDown, Plus, Scale
} from 'lucide-react';
import { ReferralUser } from '../types';
import { db, auth } from '../firebase';
import { doc, onSnapshot, collection, query, where, updateDoc, increment } from 'firebase/firestore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const DOCUMENTS = [
    { id: 1, title: 'Affiliate_Agreement_v2.4.pdf', size: '2.4 MB', type: 'LEGAL', date: 'Oct 2024' },
    { id: 2, title: 'Marketing_Brand_Kit_2025.zip', size: '15.1 MB', type: 'ASSETS', date: 'Nov 2024' },
    { id: 3, title: 'Commission_Structure_Tier1.pdf', size: '1.2 MB', type: 'FINANCE', date: 'Dec 2024' },
    { id: 4, title: 'Compliance_Guidelines_Global.pdf', size: '0.8 MB', type: 'LEGAL', date: 'Jan 2025' },
];

const CAMPAIGNS = [
    { id: 'c1', name: 'Default Campaign', clicks: 1240, reg: 45, earn: '$120.50' },
    { id: 'c2', name: 'Social Media', clicks: 850, reg: 22, earn: '$45.20' },
];

const ReferralOverlay: React.FC<Props> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'marketing' | 'team' | 'payout' | 'resources'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // --- USER STATS ---
  const [myStats, setMyStats] = useState({
    affiliateBalance: 0,
    totalInvited: 0,
    activeTraders: 0,
    revShareCode: '',
    turnoverCode: '',
    totalCommission: 0,
    tier: 'Standard',
    revSharePercent: 50 // Updated to 50% as requested
  });

  const [myTeam, setMyTeam] = useState<ReferralUser[]>([]);

  useEffect(() => {
    if (!isOpen || !auth.currentUser) return;

    const uid = auth.currentUser.uid;
    const userRef = doc(db, "users", uid);

    // 1. Listen to My User Doc & Generate Dual Codes
    const unsubUser = onSnapshot(userRef, async (docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data();
            
            // Check for Dual Codes
            let codeRev = data.referralCodeRev;
            let codeVol = data.referralCodeVol;
            let needsUpdate = false;

            if (!codeRev) {
                // Generate Revenue Share Code (Starts with R)
                codeRev = 'R' + Math.floor(100000 + Math.random() * 900000).toString();
                needsUpdate = true;
            }
            if (!codeVol) {
                // Generate Volume/Turnover Code (Starts with V)
                codeVol = 'V' + Math.floor(100000 + Math.random() * 900000).toString();
                needsUpdate = true;
            }

            if (needsUpdate) {
                await updateDoc(userRef, { referralCodeRev: codeRev, referralCodeVol: codeVol });
            }

            // Calculate Tier based on earnings (Gamification)
            let currentTier = 'Standard';
            let percent = 50; // Base 50%

            if (data.affiliateBalance > 500) { currentTier = 'Gold'; percent = 60; }
            if (data.affiliateBalance > 2000) { currentTier = 'Platinum'; percent = 70; }
            if (data.affiliateBalance > 10000) { currentTier = 'Diamond'; percent = 80; }

            setMyStats(prev => ({
                ...prev,
                affiliateBalance: data.affiliateBalance || 0,
                revShareCode: codeRev,
                turnoverCode: codeVol,
                tier: currentTier,
                revSharePercent: percent
            }));
        }
    });

    // 2. Real-time Team Listener
    setIsLoading(true);
    const q = query(collection(db, "users"), where("referrerId", "==", uid));
    
    const unsubTeam = onSnapshot(q, (snapshot) => {
        const teamData: ReferralUser[] = snapshot.docs.map(d => {
            const data = d.data();
            return {
                id: d.id,
                userId: data.accountId ? `ID-${data.accountId}` : `UID-${d.id.substring(0,6)}...`,
                country: data.country || 'un',
                totalDeposited: data.totalDeposited || 0,
                totalTraded: data.totalTraded || 0,
                netPnL: 0, 
                commissionGenerated: 0, 
                joinedDate: data.createdAt ? new Date(data.createdAt).getTime() : Date.now()
            };
        });
        
        teamData.sort((a, b) => b.joinedDate - a.joinedDate);

        setMyTeam(teamData);
        setMyStats(prev => ({
            ...prev,
            totalInvited: teamData.length,
            activeTraders: teamData.filter(u => u.totalDeposited > 0).length
        }));
        setIsLoading(false);
    }, (error) => {
        console.warn("Team sync error:", error);
        setIsLoading(false);
    });

    return () => {
        unsubUser();
        unsubTeam();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#02050A] flex flex-col animate-in slide-in-from-right duration-300 text-white font-sans">
      
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-[#1C2433] bg-[#0B1222] sticky top-0 z-20">
        <div className="flex items-center space-x-3">
          <button onClick={onClose} className="p-2 hover:bg-[#161F32] rounded-full transition-colors">
            <ArrowLeft size={22} className="text-gray-400 hover:text-white" />
          </button>
          <div>
             <h2 className="text-xl font-black text-white uppercase tracking-tight">Hamproo Partner</h2>
             <div className="flex items-center space-x-2">
                 <div className={`flex items-center space-x-1 text-[10px] font-bold uppercase tracking-widest px-1.5 rounded-md ${myStats.tier === 'Diamond' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-gray-500/20 text-gray-400'}`}>
                     <Crown size={10} />
                     <span>{myStats.tier} Tier</span>
                 </div>
                 <div className="text-[10px] font-bold text-green-500 flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1 animate-pulse"></span> Active</div>
             </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
            <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-[9px] text-gray-500 uppercase font-bold">Manager</span>
                <span className="text-xs font-bold text-white">Alex Morgan</span>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:bg-[#161F32] rounded-full transition-colors">
                <X size={24} />
            </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-[#02050A] pb-10 custom-scrollbar">
        
        {/* --- NAVIGATION --- */}
        <div className="px-5 py-4 sticky top-0 z-10 bg-[#02050A]/95 backdrop-blur-sm border-b border-[#1C2433]">
           <div className="flex space-x-2 overflow-x-auto no-scrollbar">
              <NavTab icon={<LayoutTemplate size={16}/>} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
              <NavTab icon={<Share2 size={16}/>} label="Marketing Links" active={activeTab === 'marketing'} onClick={() => setActiveTab('marketing')} />
              <NavTab icon={<Users size={16}/>} label="My Team" active={activeTab === 'team'} onClick={() => setActiveTab('team')} />
              <NavTab icon={<Wallet size={16}/>} label="Payouts" active={activeTab === 'payout'} onClick={() => setActiveTab('payout')} />
              <NavTab icon={<FileText size={16}/>} label="Documents" active={activeTab === 'resources'} onClick={() => setActiveTab('resources')} />
           </div>
        </div>

        {/* --- DASHBOARD TAB --- */}
        {activeTab === 'dashboard' && (
           <div className="px-5 space-y-6 animate-in slide-in-from-bottom-4 fade-in duration-500 pt-4">
              
              {/* Earnings Card (Premium) */}
              <div className="bg-gradient-to-r from-[#0B1222] via-[#111827] to-[#161F32] rounded-[2rem] p-8 border border-[#252E3E] relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-[#315CFD]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
                  
                  <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                      <div>
                          <div className="flex items-center space-x-2 mb-2">
                              <Wallet className="text-[#315CFD]" size={18} />
                              <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em]">Available Balance</p>
                          </div>
                          <h1 className="text-5xl font-black text-white tracking-tighter mb-1">
                               ${myStats.affiliateBalance.toLocaleString('en-US', {minimumFractionDigits: 2})}
                          </h1>
                          <p className="text-xs text-gray-500 font-medium">Last updated: Just now</p>
                      </div>
                      
                      <div className="w-full md:w-auto">
                          <button 
                            disabled={myStats.affiliateBalance < 10}
                            className="w-full md:w-auto px-8 py-4 bg-[#00C076] hover:bg-[#00A062] text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-green-900/20 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                             <span>Withdraw to Wallet</span>
                             <ArrowUpRight size={16} />
                          </button>
                          <p className="text-[9px] text-gray-600 mt-2 text-center md:text-right">Min withdrawal $10.00</p>
                      </div>
                  </div>
              </div>

              {/* Stats Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 <StatBox 
                    icon={<UserPlus />} 
                    label="Registrations" 
                    val={myStats.totalInvited} 
                    color="text-blue-500" 
                    bg="bg-blue-500/10"
                    trend="+12%"
                 />
                 <StatBox 
                    icon={<Zap />} 
                    label="Active Traders" 
                    val={myStats.activeTraders} 
                    color="text-green-500" 
                    bg="bg-green-500/10"
                    trend="+5%"
                 />
                 <StatBox 
                    icon={<PieChart />} 
                    label="RevShare Rate" 
                    val={`${myStats.revSharePercent}%`} 
                    color="text-purple-500" 
                    bg="bg-purple-500/10"
                    sub="Loss Based"
                 />
                 <StatBox 
                    icon={<Activity />} 
                    label="Turnover Rate" 
                    val="2%" 
                    color="text-orange-500" 
                    bg="bg-orange-500/10"
                    sub="Volume Based"
                 />
              </div>

              {/* Performance Graph Placeholder */}
              <div className="bg-[#0B1222] p-6 rounded-[1.5rem] border border-[#252E3E]">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-sm font-bold text-white">Performance Analytics</h3>
                      <select className="bg-[#161F32] border border-[#252E3E] text-xs text-gray-400 rounded-lg px-3 py-1 outline-none">
                          <option>Last 30 Days</option>
                          <option>Last 7 Days</option>
                      </select>
                  </div>
                  <div className="h-40 flex items-end justify-between gap-2">
                      {[35, 45, 30, 60, 75, 50, 65, 80, 70, 90, 85, 95].map((h, i) => (
                          <div key={i} className="w-full bg-[#161F32] rounded-t-sm relative group">
                              <div 
                                className="absolute bottom-0 w-full bg-[#315CFD] rounded-t-sm transition-all duration-1000" 
                                style={{ height: `${h}%` }}
                              ></div>
                              {/* Hover Tooltip */}
                              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                  ${h * 10}
                              </div>
                          </div>
                      ))}
                  </div>
                  <div className="flex justify-between mt-2 text-[9px] text-gray-600 font-mono uppercase">
                      <span>01</span><span>05</span><span>10</span><span>15</span><span>20</span><span>25</span><span>30</span>
                  </div>
              </div>
           </div>
        )}

        {/* --- MARKETING TAB (DUAL LINKS) --- */}
        {activeTab === 'marketing' && (
            <div className="px-5 space-y-6 animate-in slide-in-from-right-4 fade-in duration-500 pt-4">
                
                <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 p-5 rounded-3xl border border-blue-500/20 flex items-start space-x-4">
                    <div className="p-3 bg-[#315CFD]/20 rounded-full text-[#315CFD]">
                        <Target size={24} />
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-white mb-1">Choose Your Strategy</h3>
                        <p className="text-xs text-gray-400 leading-relaxed">
                            You have two powerful commission models. Use separate links for different client types to maximize earnings.
                        </p>
                    </div>
                </div>

                {/* PLAN A: REVENUE SHARE (50%) */}
                <div className="bg-[#0B1222] p-6 rounded-[2rem] border border-[#252E3E] relative overflow-hidden group hover:border-purple-500/50 transition-all shadow-lg">
                    {/* Badge */}
                    <div className="absolute top-4 right-4 bg-purple-500/10 text-purple-400 border border-purple-500/20 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                        Recommended
                    </div>
                    
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="w-14 h-14 bg-purple-500/10 text-purple-500 rounded-2xl flex items-center justify-center border border-purple-500/20 shadow-lg shadow-purple-900/20">
                            <PieChart size={28} />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-white uppercase tracking-tight">Revenue Share</h3>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Plan A • High Risk/Reward</p>
                        </div>
                    </div>

                    <div className="mb-6">
                        <span className="text-4xl font-black text-purple-500">{myStats.revSharePercent}%</span>
                        <span className="text-sm font-bold text-gray-500 ml-2">Commission</span>
                        <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                            Earn 50% from the platform's net revenue (client losses). Best for referring traders who take risks.
                        </p>
                    </div>

                    {/* Link Box */}
                    <div className="bg-[#161F32] p-1 rounded-xl border border-[#252E3E] flex items-center justify-between">
                        <div className="flex flex-col overflow-hidden px-3 py-2">
                            <span className="text-[8px] text-gray-500 font-bold uppercase mb-0.5">Direct Link</span>
                            <span className="text-xs text-white font-mono truncate select-all">hamproo.com/?ref={myStats.revShareCode}</span>
                        </div>
                        <button 
                            onClick={() => copyToClipboard(`https://hamproo.com/?ref=${myStats.revShareCode}`, 'REV')}
                            className={`p-3 rounded-lg transition-all m-1 font-bold text-xs uppercase tracking-wide flex items-center space-x-2 ${copied === 'REV' ? 'bg-green-500 text-white' : 'bg-[#252E3E] text-white hover:bg-purple-500'}`}
                        >
                            {copied === 'REV' ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                            <span className="hidden md:inline">{copied === 'REV' ? 'Copied' : 'Copy'}</span>
                        </button>
                    </div>
                </div>

                {/* PLAN B: TURNOVER */}
                <div className="bg-[#0B1222] p-6 rounded-[2rem] border border-[#252E3E] relative overflow-hidden group hover:border-orange-500/50 transition-all shadow-lg">
                    
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="w-14 h-14 bg-orange-500/10 text-orange-500 rounded-2xl flex items-center justify-center border border-orange-500/20 shadow-lg shadow-orange-900/20">
                            <Activity size={28} />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-white uppercase tracking-tight">Turnover Share</h3>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Plan B • Volume Based</p>
                        </div>
                    </div>

                    <div className="mb-6">
                        <span className="text-4xl font-black text-orange-500">2%</span>
                        <span className="text-sm font-bold text-gray-500 ml-2">Flat Rate</span>
                        <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                            Earn 2% on every trade volume generated by your referrals, regardless of whether they win or lose. Consistent income.
                        </p>
                    </div>

                    {/* Link Box */}
                    <div className="bg-[#161F32] p-1 rounded-xl border border-[#252E3E] flex items-center justify-between">
                        <div className="flex flex-col overflow-hidden px-3 py-2">
                            <span className="text-[8px] text-gray-500 font-bold uppercase mb-0.5">Direct Link</span>
                            <span className="text-xs text-white font-mono truncate select-all">hamproo.com/?ref={myStats.turnoverCode}</span>
                        </div>
                        <button 
                            onClick={() => copyToClipboard(`https://hamproo.com/?ref=${myStats.turnoverCode}`, 'VOL')}
                            className={`p-3 rounded-lg transition-all m-1 font-bold text-xs uppercase tracking-wide flex items-center space-x-2 ${copied === 'VOL' ? 'bg-green-500 text-white' : 'bg-[#252E3E] text-white hover:bg-orange-500'}`}
                        >
                            {copied === 'VOL' ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                            <span className="hidden md:inline">{copied === 'VOL' ? 'Copied' : 'Copy'}</span>
                        </button>
                    </div>
                </div>

                {/* Campaign Tracker */}
                <div className="bg-[#0B1222] p-6 rounded-[2rem] border border-[#252E3E]">
                    <div className="flex justify-between items-center mb-4">
                        <h4 className="font-bold text-white text-sm">Active Campaigns</h4>
                        <button className="text-xs text-[#315CFD] font-bold hover:underline flex items-center"><Plus size={12} className="mr-1"/> New</button>
                    </div>
                    <div className="space-y-3">
                        {CAMPAIGNS.map(camp => (
                            <div key={camp.id} className="flex justify-between items-center p-3 bg-[#161F32] rounded-xl border border-[#252E3E]">
                                <div>
                                    <p className="text-xs font-bold text-white">{camp.name}</p>
                                    <p className="text-[9px] text-gray-500">{camp.clicks} Clicks • {camp.reg} Reg</p>
                                </div>
                                <span className="text-xs font-black text-[#00C076]">{camp.earn}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}

        {/* --- MY TEAM TAB --- */}
        {activeTab === 'team' && (
           <div className="px-5 animate-in slide-in-from-right-4 fade-in duration-500 pt-4">
              <div className="bg-[#161F32] p-2 rounded-2xl mb-4 border border-[#252E3E] flex items-center sticky top-0 z-10">
                  <Search size={18} className="text-gray-500 ml-2 mr-2" />
                  <input 
                    type="text" 
                    placeholder="Search User ID..." 
                    className="bg-transparent text-sm font-bold text-white outline-none w-full placeholder-gray-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
              </div>

              <div className="space-y-3">
                 {isLoading ? (
                     <div className="text-center py-20">
                         <Loader2 className="animate-spin mx-auto text-[#315CFD] mb-3" size={32} />
                         <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Syncing Network Data...</p>
                     </div>
                 ) : myTeam.length > 0 ? (
                    myTeam
                    .filter(u => u.userId.toLowerCase().includes(searchTerm.toLowerCase()))
                    .map((user) => {
                        const isActive = user.totalDeposited > 0;
                        return (
                            <div key={user.id} className="bg-[#0B1222] rounded-[1.5rem] border border-[#252E3E] p-5 hover:border-[#315CFD]/30 transition-all shadow-sm">
                                {/* User Header */}
                                <div className="flex justify-between items-start mb-4 border-b border-[#252E3E] pb-3">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#161F32] border border-[#252E3E] relative">
                                            <Users size={18} className={isActive ? "text-[#00B589]" : "text-gray-500"} />
                                            {isActive && <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#00B589] rounded-full border-2 border-[#0B1222]"></span>}
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-white font-mono">{user.userId}</p>
                                            <div className="flex items-center space-x-2 mt-0.5">
                                                <img src={`https://flagcdn.com/w20/${user.country}.png`} className="w-4 h-3 object-cover rounded-sm" alt="flag" />
                                                <span className="text-[10px] font-bold text-gray-500 uppercase">{user.country}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[10px] font-bold text-gray-500 bg-[#161F32] px-2 py-1 rounded-lg inline-flex items-center">
                                            {new Date(user.joinedDate).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>

                                {/* Stats Grid */}
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="bg-[#161F32] p-3 rounded-xl border border-[#252E3E]">
                                        <p className="text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">Total Deposit</p>
                                        <p className={`text-sm font-black ${user.totalDeposited > 0 ? 'text-white' : 'text-gray-500'}`}>${user.totalDeposited.toLocaleString()}</p>
                                    </div>
                                    <div className="bg-[#161F32] p-3 rounded-xl border border-[#252E3E]">
                                        <p className="text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">Trade Vol</p>
                                        <p className={`text-sm font-black ${user.totalTraded > 0 ? 'text-blue-400' : 'text-gray-500'}`}>${user.totalTraded.toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                 ) : (
                     <div className="p-10 flex flex-col items-center justify-center text-center bg-[#0B1222] rounded-[2rem] border border-[#252E3E]">
                        <div className="w-20 h-20 bg-[#161F32] rounded-full flex items-center justify-center mb-4 text-gray-600">
                            <Users size={32} />
                        </div>
                        <h3 className="text-base font-bold text-white mb-2">Build Your Team</h3>
                        <p className="text-xs text-gray-500 mb-6 max-w-[200px] leading-relaxed">You haven't referred anyone yet. Share your link to start earning commissions.</p>
                        <button onClick={() => setActiveTab('marketing')} className="px-6 py-3 bg-[#315CFD] text-white rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-blue-900/20">Get Links</button>
                     </div>
                 )}
              </div>
           </div>
        )}

        {/* --- RESOURCES TAB (DOCUMENTS) --- */}
        {activeTab === 'resources' && (
            <div className="px-5 space-y-6 animate-in slide-in-from-right-4 fade-in duration-500 pt-4">
                <div className="bg-gradient-to-br from-[#161F32] to-[#0B1222] p-6 rounded-[2rem] border border-[#252E3E] relative overflow-hidden">
                    <div className="relative z-10">
                        <h3 className="text-lg font-black text-white mb-2">Partner Resource Center</h3>
                        <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
                            Everything you need to promote Hamproo effectively. Access official legal documents, brand assets, and marketing guides.
                        </p>
                    </div>
                    <Layers size={80} className="absolute -bottom-4 -right-4 text-white/5 rotate-12" />
                </div>

                <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-2">Available Downloads</h4>
                    {DOCUMENTS.map((doc) => (
                        <div key={doc.id} className="bg-[#0B1222] p-4 rounded-2xl border border-[#252E3E] flex items-center justify-between group hover:border-[#315CFD]/30 transition-all cursor-pointer">
                            <div className="flex items-center space-x-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border border-[#252E3E] transition-colors ${
                                    doc.type === 'LEGAL' ? 'bg-red-500/10 text-red-500' : 
                                    doc.type === 'ASSETS' ? 'bg-blue-500/10 text-blue-500' :
                                    'bg-green-500/10 text-green-500'
                                }`}>
                                    {doc.type === 'LEGAL' ? <Scale size={20} /> : doc.type === 'ASSETS' ? <PenTool size={20} /> : <FileText size={20} />}
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-white group-hover:text-[#315CFD] transition-colors">{doc.title}</h4>
                                    <div className="flex items-center space-x-2 mt-1">
                                        <span className="text-[9px] bg-[#161F32] text-gray-500 px-2 py-0.5 rounded font-bold uppercase">{doc.type}</span>
                                        <span className="text-[9px] text-gray-500 font-medium">{doc.size}</span>
                                        <span className="text-[9px] text-gray-600">• {doc.date}</span>
                                    </div>
                                </div>
                            </div>
                            <button className="p-3 bg-[#161F32] rounded-xl text-gray-500 hover:text-white hover:bg-[#315CFD] transition-all shadow-sm">
                                <Download size={18} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* --- PAYOUT TAB --- */}
        {activeTab === 'payout' && (
            <div className="px-5 text-center pt-10 animate-in slide-in-from-right-4 fade-in duration-500">
                <div className="w-24 h-24 bg-[#0B1222] rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 border border-[#252E3E] shadow-xl">
                    <ShieldCheck size={40} className="text-green-500" />
                </div>
                <h3 className="text-xl font-black text-white mb-2">Commission Policy</h3>
                <p className="text-xs text-gray-500 mb-8">Transparent and automated payouts</p>

                <div className="text-left space-y-4 bg-[#0B1222] p-6 rounded-[2rem] border border-[#252E3E] shadow-lg">
                    <div className="flex items-start space-x-3">
                        <div className="mt-0.5 bg-green-500/20 p-1 rounded-full text-green-500"><CheckCircle2 size={12} /></div>
                        <div>
                            <p className="text-sm font-bold text-white">Revenue Share (50%)</p>
                            <p className="text-xs text-gray-500">Earn up to 50% on net losses. No negative carryover.</p>
                        </div>
                    </div>
                    <div className="h-px bg-[#1C2433]"></div>
                    <div className="flex items-start space-x-3">
                        <div className="mt-0.5 bg-orange-500/20 p-1 rounded-full text-orange-500"><CheckCircle2 size={12} /></div>
                        <div>
                            <p className="text-sm font-bold text-white">Turnover (2%)</p>
                            <p className="text-xs text-gray-500">Earn 2% flat on total trading volume of referrals.</p>
                        </div>
                    </div>
                    <div className="h-px bg-[#1C2433]"></div>
                    <div className="flex items-start space-x-3">
                        <div className="mt-0.5 bg-blue-500/20 p-1 rounded-full text-blue-500"><CheckCircle2 size={12} /></div>
                        <div>
                            <p className="text-sm font-bold text-white">Automated Credits</p>
                            <p className="text-xs text-gray-500">Commissions credited daily at 00:00 UTC directly to wallet.</p>
                        </div>
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

// --- Helper Components ---

const NavTab = ({ label, active, onClick, icon }: any) => (
    <button
        onClick={onClick}
        className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
        active ? 'bg-[#315CFD] text-white shadow-lg shadow-blue-900/20 border-[#315CFD]' : 'bg-[#0B1222] text-gray-400 hover:text-white border-[#252E3E]'
        }`}
    >
        {icon}
        <span>{label}</span>
    </button>
);

const StatBox = ({ icon, label, val, color, bg, trend, sub }: any) => (
  <div className="bg-[#0B1222] p-4 rounded-[1.5rem] border border-[#252E3E] shadow-sm hover:border-gray-600 transition-colors group">
     <div className="flex justify-between items-start mb-3">
         <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color} ${bg}`}>
            {React.cloneElement(icon, { size: 16 })}
         </div>
         {trend && <span className="text-[9px] font-bold text-green-500 bg-green-500/10 px-1.5 py-0.5 rounded">{trend}</span>}
     </div>
     <p className="text-xl font-black text-white tracking-tight">{val}</p>
     <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">{label}</p>
     {sub && <p className="text-[8px] text-gray-600 mt-1">{sub}</p>}
  </div>
);

export default ReferralOverlay;
