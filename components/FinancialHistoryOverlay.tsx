
import React, { useState, useEffect, useMemo } from 'react';
import { X, ArrowLeft, FileText, Wallet, ArrowUpCircle, ArrowDownCircle, Search, Loader2, RotateCcw, AlertTriangle } from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot, doc, runTransaction, increment } from 'firebase/firestore';
import { FinancialTransaction } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const FinancialHistoryOverlay: React.FC<Props> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'ALL' | 'DEPOSIT' | 'WITHDRAWAL'>('ALL');
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [cancelingId, setCancelingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !auth.currentUser) return;

    const q = query(
      collection(db, "transactions"),
      where("userId", "==", auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FinancialTransaction));
      txs.sort((a, b) => b.timestamp - a.timestamp);
      setTransactions(txs);
      setLoading(false);
    }, (error) => {
      console.error("History fetch error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isOpen]);

  const filteredList = useMemo(() => {
      return transactions.filter(tx => {
        const matchesTab = activeTab === 'ALL' || tx.type === activeTab;
        const matchesSearch = tx.method.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             (tx.transactionId || '').toLowerCase().includes(searchTerm.toLowerCase());
        return matchesTab && matchesSearch;
      });
  }, [transactions, activeTab, searchTerm]);

  const handleCancelWithdrawal = async (tx: FinancialTransaction) => {
      if (tx.status !== 'PENDING' || tx.type !== 'WITHDRAWAL' || !auth.currentUser) return;
      
      const symbol = tx.currency === 'USD' ? '$' : '৳';
      const confirmMsg = `আপনি কি নিশ্চিত যে আপনি এই উইথড্র রিকোয়েস্টটি ক্যানসেল করতে চান?\n\nপরিমাণ: ${symbol}${tx.amount}\n\nক্যানসেল করার সাথে সাথে টাকা আপনার একাউন্টে ফেরত চলে আসবে।`;
      
      if (!confirm(confirmMsg)) return;
      
      setCancelingId(tx.id);
      try {
          const userRef = doc(db, "users", auth.currentUser.uid);
          const txRef = doc(db, "transactions", tx.id);

          await runTransaction(db, async (transaction) => {
              const txSnap = await transaction.get(txRef);
              if (!txSnap.exists()) throw new Error("Transaction not found.");
              
              const txData = txSnap.data();
              if (txData.status !== 'PENDING') throw new Error("Transaction is no longer pending.");

              // Calculate refund amount in USD (internal balance is always USD)
              let refundAmountUSD = txData.usdAmount;
              if (refundAmountUSD === undefined || refundAmountUSD === null) {
                  const rate = txData.currency === 'BDT' ? 120.5 : 1.0;
                  refundAmountUSD = txData.amount / rate;
              }

              // 1. Update Transaction Status
              transaction.update(txRef, { 
                  status: 'REJECTED', 
                  cancellationNote: 'User self-canceled request',
                  canceledAt: Date.now()
              });
              
              // 2. Refund User Balance
              transaction.update(userRef, { 
                  realBalance: increment(refundAmountUSD) 
              });
          });

          alert("সফল হয়েছে! আপনার উইথড্র রিকোয়েস্টটি ক্যানসেল করা হয়েছে এবং টাকা একাউন্টে রিফান্ড করা হয়েছে।");
      } catch (e: any) {
          console.error("Cancel Error:", e);
          alert("Error: " + (e.message || "Failed to cancel."));
      } finally {
          setCancelingId(null);
      }
  };

  if (!isOpen) return null;

  const getDateTime = (ts: number) => {
    const dateObj = new Date(ts);
    const date = dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const time = dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    return { date, time };
  };

  return (
    <div className="fixed inset-0 z-[500] bg-[#02050A] flex flex-col animate-in slide-in-from-right duration-300 text-white font-sans">
      <div className="px-5 py-4 flex items-center justify-between border-b border-[#1C2433] bg-[#0B1222] sticky top-0 z-30 shadow-xl">
        <div className="flex items-center space-x-4">
          <button onClick={onClose} className="p-2 hover:bg-[#161F32] rounded-full transition-all active:scale-90">
            <ArrowLeft size={22} className="text-gray-400 hover:text-white" />
          </button>
          <div>
            <h2 className="text-lg font-black text-white uppercase tracking-tight">Finances</h2>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">History</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 text-gray-400 hover:bg-red-500/10 hover:text-red-500 rounded-full transition-colors">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-[#06090F] no-scrollbar">
        <div className="px-5 py-4 flex flex-col space-y-4 bg-[#0B1222]/50 sticky top-0 z-20 backdrop-blur-md border-b border-[#1C2433]">
            <div className="flex bg-[#161F32] p-1 rounded-xl border border-[#252E3E]">
                {(['ALL', 'DEPOSIT', 'WITHDRAWAL'] as const).map((tab) => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                    activeTab === tab ? 'bg-[#315CFD] text-white' : 'text-gray-500 hover:text-gray-300'
                    }`}
                >
                    {tab}
                </button>
                ))}
            </div>
            <div className="relative">
                <Search className="absolute left-3 top-2.5 text-gray-500" size={16} />
                <input 
                    type="text"
                    placeholder="Search Transaction ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-[#161F32] border border-[#252E3E] rounded-xl py-2.5 pl-10 pr-4 text-xs font-bold text-white outline-none focus:border-[#315CFD]"
                />
            </div>
        </div>

        <div className="p-5 space-y-4 pb-24">
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20"><Loader2 className="animate-spin text-[#315CFD]" size={32} /></div>
            ) : filteredList.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 opacity-30 text-center">
                    <FileText size={48} className="mx-auto mb-4" />
                    <p className="text-sm font-bold uppercase tracking-widest">No Transaction Records</p>
                </div>
            ) : (
                filteredList.map((tx) => {
                    const isDeposit = tx.type === 'DEPOSIT';
                    const isPending = tx.status === 'PENDING';
                    const symbol = tx.currency === 'USD' ? '$' : '৳';
                    const { date, time } = getDateTime(tx.timestamp);

                    return (
                        <div key={tx.id} className={`bg-[#11161D] rounded-[1.5rem] border transition-all ${isPending ? 'border-yellow-500/30' : 'border-[#252E3E] hover:border-[#315CFD]/30'}`}>
                            <div className="p-5 flex justify-between items-center border-b border-white/5 bg-[#161F32]/30">
                                <div className="flex items-center space-x-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center p-1.5 shadow-lg ${isDeposit ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                        {isDeposit ? <ArrowDownCircle size={20} /> : <ArrowUpCircle size={20} />}
                                    </div>
                                    <div><h4 className="font-black text-sm text-white">{tx.method}</h4><p className="text-[10px] text-gray-500 font-bold uppercase">{tx.type}</p></div>
                                </div>
                                <div className="text-right">
                                    <p className={`text-lg font-black ${isDeposit ? 'text-[#00C076]' : 'text-white'}`}>{isDeposit ? '+' : '-'}{symbol}{tx.amount.toLocaleString()}</p>
                                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${tx.status === 'COMPLETED' ? 'bg-[#00C076]/10 text-[#00C076]' : tx.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-red-500/10 text-red-500'}`}>{tx.status}</span>
                                </div>
                            </div>
                            <div className="p-5 bg-[#0B1222]/20">
                                <div className="grid grid-cols-2 gap-y-3">
                                    <div className="flex flex-col"><span className="text-[9px] text-gray-600 font-bold uppercase">Transaction ID</span><span className="text-[11px] font-bold text-gray-300 truncate">{tx.transactionId || tx.id}</span></div>
                                    <div className="flex flex-col items-end"><span className="text-[9px] text-gray-600 font-bold uppercase">Time</span><span className="text-[11px] font-bold text-gray-300">{date} {time}</span></div>
                                </div>
                                
                                {isPending && !isDeposit && (
                                    <div className="mt-6 p-4 bg-yellow-500/5 rounded-2xl border border-yellow-500/10">
                                        <div className="flex items-center space-x-2 text-yellow-500 mb-3">
                                            <AlertTriangle size={14} />
                                            <span className="text-[10px] font-black uppercase">Action Needed</span>
                                        </div>
                                        <button 
                                            onClick={() => handleCancelWithdrawal(tx)}
                                            disabled={cancelingId === tx.id}
                                            className="w-full py-3.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-[11px] font-black uppercase tracking-widest transition-all shadow-lg shadow-red-900/20 flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50"
                                        >
                                            {cancelingId === tx.id ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={16} />}
                                            <span>Cancel Request & Refund</span>
                                        </button>
                                        <p className="text-[8px] text-gray-600 text-center mt-2 font-bold uppercase">Refund will be credited instantly to live balance</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })
            )}
        </div>
      </div>
    </div>
  );
};

export default FinancialHistoryOverlay;
