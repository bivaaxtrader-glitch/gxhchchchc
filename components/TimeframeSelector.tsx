
import React from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  selected: string;
  onSelect: (tf: string) => void;
}

const TimeframeSelector: React.FC<Props> = ({ isOpen, onClose, selected, onSelect }) => {
  if (!isOpen) return null;

  // Updated list: Removed 30m, 1h, 4h, and 1d as requested
  const timeframes = [
    { label: '5 secs', val: '5s' },
    { label: '10 secs', val: '10s' },
    { label: '15 secs', val: '15s' },
    { label: '30 secs', val: '30s' },
    { label: '1 min', val: '1m' },
    { label: '2 mins', val: '2m' },
    { label: '3 mins', val: '3m' },
    { label: '5 mins', val: '5m' },
    { label: '10 mins', val: '10m' },
    { label: '15 mins', val: '15m' },
  ];

  return (
    <>
      {/* Invisible backdrop to close on click outside */}
      <div className="fixed inset-0 z-[40] bg-transparent" onClick={onClose} />
      
      {/* Popover Box - Binolla Style 2-Column Grid */}
      <div 
        className="absolute top-full mt-2 right-0 z-[50] w-[240px] bg-[#1E2329] rounded-lg shadow-[0_10px_30px_rgba(0,0,0,0.5)] border border-[#2B3139] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 origin-top-right"
        onClick={e => e.stopPropagation()}
      >
        <div className="grid grid-cols-2 bg-[#2B3139] gap-[1px]">
           {timeframes.map((tf) => {
             const isSelected = selected === tf.val;
             return (
               <button
                key={tf.val}
                onClick={() => onSelect(tf.val)}
                className={`
                  flex items-center justify-center py-3 text-xs font-bold transition-all duration-200
                  ${isSelected 
                    ? 'bg-[#315CFD] text-white' 
                    : 'bg-[#1E2329] text-[#9CA3AF] hover:bg-[#252B33] hover:text-white'}
                `}
               >
                 {tf.label}
               </button>
             );
           })}
        </div>
      </div>
    </>
  );
};

export default TimeframeSelector;
