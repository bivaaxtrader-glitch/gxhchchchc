
import React, { useState, useEffect } from 'react';
import { 
  X, LayoutDashboard, Users, Wallet, Activity, 
  MessageCircle, LogOut, Search, Edit2, Plus, Trash2, 
  DollarSign, Send, ArrowLeft, CheckCircle2, Ticket, Shield, ShieldCheck,
  Smartphone, User, MessageSquare, Ban, Check, ChevronRight, Settings2, Menu,
  CheckCircle, Image as ImageIcon, FileText, Info, Bell, Zap, TrendingUp, TrendingDown, Pause,
  Loader2, AlertTriangle, ShieldAlert, Fingerprint, Globe, ArrowUpRight
} from 'lucide-react';
import { db, auth } from '../firebase'; 
import { 
  collection, query, orderBy, updateDoc, doc, increment, 
  onSnapshot, where, setDoc, runTransaction, arrayUnion 
} from 'firebase/firestore';
import { FinancialTransaction, UserData, SupportChat, ChatMessage, PaymentMethodConfig, BonusCode } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  currentRealBalance: number;
  setRealBalance: (val: number) => void;
  setDemoBalance: (val: number) => void;
  winRate: number;
  onUpdateWinRate: (val: number) => void;
  userRole: string;
  paymentConfig: PaymentMethodConfig[];
  onUpdatePaymentConfig: (config: PaymentMethodConfig[]) => void;
  disabledAssetIds: string[];
  paymentInstructions: { title: string; subtitle: string };
  onUpdatePaymentInstructions: (instr: { title: string; subtitle: string }) => void;
}

type AdminTab = 'dashboard' | 'finance' | 'users' | 'kyc' | 'support' | 'gateways' | 'market';

