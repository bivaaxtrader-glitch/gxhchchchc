
import React from 'react';
import { X, ArrowLeft, Compass, TrendingUp, BarChart2, Activity, Zap, Check } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const STRATEGIES = [
  {
    id: 1,
    name: 'RSI Reversal',
    desc: 'Best for ranging markets. Buys when RSI < 30, Sells when RSI > 70.',
    winRate: 78,
    difficulty: 'Easy',
    indicators: ['RSI (14)'],
    color: 'bg-purple-500'
  },
  {
    id: 2,
    name: 'Bollinger Breakout',
    desc: 'Catch big moves when candles break the upper or lower bands.',
    winRate: 82,
    difficulty: 'Medium',
    indicators: ['Bollinger Bands (20, 2)'],
    color: 'bg-orange-500'
  },
  {
    id: 3,
    name: 'MACD Crossover',
    desc: 'Classic trend following. Enter when MACD line crosses Signal line.',
    winRate: 75,
    difficulty: 'Medium',
    indicators: ['MACD (12, 26, 9)'],
    color: 'bg-green-500'
  },
  {
    id: 4,
    name: 'SMA Trend Rider',
    desc: 'Trade with the trend. Only buy if price > SMA 50.',
    winRate: 85,
    difficulty: 'Hard',
    indicators: ['SMA (50)', 'SMA (20)'],
    color: 'bg-blue-500'
  }
];

const StrategiesOverlay: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[500] bg-main flex flex-col animate-in slide-in-from-right duration-300 text-txt">
      <div className="px-5 py-4 flex items-center justify-between border-b border-border bg-card sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <button onClick={onClose} className="p-2 hover:bg-hover rounded-full transition-colors">
            <ArrowLeft size={22} className="text-muted hover:text-txt" />
          </button>
          <h2 className="text-xl font-bold text-txt">Pro Strategies</h2>
        </div>
        <button onClick={onClose} className="p-2 text-muted hover:bg-hover rounded-full transition-colors">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar bg-main p-5 space-y-4">
        <div className="bg-card rounded-[2rem] p-6 text-center mb-6 border border-border">
           <Compass size={40} className="text-[#315CFD] mx-auto mb-3" />
           <h3 className="text-txt font-black text-lg mb-1">Pick a Winning Strategy</h3>
           <p className="text-muted text-xs max-w-xs mx-auto">
              Professional traders don't guess. They follow a system. Select a strategy below to learn how it works.
           </p>
        </div>

        {STRATEGIES.map(strat => (
          <div key={strat.id} className="bg-card rounded-[2rem] border border-border shadow-sm overflow-hidden hover:border-[#315CFD]/40 transition-all group">
             <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                   <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${strat.color}`}>
                         <Activity size={24} />
                      </div>
                      <div>
                         <h3 className="text-lg font-black text-txt">{strat.name}</h3>
                         <div className="flex items-center space-x-2 mt-1">
                            {strat.indicators.map(ind => (
                               <span key={ind} className="bg-hover text-muted px-2 py-0.5 rounded text-[9px] font-bold uppercase border border-border">{ind}</span>
                            ))}
                         </div>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-[10px] font-black text-muted uppercase tracking-widest">Win Rate</p>
                      <p className="text-lg font-black text-green-500">{strat.winRate}%</p>
                   </div>
                </div>

                <p className="text-xs text-muted leading-relaxed mb-6">
                   {strat.desc}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                   <div className="flex items-center space-x-2">
                      <BarChart2 size={16} className="text-muted" />
                      <span className="text-[10px] font-black text-muted uppercase tracking-widest">{strat.difficulty} Difficulty</span>
                   </div>
                   <button className="flex items-center space-x-2 bg-hover hover:bg-[#315CFD] text-muted hover:text-white px-5 py-2.5 rounded-xl transition-colors group-hover:bg-[#315CFD] group-hover:text-white">
                      <span className="text-xs font-black uppercase tracking-widest">Apply</span>
                      <Zap size={14} fill="currentColor" />
                   </button>
                </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StrategiesOverlay;
