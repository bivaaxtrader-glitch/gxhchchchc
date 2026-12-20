
import React from 'react';
import { X, ArrowLeft, Calendar, Flame, Clock, Globe, Info } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const MOCK_NEWS = [
  { id: 1, time: '18:30', currency: 'USD', event: 'Initial Jobless Claims', impact: 'HIGH', forecast: '215K', previous: '212K' },
  { id: 2, time: '19:45', currency: 'EUR', event: 'Main Refinancing Rate', impact: 'HIGH', forecast: '4.50%', previous: '4.50%' },
  { id: 3, time: '21:00', currency: 'GBP', event: 'BOE Gov Bailey Speaks', impact: 'MEDIUM', forecast: '-', previous: '-' },
  { id: 4, time: '22:30', currency: 'USD', event: 'Natural Gas Storage', impact: 'MEDIUM', forecast: '-32B', previous: '-40B' },
  { id: 5, time: '01:00', currency: 'JPY', event: 'Tokyo Core CPI (YoY)', impact: 'HIGH', forecast: '2.1%', previous: '2.0%' },
];

const EconomicCalendarOverlay: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[500] bg-main flex flex-col animate-in slide-in-from-right duration-300 text-txt">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-card sticky top-0 z-10 shadow-sm">
        <div className="flex items-center space-x-3">
          <button onClick={onClose} className="p-2 hover:bg-hover rounded-full">
            <ArrowLeft size={24} className="text-muted hover:text-txt" />
          </button>
          <div>
            <h2 className="text-xl font-black text-txt tracking-tight uppercase">Market News</h2>
            <div className="flex items-center text-[10px] font-bold text-blue-500 uppercase tracking-widest">
              <Calendar size={10} className="mr-1" />
              Economic Calendar
            </div>
          </div>
        </div>
        <button onClick={onClose} className="p-2 text-muted hover:text-txt"><X size={24} /></button>
      </div>

      <div className="flex-1 overflow-y-auto bg-main p-5">
         <div className="bg-blue-600 rounded-3xl p-6 text-white mb-6 shadow-xl relative overflow-hidden">
            <div className="relative z-10">
               <h3 className="text-lg font-black mb-2">High Volatility Alert</h3>
               <p className="text-xs opacity-90 leading-relaxed">
                  Today's USD Jobless Claims and EUR Interest Rate decisions are expected to create significant movement. Trade with caution.
               </p>
            </div>
            <Flame size={80} className="absolute -bottom-4 -right-4 text-white/10" />
         </div>

         <div className="space-y-4">
            <h3 className="text-[11px] font-black text-muted uppercase tracking-widest px-2">Scheduled Events (UTC)</h3>
            
            {MOCK_NEWS.map((item) => (
              <div key={item.id} className="bg-card p-5 rounded-[2rem] border border-border shadow-sm flex items-center justify-between group hover:border-[#315CFD]/30 transition-all">
                 <div className="flex items-center space-x-4">
                    <div className="bg-hover p-3 rounded-2xl flex flex-col items-center min-w-[55px] border border-border">
                       <span className="text-xs font-black text-txt">{item.time}</span>
                       <span className="text-[9px] font-bold text-muted uppercase">{item.currency}</span>
                    </div>
                    <div>
                       <h4 className="text-sm font-bold text-txt leading-tight mb-1">{item.event}</h4>
                       <div className="flex items-center space-x-2">
                          <div className="flex space-x-0.5">
                             <Flame size={10} className={item.impact === 'HIGH' ? 'text-orange-500' : 'text-gray-400'} fill="currentColor" />
                             <Flame size={10} className={item.impact === 'HIGH' ? 'text-orange-500' : item.impact === 'MEDIUM' ? 'text-orange-300' : 'text-gray-400'} fill="currentColor" />
                             <Flame size={10} className={item.impact === 'HIGH' ? 'text-orange-500' : 'text-gray-400'} fill="currentColor" />
                          </div>
                          <span className="text-[9px] font-bold text-muted uppercase tracking-tighter">{item.impact} Impact</span>
                       </div>
                    </div>
                 </div>

                 <div className="text-right">
                    <div className="flex space-x-3">
                       <div>
                          <p className="text-[9px] font-bold text-muted uppercase">Forecast</p>
                          <p className="text-xs font-black text-txt">{item.forecast}</p>
                       </div>
                       <div>
                          <p className="text-[9px] font-bold text-muted uppercase">Prev</p>
                          <p className="text-xs font-black text-txt">{item.previous}</p>
                       </div>
                    </div>
                 </div>
              </div>
            ))}
         </div>

         <div className="mt-8 bg-card rounded-3xl p-5 border border-border flex items-start space-x-4">
            <div className="p-2 bg-hover rounded-xl text-muted">
               <Info size={20} />
            </div>
            <div>
               <p className="text-xs text-muted leading-relaxed">
                  Economic news can cause unpredictable price swings. Many pro traders avoid opening positions 5 minutes before and after high-impact events.
               </p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default EconomicCalendarOverlay;