const AdminPanelOverlay: React.FC<Props> = ({ 
  isOpen, onClose, userRole, winRate, onUpdateWinRate, paymentConfig, onUpdatePaymentConfig
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard'); 
  const [isSidebarOpen, setSidebarOpen] = useState(false); 

  // Data States
  const [users, setUsers] = useState<UserData[]>([]);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [kycRequests, setKycRequests] = useState<any[]>([]);
  const [supportChats, setSupportChats] = useState<SupportChat[]>([]);
  const [stats, setStats] = useState({ totalUsers: 0, pendingW: 0, pendingK: 0, totalDepUSD: 0, activeChats: 0 });

  // UI States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTx, setSelectedTx] = useState<FinancialTransaction | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [selectedKyc, setSelectedKyc] = useState<any | null>(null);
  const [selectedChat, setSelectedChat] = useState<SupportChat | null>(null);
  const [adminReply, setAdminReply] = useState('');
  const [editingBalanceUser, setEditingBalanceUser] = useState<UserData | null>(null);
  const [newBalanceValue, setNewBalanceValue] = useState('');
  const [marketControl, setMarketControl] = useState({ active: false, trend: 'STABLE' });

  const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(userRole);

  useEffect(() => {
    if (!isOpen || !isAdmin) return;

    // Users Listener
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
        const list = snap.docs.map(d => ({ ...d.data(), uid: d.id } as UserData));
        setUsers(list);
        setStats(prev => ({ ...prev, totalUsers: list.length }));
    });

    // Transactions Listener
    const unsubTxs = onSnapshot(query(collection(db, "transactions"), orderBy("timestamp", "desc")), (snap) => {
        const list = snap.docs.map(d => ({ ...d.data(), id: d.id } as FinancialTransaction));
        setTransactions(list);
        let pW = 0, tD = 0;
        list.forEach(t => {
            if (t.type === 'WITHDRAWAL' && t.status === 'PENDING') pW++;
            if (t.type === 'DEPOSIT' && t.status === 'COMPLETED') tD += (t.usdAmount || 0);
        });
        setStats(prev => ({ ...prev, pendingW: pW, totalDepUSD: tD }));
    });

    // KYC Listener
    const unsubKyc = onSnapshot(query(collection(db, "kyc_requests"), where("status", "==", "PENDING")), (snap) => {
        const list = snap.docs.map(d => ({ ...d.data(), id: d.id }));
        setKycRequests(list);
        setStats(prev => ({ ...prev, pendingK: list.length }));
    });

    // Support Chats Listener
    const unsubSupport = onSnapshot(query(collection(db, "support_chats"), where("status", "==", "OPEN")), (snap) => {
        const list = snap.docs.map(d => ({ ...d.data(), id: d.id } as SupportChat));
        setSupportChats(list);
        setStats(prev => ({ ...prev, activeChats: list.length }));
    });

    // Market Control Listener
    const unsubMarket = onSnapshot(doc(db, "system", "market_control"), (snap) => {
        if (snap.exists()) setMarketControl(snap.data() as any);
    });

    return () => { unsubUsers(); unsubTxs(); unsubKyc(); unsubSupport(); unsubMarket(); };
  }, [isOpen, isAdmin]);

  const handleTxAction = async (tx: FinancialTransaction, status: 'COMPLETED' | 'REJECTED') => {
      if (!confirm(`Are you sure you want to ${status} this request?`)) return;
      try {
          await runTransaction(db, async (transaction) => {
              const txRef = doc(db, "transactions", tx.id);
              const userRef = doc(db, "users", tx.userId);
              const userSnap = await transaction.get(userRef);
              
              if (!userSnap.exists()) throw new Error("User not found");
              
              transaction.update(txRef, { status, reviewedAt: Date.now() });
              
              const usd = tx.usdAmount || (tx.currency === 'BDT' ? tx.amount / 120.5 : tx.amount);

              if (tx.type === 'DEPOSIT' && status === 'COMPLETED') {
                  transaction.update(userRef, { 
                      realBalance: increment(usd), 
                      totalDeposited: increment(usd) 
                  });
              } else if (tx.type === 'WITHDRAWAL') {
                  if (status === 'REJECTED') {
                      transaction.update(userRef, { realBalance: increment(usd) });
                  } else if (status === 'COMPLETED') {
                      transaction.update(userRef, { totalWithdrawn: increment(usd) });
                  }
              }
          });
          alert("Transaction Updated Successfully!");
          setSelectedTx(null);
      } catch (e: any) { alert(`Failed: ${e.message}`); }
  };

  const handleUpdateBalance = async () => {
    if (!editingBalanceUser || !newBalanceValue) return;
    try {
        await updateDoc(doc(db, "users", editingBalanceUser.uid), { realBalance: parseFloat(newBalanceValue) });
        setEditingBalanceUser(null);
        alert("Balance Updated!");
    } catch (e) { alert("Update failed."); }
  };

  const handleUpdateMarket = async (active: boolean, trend: string) => {
    await setDoc(doc(db, "system", "market_control"), { active, trend }, { merge: true });
    alert(`Market mode set to ${trend}`);
  };

  const handleSendReply = async () => {
    if (!selectedChat || !adminReply.trim()) return;
    try {
        const newMsg: ChatMessage = {
            id: Date.now(),
            text: adminReply,
            sender: 'admin',
            timestamp: Date.now(),
            read: false
        };
        const chatRef = doc(db, "support_chats", selectedChat.id);
        await updateDoc(chatRef, {
            messages: arrayUnion(newMsg),
            lastMessage: adminReply,
            lastMessageTime: Date.now(),
            unreadCount: 0
        });
        setAdminReply('');
    } catch (e) { alert("Failed to send reply"); }
  };

  const checkDuplicateIp = (ip: string | undefined, currentUid: string) => {
      if (!ip || ip === 'unknown') return 0;
      return users.filter(u => u.registrationIp === ip && u.uid !== currentUid).length;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[800] bg-[#02050A] flex flex-col md:flex-row text-white font-sans overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className={`fixed md:relative h-full w-72 bg-[#0B1222] border-r border-[#1C2433] flex flex-col z-[820] transition-transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
          <div className="p-6 border-b border-[#1C2433] flex justify-between items-center">
              <div>
                  <h2 className="text-xl font-black text-[#315CFD] uppercase tracking-tighter">Master Control</h2>
                  <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Admin Terminal</p>
              </div>
              <button className="md:hidden" onClick={() => setSidebarOpen(false)}><X size={20}/></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-1 no-scrollbar">
              <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard size={20}/>} label="Dashboard" />
              <NavItem active={activeTab === 'finance'} onClick={() => setActiveTab('finance')} icon={<Wallet size={20}/>} label="Finance Requests" badge={stats.pendingW} />
              <NavItem active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<Users size={20}/>} label="Trader List" />
              <NavItem active={activeTab === 'kyc'} onClick={() => setActiveTab('kyc')} icon={<Shield size={20}/>} label="KYC Review" badge={stats.pendingK} />
              <NavItem active={activeTab === 'support'} onClick={() => setActiveTab('support')} icon={<MessageCircle size={20}/>} label="Support" badge={stats.activeChats} />
              <NavItem active={activeTab === 'market'} onClick={() => setActiveTab('market')} icon={<Settings2 size={20}/>} label="Market Logic" />
          </div>
          <div className="p-4 border-t border-[#1C2433]">
              <button onClick={onClose} className="w-full py-4 bg-red-500/10 text-red-500 rounded-xl font-black uppercase text-xs flex items-center justify-center gap-3 hover:bg-red-500 hover:text-white transition-all"><LogOut size={18}/> Exit Control</button>
          </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col bg-[#06090F] overflow-hidden">
          <header className="h-16 border-b border-[#1C2433] bg-[#0B1222]/50 backdrop-blur-md flex items-center justify-between px-6">
              <button className="md:hidden" onClick={() => setSidebarOpen(true)}><Menu size={24}/></button>
              <div className="text-[10px] font-black uppercase tracking-[0.3em] text-[#315CFD]">{activeTab} Mode</div>
              <div className="flex items-center space-x-2 bg-[#161F32] px-3 py-1.5 rounded-lg border border-[#252E3E] text-green-500 text-[10px] font-black uppercase"><Activity size={12}/> Server: Live</div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 md:p-8 no-scrollbar pb-24">
              
              {activeTab === 'dashboard' && (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in">
                      <StatsCard label="Total Traders" value={stats.totalUsers} color="blue" icon={<Users size={20}/>} />
                      <StatsCard label="Pending Withdrawal" value={stats.pendingW} color="yellow" icon={<ArrowUpRight size={20}/>} />
                      <StatsCard label="KYC to Review" value={stats.pendingK} color="green" icon={<Shield size={20}/>} />
                      <StatsCard label="Net Income" value={`$${stats.totalDepUSD.toFixed(0)}`} color="blue" icon={<Wallet size={20}/>} />
                  </div>
              )}

              {activeTab === 'finance' && (
                  <div className="space-y-4 animate-in slide-in-from-bottom duration-500">
                      <h3 className="text-lg font-black uppercase tracking-tight ml-2">Active Queue</h3>
                      <div className="grid grid-cols-1 gap-3">
                          {transactions.filter(t => t.status === 'PENDING').map(tx => (
                              <div key={tx.id} onClick={() => setSelectedTx(tx)} className="bg-[#161F32] p-5 rounded-[1.5rem] border border-[#252E3E] hover:border-[#315CFD]/40 transition-all cursor-pointer group flex justify-between items-center shadow-lg">
                                  <div className="flex items-center gap-4">
                                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${tx.type === 'DEPOSIT' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}><Wallet size={24} /></div>
                                      <div>
                                          <h4 className="font-black text-white text-sm">{tx.username || 'Trader'}</h4>
                                          <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">{tx.method} • {tx.type}</p>
                                      </div>
                                  </div>
                                  <div className="text-right">
                                      <p className="text-lg font-black text-white">৳{tx.amount.toLocaleString()}</p>
                                      <p className="text-[9px] font-bold text-gray-500 uppercase">{new Date(tx.timestamp).toLocaleTimeString()}</p>
                                  </div>
                              </div>
                          ))}
                          {transactions.filter(t => t.status === 'PENDING').length === 0 && <div className="py-20 text-center opacity-20"><CheckCircle size={64} className="mx-auto mb-4"/><p className="font-black uppercase tracking-[0.2em]">Queue All Clear</p></div>}
                      </div>
                  </div>
              )}

              {activeTab === 'users' && (
                  <div className="space-y-6 animate-in fade-in">
                      <div className="relative">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20}/>
                          <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search Name, Email, ID..." className="w-full bg-[#161F32] border border-[#252E3E] p-4 pl-12 rounded-2xl outline-none focus:border-[#315CFD] font-bold text-sm" />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {users.filter(u => u.username?.toLowerCase().includes(searchTerm.toLowerCase()) || u.email?.toLowerCase().includes(searchTerm.toLowerCase())).map(u => (
                              <div key={u.uid} onClick={() => setSelectedUser(u)} className={`bg-[#161F32] p-5 rounded-[2rem] border transition-all cursor-pointer shadow-lg ${u.isBlocked ? 'border-red-500/30' : 'border-[#252E3E] hover:border-[#315CFD]'}`}>
                                  <div className="flex justify-between items-start mb-4">
                                      <div className="w-12 h-12 bg-[#0B1222] rounded-2xl flex items-center justify-center text-[#315CFD]">
                                          {u.avatarUrl ? <img src={u.avatarUrl} className="w-full h-full object-cover rounded-2xl" /> : <User size={24}/>}
                                      </div>
                                      <div className="text-right"><p className="text-lg font-black text-[#00C076]">${u.realBalance.toFixed(2)}</p><p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Balance</p></div>
                                  </div>
                                  <h4 className="font-black text-white text-sm truncate">{u.username}</h4>
                                  <p className="text-[10px] text-gray-500 font-mono truncate">{u.email}</p>
                              </div>
                          ))}
                      </div>
                  </div>
              )}

              {activeTab === 'market' && (
                  <div className="max-w-xl mx-auto space-y-8 animate-in zoom-in">
                      <div className="bg-[#161F32] p-8 rounded-[2rem] border border-[#252E3E]">
                          <h3 className="text-lg font-black mb-6 uppercase flex items-center gap-2"><Zap size={20} className="text-yellow-500"/> Market Force (Gold OTC)</h3>
                          <div className="grid grid-cols-3 gap-4">
                              <button onClick={() => handleUpdateMarket(true, 'UP')} className={`flex flex-col items-center justify-center p-6 rounded-2xl border transition-all ${marketControl.active && marketControl.trend === 'UP' ? 'bg-green-500 text-white' : 'bg-[#0B1222] border-white/5'}`}><TrendingUp size={32}/><span className="text-[9px] font-black uppercase mt-2">Force UP</span></button>
                              <button onClick={() => handleUpdateMarket(false, 'STABLE')} className={`flex flex-col items-center justify-center p-6 rounded-2xl border transition-all ${!marketControl.active ? 'bg-blue-500 text-white' : 'bg-[#0B1222] border-white/5'}`}><Pause size={32}/><span className="text-[9px] font-black uppercase mt-2">Natural</span></button>
                              <button onClick={() => handleUpdateMarket(true, 'DOWN')} className={`flex flex-col items-center justify-center p-6 rounded-2xl border transition-all ${marketControl.active && marketControl.trend === 'DOWN' ? 'bg-red-500 text-white' : 'bg-[#0B1222] border-white/5'}`}><TrendingDown size={32}/><span className="text-[9px] font-black uppercase mt-2">Force DOWN</span></button>
                          </div>
                      </div>
                      <div className="bg-[#161F32] p-8 rounded-[2rem] border border-[#252E3E]">
                          <div className="flex justify-between items-center mb-6"><h3 className="text-lg font-black uppercase">Global Win Rate</h3><span className="text-2xl font-black text-[#315CFD]">{winRate}%</span></div>
                          <input type="range" min="0" max="100" value={winRate} onChange={e => onUpdateWinRate(parseInt(e.target.value))} className="w-full h-2 bg-[#0B1222] rounded-full appearance-none accent-[#315CFD] mb-8" />
                          <button className="w-full py-4 bg-[#315CFD] text-white rounded-xl font-black uppercase text-sm shadow-xl active:scale-95 transition-all">Update Win Rate</button>
                      </div>
                  </div>
              )}

              {activeTab === 'support' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in">
                      {supportChats.map(chat => (
                          <div key={chat.id} onClick={() => setSelectedChat(chat)} className="bg-[#161F32] p-5 rounded-[1.5rem] border border-[#252E3E] hover:border-[#315CFD] cursor-pointer transition-all flex items-center gap-4">
                              <div className="w-12 h-12 bg-[#0B1222] rounded-2xl flex items-center justify-center text-[#315CFD] shadow-inner"><MessageSquare size={24}/></div>
                              <div className="flex-1 min-w-0">
                                  <h4 className="font-black text-white text-sm truncate">{chat.userName}</h4>
                                  <p className="text-[10px] text-gray-500 truncate">{chat.lastMessage}</p>
                              </div>
                              {chat.unreadCount > 0 && <span className="bg-red-500 text-white text-[8px] font-black px-2 py-1 rounded-full">{chat.unreadCount}</span>}
                          </div>
                      ))}
                      {supportChats.length === 0 && <div className="col-span-full py-40 text-center opacity-20"><MessageCircle size={64} className="mx-auto mb-4"/><p className="font-black uppercase tracking-[0.2em]">No Active Chats</p></div>}
                  </div>
              )}
          </div>
      </main>

      {/* TRANSACTION MODAL - FULL DETAILS */}
      {selectedTx && (
          <div className="fixed inset-0 z-[1000] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in">
              <div className="bg-[#0B1222] w-full max-w-2xl rounded-[2.5rem] border border-[#1C2433] shadow-2xl overflow-hidden flex flex-col">
                  <div className="p-6 border-b border-[#1C2433] flex justify-between items-center bg-[#0B1222]">
                      <h3 className="text-xl font-black uppercase tracking-tight">Financial Audit</h3>
                      <button onClick={() => setSelectedTx(null)} className="p-2 bg-[#161F32] rounded-xl text-gray-500 hover:text-white"><X/></button>
                  </div>
                  <div className="p-8 space-y-6 flex-1 overflow-y-auto no-scrollbar">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <DetailBox label="Requested" val={`৳${selectedTx.amount.toLocaleString()}`} highlight />
                          <DetailBox label="Type" val={selectedTx.type} />
                          <DetailBox label="Method" val={selectedTx.method} />
                          <DetailBox label="User ID" val={selectedTx.userId.substring(0,8)} />
                      </div>
                      
                      <div className="bg-[#161F32] p-5 rounded-2xl border border-white/5 space-y-4">
                          <div>
                             <p className="text-[9px] font-black text-gray-600 uppercase mb-1 tracking-widest">Transaction ID / TrxID</p>
                             <p className="text-lg font-mono font-black text-[#315CFD] break-all p-3 bg-[#0B1222] rounded-xl border border-white/5">{selectedTx.transactionId || 'NOT PROVIDED'}</p>
                          </div>
                          <div>
                             <p className="text-[9px] font-black text-gray-600 uppercase mb-1 tracking-widest">Payee Number / Wallet</p>
                             <p className="text-lg font-black text-white p-3 bg-[#0B1222] rounded-xl border border-white/5">{selectedTx.accountNumber || 'NOT PROVIDED'}</p>
                          </div>
                      </div>

                      {selectedTx.screenshotUrl && (
                          <div className="space-y-2">
                              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Payment Attachment</p>
                              <div className="h-64 rounded-2xl bg-black border border-white/5 overflow-hidden group relative">
                                  <img src={selectedTx.screenshotUrl} className="w-full h-full object-contain" />
                                  <button onClick={() => window.open(selectedTx.screenshotUrl)} className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><ImageIcon size={32}/></button>
                              </div>
                          </div>
                      )}
                      
                      {(() => {
                          const user = users.find(u => u.uid === selectedTx.userId);
                          const dups = checkDuplicateIp(user?.registrationIp, selectedTx.userId);
                          return (
                              <div className="bg-[#11161D] p-5 rounded-2xl border border-red-500/20">
                                  <h4 className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-3 flex items-center gap-2"><ShieldAlert size={14}/> Security Scan</h4>
                                  <div className="grid grid-cols-2 gap-4">
                                      <div className="text-[10px] font-bold text-gray-500 uppercase">Registered IP: <span className="text-white ml-2">{user?.registrationIp || 'N/A'}</span></div>
                                      <div className="text-[10px] font-bold text-gray-500 uppercase">Cloned Accounts: <span className={dups > 0 ? 'text-red-500 ml-2' : 'text-green-500 ml-2'}>{dups} Accounts</span></div>
                                      <div className="text-[10px] font-bold text-gray-500 uppercase">Lifetime Deposit: <span className="text-green-500 ml-2">${user?.totalDeposited || 0}</span></div>
                                      <div className="text-[10px] font-bold text-gray-500 uppercase">Lifetime Withdraw: <span className="text-white ml-2">${user?.totalWithdrawn || 0}</span></div>
                                  </div>
                              </div>
                          );
                      })()}
                  </div>
                  <div className="p-6 bg-[#0B1222] border-t border-[#1C2433] grid grid-cols-2 gap-3">
                      <button onClick={() => handleTxAction(selectedTx, 'REJECTED')} className="py-4 bg-red-500/10 text-red-500 border border-red-500/20 rounded-2xl font-black text-xs uppercase hover:bg-red-500 hover:text-white transition-all">Decline Request</button>
                      <button onClick={() => handleTxAction(selectedTx, 'COMPLETED')} className="py-4 bg-[#00C076] text-white rounded-2xl font-black text-xs uppercase shadow-lg shadow-green-900/20 hover:bg-[#009963] transition-all">Accept & Credit</button>
                  </div>
              </div>
          </div>
      )}

      {/* SUPPORT CONVERSATION */}
      {selectedChat && (
          <div className="fixed inset-0 z-[1050] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 animate-in slide-in-from-right">
              <div className="bg-[#0B1222] w-full max-w-2xl h-[85vh] rounded-[2.5rem] border border-[#1C2433] shadow-2xl flex flex-col overflow-hidden">
                  <div className="p-6 border-b border-[#1C2433] flex justify-between items-center bg-[#0B1222]">
                      <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-[#315CFD]/10 rounded-xl flex items-center justify-center text-[#315CFD]"><User size={20}/></div>
                          <div><h3 className="text-lg font-black uppercase tracking-tight">{selectedChat.userName}</h3><p className="text-[10px] font-bold text-green-500 uppercase">Active Thread</p></div>
                      </div>
                      <button onClick={() => setSelectedChat(null)} className="p-2 bg-[#161F32] rounded-xl text-gray-500 hover:text-white"><X/></button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar bg-[#06090F]">
                      {selectedChat.messages.map((m, i) => (
                          <div key={i} className={`flex ${m.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium ${m.sender === 'admin' ? 'bg-[#315CFD] text-white rounded-tr-none' : 'bg-[#161F32] text-gray-300 rounded-tl-none border border-white/5'}`}>
                                  {m.text}
                                  <p className="text-[8px] opacity-50 mt-1 text-right">{new Date(m.timestamp).toLocaleTimeString()}</p>
                              </div>
                          </div>
                      ))}
                  </div>
                  <div className="p-5 bg-[#0B1222] border-t border-[#1C2433] flex items-center gap-3">
                      <input value={adminReply} onChange={e => setAdminReply(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSendReply()} placeholder="Type reply..." className="flex-1 bg-[#161F32] border border-[#252E3E] p-4 rounded-2xl outline-none focus:border-[#315CFD] font-bold text-sm" />
                      <button onClick={handleSendReply} className="p-4 bg-[#315CFD] text-white rounded-2xl shadow-lg active:scale-90 transition-all"><Send size={20}/></button>
                  </div>
              </div>
          </div>
      )}

      {/* USER MODAL */}
      {selectedUser && (
          <div className="fixed inset-0 z-[1000] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
              <div className="bg-[#0B1222] w-full max-w-md rounded-[2.5rem] border border-[#1C2433] shadow-2xl relative overflow-hidden flex flex-col p-8">
                  <div className="flex justify-between items-start mb-8">
                    <div className="w-20 h-20 rounded-3xl bg-[#161F32] overflow-hidden border-2 border-[#315CFD]">
                        {selectedUser.avatarUrl ? <img src={selectedUser.avatarUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[#315CFD]"><User size={40}/></div>}
                    </div>
                    <button onClick={() => setSelectedUser(null)} className="p-2 text-gray-500 hover:text-white"><X/></button>
                  </div>
                  <h3 className="text-2xl font-black text-white mb-1">{selectedUser.username}</h3>
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-widest font-mono mb-8">{selectedUser.email}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="bg-[#161F32] p-4 rounded-2xl border border-white/5"><p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Balance</p><p className="text-xl font-black text-[#00C076]">${selectedUser.realBalance.toLocaleString()}</p></div>
                      <div className="bg-[#161F32] p-4 rounded-2xl border border-white/5"><p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Status</p><p className={`text-xl font-black ${selectedUser.isBlocked ? 'text-red-500' : 'text-green-500'}`}>{selectedUser.isBlocked ? 'Blocked' : 'Active'}</p></div>
                  </div>

                  <div className="flex gap-3">
                      <button onClick={() => { setEditingBalanceUser(selectedUser); setNewBalanceValue(selectedUser.realBalance.toString()); }} className="flex-1 py-4 bg-[#315CFD] text-white rounded-2xl font-black text-xs uppercase flex items-center justify-center gap-2"><Edit2 size={16}/> Edit Balance</button>
                      <button onClick={async () => { await updateDoc(doc(db, "users", selectedUser.uid), { isBlocked: !selectedUser.isBlocked }); setSelectedUser(null); }} className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase flex items-center justify-center gap-2 ${selectedUser.isBlocked ? 'bg-[#00C076] text-white' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>{selectedUser.isBlocked ? <CheckCircle2 size={16}/> : <Ban size={16}/>} {selectedUser.isBlocked ? 'Unblock' : 'Block'}</button>
                  </div>
              </div>
          </div>
      )}

      {editingBalanceUser && (
          <div className="fixed inset-0 z-[1200] bg-black/90 flex items-center justify-center p-6">
              <div className="bg-[#0B1222] w-full max-w-xs rounded-3xl p-8 border border-[#1C2433] shadow-2xl text-center">
                  <h3 className="text-xl font-black mb-6 uppercase tracking-tight text-[#315CFD]">Modify Balance</h3>
                  <input value={newBalanceValue} onChange={e => setNewBalanceValue(e.target.value)} type="number" className="w-full bg-[#161F32] border border-[#252E3E] p-4 rounded-xl text-center font-black text-2xl outline-none focus:border-[#315CFD] text-white mb-6" />
                  <div className="flex flex-col gap-2"><button onClick={handleUpdateBalance} className="w-full py-4 bg-[#00C076] text-white rounded-xl font-black uppercase text-xs shadow-lg">Apply Changes</button><button onClick={() => setEditingBalanceUser(null)} className="py-3 text-gray-500 uppercase text-[10px] font-bold">Cancel</button></div>
              </div>
          </div>
      )}

    </div>
  );
};

const NavItem = ({ active, onClick, icon, label, badge }: any) => (
    <button onClick={onClick} className={`w-full flex items-center justify-between px-4 py-4 rounded-xl transition-all active:scale-95 ${active ? 'bg-[#315CFD] text-white shadow-lg' : 'text-gray-500 hover:bg-white/5'}`}>
        <div className="flex items-center space-x-4">{icon}<span className="text-[10px] font-black uppercase tracking-widest">{label}</span></div>
        {badge > 0 && <span className="bg-red-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full shadow-lg">{badge}</span>}
    </button>
);

const StatsCard = ({ label, value, color, icon }: any) => {
    const colors: any = { blue: 'text-[#315CFD]', yellow: 'text-yellow-500', green: 'text-[#00C076]' };
    return (
        <div className={`p-5 rounded-3xl border border-[#1C2433] bg-[#0B1222] flex flex-col justify-between h-28 hover:border-gray-700 transition-all shadow-lg`}>
            <div className={`flex justify-between items-start ${colors[color]}`}><p className="text-2xl font-black text-white tracking-tighter truncate">{value}</p><div className="p-2 bg-white/5 rounded-lg">{icon}</div></div>
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-600 truncate">{label}</p>
        </div>
    );
};

const DetailBox = ({ label, val, highlight }: any) => (
    <div className="bg-[#161F32] p-4 rounded-xl border border-white/5 text-center">
        <p className="text-[8px] font-black text-gray-600 uppercase mb-1 tracking-widest">{label}</p>
        <p className={`text-xs font-bold truncate ${highlight ? 'text-[#315CFD]' : 'text-white'}`}>{val}</p>
    </div>
);

const EmptyState = ({ icon, label }: any) => (
    <div className="py-20 text-center opacity-20 flex flex-col items-center justify-center">{icon}<p className="font-black uppercase tracking-[0.3em] mt-4 text-xs">{label}</p></div>
);

export default AdminPanelOverlay;
