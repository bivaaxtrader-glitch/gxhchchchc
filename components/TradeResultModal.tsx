
import React, { useEffect, useState } from 'react';
import { X, Trophy, Check, Diamond } from 'lucide-react';
import { Trade } from '../types';
import { ASSETS } from '../constants';

interface Props {
  trade: Trade | null;
  onClose: () => void;
  currencySymbol: string;
}

const TradeResultModal: React.FC<Props> = ({ trade, onClose, currencySymbol }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (trade) {
      setVisible(true);
      // Auto close after 3 seconds for a snappier feel
      const timer = setTimeout(() => {
        handleClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [trade]);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300); // Fast exit animation
  };

  if (!trade) return null;

  const isWin = trade.status === 'WON';
  const rate = trade.currencyRate || 1; // Use the exchange rate stored in trade
  
  // Find Asset for Profit Percentage Logic
  const assetObj = ASSETS.find(a => a.name === trade.asset);
  
  // PROFIT CALCULATION LOGIC:
  // User requested: "Win 37... show based on market percentage"
  // If invest 20, market 85%, Profit is 17. Total Payout 37.
  // We show TOTAL PAYOUT (e.g. +37) for wins, and 0 for losses.
  
  let totalPayout = 0;
  if (isWin) {
      // Calculate Total Payout (Investment + Profit)
      const profitPercent = assetObj ? assetObj.profitability : 85; 
      // Formula: Invest + (Invest * %)
      totalPayout = trade.amount + (trade.amount * (profitPercent / 100));
  }
  
  // Convert to Display Currency
  const displayValue = totalPayout * rate;
  
  // Dynamic Styles
  const borderColor = isWin ? 'border-[#00B589]' : 'border-[#FF4B4B]';
  const glowColor = isWin ? 'shadow-[0_0_20px_rgba(0,181,137,0.4)]' : 'shadow-[0_0_20px_rgba(255,75,75,0.2)]';
  const textColor = isWin ? 'text-[#00B589]' : 'text-[#FF4B4B]';
  const iconBg = isWin ? 'bg-[#00B589]' : 'bg-[#FF4B4B]';

  // Format currency
  const formattedAmount = `${isWin ? '+' : ''}${currencySymbol}${Math.floor(displayValue)}`;

  return (
    <div 
        className={`fixed top-20 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none transition-all duration-500 ease-out transform ${visible ? 'translate-y-0 opacity-100 scale-100' : '-translate-y-10 opacity-0 scale-90'}`}
    >
      <div className={`
        flex items-center gap-3 px-1.5 py-1.5 pr-4 rounded-xl border-l-4 backdrop-blur-md bg-[#0B1222]/95 
        ${borderColor} ${glowColor} ring-1 ring-white/10 pointer-events-auto shadow-2xl min-w-[180px]
      `}>
        
        {/* Asset Icon */}
        <div className="w-10 h-10 rounded-lg bg-[#161F32] flex items-center justify-center border border-[#252E3E]">
            <Diamond size={18} className="text-[#315CFD]" fill="currentColor" />
        </div>

        {/* Amount */}
        <div className="flex flex-col flex-1 mr-2">
            <span className={`text-lg font-black tabular-nums tracking-tight leading-none ${textColor}`}>
                {formattedAmount}
            </span>
        </div>

        {/* Status Box (The Checkmark) */}
        <div className={`
            w-8 h-8 rounded-lg flex items-center justify-center shrink-0 
            ${iconBg} shadow-lg
        `}>
            {isWin ? <Check size={18} className="text-white" strokeWidth={4} /> : <X size={18} className="text-white" strokeWidth={4} />}
        </div>

      </div>
    </div>
  );
};

export default TradeResultModal;
