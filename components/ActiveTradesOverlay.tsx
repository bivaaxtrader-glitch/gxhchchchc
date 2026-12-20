
import React, { useState, useEffect, useMemo } from 'react';
import { X, ArrowUp, ArrowDown, ChevronDown, ChevronUp, Clock, Info } from 'lucide-react';
import { Trade, Asset } from '../types';
import FlagIcon from './FlagIcon';
import { getDeterministicPrice } from '../marketEngine';
import { ASSETS } from '../constants';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  trades: Trade[];
  currentAsset?: Asset;
  currentPrice?: number;
}

const ActiveTradesOverlay: React.FC<Props> = ({ isOpen, onClose, trades, currentAsset, currentPrice: mainChartPrice }) => {
  const [now, setNow] = useState(Date.now());
  const [expandedTradeId, setExpandedTradeId] = useState<string | null>(null);

  // Use Memo for instant reactivity
  const activeTrades = useMemo(() => {
      return trades
        .filter(t => t.status === 'OPEN')
        .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }, [trades]);

  // High-frequency update loop to ensure timer and visual P/L are smooth
  useEffect(() => {
    if (!isOpen) return;
    
    let animationFrameId: number;
    const update = () => {
      setNow(Date.now());
      animationFrameId = requestAnimationFrame(update);
    };
    
    update();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isOpen]);

  const toggleExpand = (id: string) => {
      setExpandedTradeId(prev => prev === id ? null : id);
  };

  const formatFullDateTime = (ms: number) => {
      if (!ms) return "N/A";
      return new Date(ms).toLocaleString([], { 
          year: 'numeric', month: '2-digit', day: '2-digit',
          hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false 
      }).replace(',', '');
  };

  if (!isOpen) return null;

  const activeCount = activeTrades.length;

  return (
    <div className="fixed inset-0 z-[500] bg-main flex flex-col animate-in slide-in-from-right duration-300 text-txt font-sans">
      
      {/* Header */}
      <div className="px-4 py-4 border-b border-border bg-card sticky top-0 z-20 flex items-center justify-between shadow-sm">
        <div>
            <h2 className="text-xl font-bold text-txt tracking-tight">Portfolio</h2>
            {activeCount > 0 && (
                <div className="inline-flex items-center mt-1 px-2.5 py-0.5 rounded-full bg-[#315CFD] text-white text-[10px] font-bold">
                    Currency pairs <span className="ml-1 bg-white/20 px-1.5 rounded text-white">{activeCount}</span>
                </div>
            )}
        </div>
        <button onClick={onClose} className="p-2 bg-hover hover:bg-border text-muted hover:text-txt rounded-xl transition-all">
          <X size={20} />
        </button>
      </div>

      {/* Trades List */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-main">
        {activeTrades.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4 opacity-50">
            <div className="w-20 h-20 bg-card rounded-full flex items-center justify-center border border-border">
                <Clock size={32} className="text-muted" />
            </div>
            <div>
                <h3 className="text-lg font-bold text-txt">No open trades</h3>
                <p className="text-xs text-muted mt-1 max-w-[200px] mx-auto">Open a position to see it in your portfolio.</p>
            </div>
          </div>
        ) : (
            <div className="divide-y divide-border">
            {activeTrades.map((trade) => {
               const assetObj = ASSETS.find(a => a.name === trade.asset);
               
               // SMART PRICE LOGIC:
               // If this trade matches the main chart's asset, use the synced visual price (with drift).
               // Otherwise, calculate the raw algorithmic price (background trade).
               let currentPrice = trade.entryPrice || 0;
               
               if (currentAsset && assetObj && currentAsset.id === assetObj.id && mainChartPrice !== undefined) {
                   currentPrice = mainChartPrice;
               } else if (assetObj) {
                   currentPrice = getDeterministicPrice(assetObj, now);
               }
               
               // Logic
               const isHigher = trade.type === 'HIGHER';
               const isWinning = isHigher ? currentPrice > (trade.entryPrice || 0) : currentPrice < (trade.entryPrice || 0);
               
               const rate = trade.currencyRate || 1;
               const invest = (trade.amount || 0) * rate;
               const symbol = trade.currencySymbol || '$';
               
               // Clean display amount
               const isClean = Math.abs(invest - Math.round(invest)) < 0.01;
               const displayInvest = isClean ? Math.round(invest).toLocaleString() : invest.toFixed(2);

               // Profit Calculation
               const profitPercent = assetObj ? assetObj.profitability : 85;
               
               // Net Profit Display (Payout - Invest if win, -Invest if loss)
               // This dynamic display ensures the user sees GREEN if currently winning on chart
               const potentialNetProfit = isWinning ? (invest * (profitPercent / 100)) : -invest;
               
               // Clean Profit Display
               const isProfitClean = Math.abs(potentialNetProfit - Math.round(potentialNetProfit)) < 0.01;
               const displayProfit = isProfitClean ? Math.round(potentialNetProfit).toLocaleString() : (potentialNetProfit || 0).toFixed(2);

               const plColor = isWinning ? 'text-[#0FAF59]' : 'text-[#FF4B4B]';
               const displayPL = `${isWinning ? '+' : ''}${symbol}${displayProfit}`;

               // Timer
               const remaining = Math.max(0, (trade.expiry || 0) - now);
               const mins = Math.floor(remaining / 60000);
               const secs = Math.floor((remaining % 60000) / 1000);
               const timerStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
               
               const isExpanded = expandedTradeId === trade.id;

               return (
                <div key={trade.id} className="bg-card hover:bg-hover transition-colors">
                    {/* Collapsed View */}
                    <div 
                        className="px-4 py-4 cursor-pointer flex justify-between items-center"
                        onClick={() => toggleExpand(trade.id)}
                    >
                        {/* Left: Asset & Timer */}
                        <div className="flex items-center space-x-3">
                            <FlagIcon symbol={assetObj?.symbol || 'UN/UN'} size="md" />
                            <div>
                                <div className="flex items-center space-x-2">
                                    <span className="text-sm font-bold text-txt">{trade.asset}</span>
                                    <span className={`text-[10px] ${remaining < 10000 ? 'text-red-500 animate-pulse' : 'text-muted'}`}>
                                        {timerStr}
                                    </span>
                                </div>
                                <div className="flex items-center mt-0.5 space-x-1.5">
                                    <span className={`text-[10px] font-bold ${isHigher ? 'text-[#0FAF59]' : 'text-[#FF4B4B]'}`}>
                                        {isHigher ? <ArrowUp size={10} strokeWidth={3} /> : <ArrowDown size={10} strokeWidth={3} />}
                                    </span>
                                    <span className="text-[10px] font-medium text-muted uppercase">{isHigher ? 'Up' : 'Down'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Right: P/L & Invest */}
                        <div className="text-right">
                            <div className="flex items-center justify-end space-x-2">
                                <span className={`text-sm font-black tracking-tight ${plColor}`}>
                                    {displayPL}
                                </span>
                                {isExpanded ? <ChevronUp size={14} className="text-muted"/> : <ChevronDown size={14} className="text-muted"/>}
                            </div>
                            <div className="flex items-center justify-end space-x-1 mt-0.5">
                                <span className="text-[10px] text-muted font-medium">Inv:</span>
                                <span className="text-[10px] text-txt font-bold">{symbol}{displayInvest}</span>
                                <span className={`text-[10px] font-bold ${isHigher ? 'text-[#0FAF59]' : 'text-[#FF4B4B]'}`}>
                                    {isHigher ? '↗' : '↘'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Expanded Details View */}
                    {isExpanded && (
                        <div className="px-4 pb-4 pt-0 animate-in slide-in-from-top-2 duration-200">
                            <div className="bg-hover/50 rounded-xl p-4 border border-border">
                                <div className="space-y-3">
                                    <DetailRow label="Open time" value={formatFullDateTime(trade.timestamp)} />
                                    <DetailRow label="Close time" value={formatFullDateTime(trade.expiry)} />
                                    <DetailRow label="Duration" value={`${Math.floor(((trade.expiry || 0) - (trade.timestamp || 0))/1000)} sec`} />
                                    <div className="h-px bg-border my-2" />
                                    <DetailRow label="Opening price" value={(trade.entryPrice || 0).toFixed(6)} />
                                    <DetailRow label="Current price" value={(currentPrice || 0).toFixed(6)} highlight={isWinning ? '#0FAF59' : '#FF4B4B'} />
                                    <div className="h-px bg-border my-2" />
                                    <div className="flex justify-between items-start">
                                        <span className="text-[11px] text-muted">Order ID</span>
                                        <span className="text-[10px] text-muted/70 font-mono text-right max-w-[150px] break-all">{trade.id}</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-2">
                                        <span className="text-[11px] text-muted">Projected Net P/L</span>
                                        <span className={`text-sm font-black ${plColor}`}>{displayPL}</span>
                                    </div>
                                </div>
                                
                                {/* Info message instead of Sell button */}
                                <div className="mt-4 p-3 bg-card rounded-lg border border-border flex items-center justify-center space-x-2">
                                    <Info size={14} className="text-muted" />
                                    <span className="text-[10px] text-muted font-bold uppercase tracking-wider">Trade Locked Until Expiry</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
               );
            })}
            </div>
        )}
      </div>
    </div>
  );
};

const DetailRow = ({ label, value, highlight }: { label: string, value: string, highlight?: string }) => (
    <div className="flex justify-between items-center">
        <span className="text-[11px] text-muted">{label}</span>
        <span className={`text-[11px] font-bold font-mono ${!highlight ? 'text-txt' : ''}`} style={highlight ? { color: highlight } : {}}>{value}</span>
    </div>
);

export default ActiveTradesOverlay;
