
import React, { useState, useMemo } from 'react';
import { X, History, Calendar, ArrowUpRight, ArrowDownRight, DollarSign, Target, TrendingUp, Filter, Search } from 'lucide-react';
import { Trade } from '../types';
import FlagIcon from './FlagIcon';
import TradeDetailsModal from './TradeDetailsModal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  trades: Trade[];
}

const TradeHistory: React.FC<Props> = ({ isOpen, onClose, trades }) => {
  const [accountFilter, setAccountFilter] = useState<'REAL' | 'DEMO'>('DEMO');
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // --- FILTER & SORT LOGIC ---
  const filteredTrades = useMemo(() => {
      return trades
        .filter(t => t.status !== 'OPEN') // Only closed trades
        .filter(t => t.accountType === accountFilter) // Filter by account
        .filter(t => t.asset.toLowerCase().includes(searchTerm.toLowerCase()) || t.id.toLowerCase().includes(searchTerm.toLowerCase()))
        // Prevent duplicate display by ID
        .filter((val, idx, self) => self.findIndex(t => t.id === val.id) === idx)
        .sort((a, b) => b.expiry - a.expiry); // Newest first
  }, [trades, accountFilter, searchTerm]);

  // --- STATISTICS CALCULATION ---
  const stats = useMemo(() => {
      const total = filteredTrades.length;
      if (total === 0) return { profit: 0, winRate: 0, wins: 0, total: 0, revenue: 0 };
      
      let netProfit = 0;
      let revenue = 0; // Total Payout
      let wins = 0;
      
      filteredTrades.forEach(t => {
          const rate = t.currencyRate || 1;
          const invest = t.amount * rate;
          const payout = t.payout ? (t.payout * rate) : 0;
          
          if (t.status === 'WON') {
              netProfit += (payout - invest);
              revenue += payout;
              wins++;
          } else if (t.status === 'LOST') {
              netProfit -= invest;
          } else if (t.status === 'SOLD') {
              netProfit += (payout - invest);
              revenue += payout;
          }
      });

      return {
          profit: netProfit,
          winRate: Math.round((wins / total) * 100),
          wins,
          total,
          revenue
      };
  }, [filteredTrades]);

  // --- GROUP BY DATE ---
  const groupedTrades = useMemo(() => {
      const groups: Record<string, Trade[]> = {};
      const today = new Date().toLocaleDateString();
      const yesterday = new Date(Date.now() - 86400000).toLocaleDateString();

      filteredTrades.forEach(trade => {
          const dateStr = new Date(trade.expiry).toLocaleDateString();
          let label = dateStr;
          if (dateStr === today) label = 'Today';
          else if (dateStr === yesterday) label = 'Yesterday';
          
          if (!groups[label]) groups[label] = [];
          groups[label].push(trade);
      });
      return groups;
  }, [filteredTrades]);

  if (!isOpen) return null;

  // Helper to format currency
  const currencySymbol = filteredTrades.length > 0 ? (filteredTrades[0].currencySymbol || '$') : '$';
  const formatMoney = (amount: number) => Math.abs(amount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});

  return (
    <div className="fixed inset-0 z-[500] bg-[#02050A] flex flex-col animate-in slide-in-from-right duration-300 text-white font-sans">
      
      {selectedTrade && (
          <TradeDetailsModal trade={selectedTrade} onClose={() => setSelectedTrade(null)} currencySymbol={selectedTrade.currencySymbol || '$'} />
      )}

      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-[#1C2433] bg-[#0B1222] sticky top-0 z-20">
        <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#161F32] rounded-xl text-[#315CFD] border border-[#252E3E]">
                <History size={20} />
            </div>
            <div>
                <h2 className="text-lg font-black tracking-tight text-white uppercase">Operations</h2>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Closed Trades</p>
            </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-[#161F32] text-gray-400 hover:text-white rounded-full transition-colors">
          <X size={22} />
        </button>
      </div>

      {/* Account Switcher */}
      <div className="px-5 pt-4 pb-2 bg-[#02050A] shrink-0">
          <div className="flex bg-[#161F32] p-1 rounded-xl border border-[#252E3E]">
              <button 
                onClick={() => setAccountFilter('DEMO')}
                className={`flex-1 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                    accountFilter === 'DEMO' ? 'bg-[#315CFD] text-white shadow-lg shadow-blue-900/20' : 'text-gray-400 hover:text-white'
                }`}
              >
                  Demo Account
              </button>
              <button 
                onClick={() => setAccountFilter('REAL')}
                className={`flex-1 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                    accountFilter === 'REAL' ? 'bg-[#00C076] text-white shadow-lg shadow-green-900/20' : 'text-gray-400 hover:text-white'
                }`}
              >
                  Real Account
              </button>
          </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-3 px-5 py-3 shrink-0">
          <div className="bg-[#161F32] p-4 rounded-2xl border border-[#252E3E] relative overflow-hidden group">
              <div className="relative z-10">
                  <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-1">
                      <TrendingUp size={10} /> Net Profit
                  </p>
                  <p className={`text-xl font-black font-mono tracking-tight ${stats.profit >= 0 ? 'text-[#00C076]' : 'text-[#FF4B4B]'}`}>
                      {stats.profit >= 0 ? '+' : '-'}{currencySymbol}{formatMoney(stats.profit)}
                  </p>
              </div>
              <div className={`absolute top-0 right-0 p-4 opacity-10 transform translate-x-2 translate-y-2 ${stats.profit >= 0 ? 'text-[#00C076]' : 'text-[#FF4B4B]'}`}>
                  <DollarSign size={60} />
              </div>
          </div>
          <div className="bg-[#161F32] p-4 rounded-2xl border border-[#252E3E] relative overflow-hidden">
              <div className="relative z-10">
                  <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-1">
                      <Target size={10} /> Win Rate
                  </p>
                  <div className="flex items-end gap-2">
                      <p className="text-xl font-black text-[#315CFD] font-mono tracking-tight">{stats.winRate}%</p>
                      <p className="text-[9px] text-gray-400 mb-1 font-bold">{stats.wins}/{stats.total}</p>
                  </div>
              </div>
              {/* Progress Bar */}
              <div className="absolute bottom-0 left-0 w-full h-1 bg-[#0B1222]">
                  <div className="h-full bg-[#315CFD]" style={{ width: `${stats.winRate}%` }}></div>
              </div>
          </div>
      </div>

      {/* Search Bar */}
      <div className="px-5 pb-2">
          <div className="relative">
              <Search className="absolute left-3 top-2.5 text-gray-500" size={14} />
              <input 
                  type="text" 
                  placeholder="Search asset or ID..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-[#161F32] border border-[#252E3E] rounded-xl py-2.5 pl-9 pr-4 text-xs font-bold text-white outline-none focus:border-[#315CFD] placeholder-gray-600"
              />
          </div>
      </div>

      {/* List Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-10 space-y-6 mt-2">
          {Object.keys(groupedTrades).length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[40vh] text-center opacity-50">
                  <div className="w-16 h-16 bg-[#161F32] rounded-2xl flex items-center justify-center mb-4 border border-[#252E3E]">
                      <Calendar size={32} className="text-gray-500" />
                  </div>
                  <p className="text-sm font-bold text-gray-400">No trading history</p>
                  <p className="text-xs text-gray-600 mt-1">Trades will appear here after they close.</p>
              </div>
          ) : (
              Object.keys(groupedTrades).map(dateLabel => (
                  <div key={dateLabel}>
                      <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3 px-1 sticky top-0 bg-[#02050A] py-2 z-10">
                          {dateLabel}
                      </h3>
                      <div className="space-y-2">
                          {groupedTrades[dateLabel].map((trade) => {
                              const isWin = trade.status === 'WON';
                              const isLoss = trade.status === 'LOST';
                              
                              const rate = trade.currencyRate || 1;
                              const invest = trade.amount * rate;
                              const payout = trade.payout ? (trade.payout * rate) : 0;
                              const profit = payout - invest;
                              const symbol = trade.currencySymbol || '$';

                              const isHigh = trade.type === 'HIGHER';

                              return (
                                  <div 
                                    key={trade.id} 
                                    onClick={() => setSelectedTrade(trade)}
                                    className="bg-[#161F32] rounded-xl p-3 border border-[#252E3E] hover:border-[#315CFD]/50 transition-all cursor-pointer group relative overflow-hidden flex justify-between items-center"
                                  >
                                      {/* Colored Border Left */}
                                      <div className={`absolute left-0 top-0 bottom-0 w-1 ${isWin ? 'bg-[#00C076]' : isLoss ? 'bg-[#FF4B4B]' : 'bg-gray-500'}`}></div>

                                      {/* Left: Asset & Time */}
                                      <div className="flex items-center space-x-3 pl-3">
                                          <FlagIcon symbol={trade.asset.includes('BTC') ? 'BT/US' : 'EU/US'} size="sm" />
                                          <div>
                                              <div className="flex items-center gap-1.5">
                                                  <span className="text-xs font-black text-white">{trade.asset}</span>
                                                  <span className={`text-[8px] font-black px-1 rounded uppercase ${isHigh ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                                                      {isHigh ? 'CALL' : 'PUT'}
                                                  </span>
                                              </div>
                                              <div className="flex items-center text-[9px] text-gray-500 font-mono mt-0.5">
                                                  <span>{new Date(trade.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                                  <span className="mx-1">→</span>
                                                  <span>{new Date(trade.expiry).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                              </div>
                                          </div>
                                      </div>

                                      {/* Right: Profit & Invest */}
                                      <div className="text-right">
                                          <p className={`text-sm font-black font-mono tracking-tight ${profit >= 0 ? 'text-[#00C076]' : 'text-[#FF4B4B]'}`}>
                                              {profit >= 0 ? '+' : '-'}{symbol}{formatMoney(profit)}
                                          </p>
                                          <p className="text-[9px] text-gray-500 font-mono">
                                              Inv: {symbol}{Math.floor(invest)}
                                          </p>
                                      </div>
                                  </div>
                              );
                          })}
                      </div>
                  </div>
              ))
          )}
      </div>
    </div>
  );
};

export default TradeHistory;
