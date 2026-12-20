
import React, { useState, useEffect } from 'react';
import { ChevronLeft, Clock, Hourglass } from 'lucide-react';
import { getSyncedNow } from '../marketEngine';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (time: string) => void;
  selected: string;
}

// Fixed durations for Timer tab
const TIMER_PRESETS = [
  'duration:00:00:05', 'duration:00:00:10', 'duration:00:00:15',
  'duration:00:00:30', 'duration:00:01:00', 'duration:00:02:00',
  'duration:00:05:00', 'duration:00:10:00', 'duration:00:15:00',
  'duration:00:30:00', 'duration:01:00:00', 'duration:02:00:00'
];

const ExpirationSelector: React.FC<Props> = ({ isOpen, onClose, onSelect, selected }) => {
  const [activeTab, setActiveTab] = useState<'TIMER' | 'TIME'>('TIMER');
  const [isManual, setIsManual] = useState(false);
  const [clockPresets, setClockPresets] = useState<string[]>([]);
  
  // Manual State (Wheel)
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(1);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (isOpen) {
        setIsManual(false);
        // Determine active tab based on current selection format
        if (selected.startsWith('clock:')) {
            setActiveTab('TIME');
            const [h, m] = selected.replace('clock:', '').split(':').map(Number);
            setHours(h); setMinutes(m); setSeconds(0);
        } else {
            setActiveTab('TIMER');
            parseDuration(selected.replace('duration:', ''));
        }
        generateClockPresets();
    }
  }, [isOpen, selected]);

  // Update clock presets every second while open to handle the 30s rule dynamically
  useEffect(() => {
      let interval: any;
      if (isOpen && activeTab === 'TIME') {
          generateClockPresets();
          interval = setInterval(generateClockPresets, 1000);
      }
      return () => clearInterval(interval);
  }, [isOpen, activeTab]);

  const generateClockPresets = () => {
      const nowMs = getSyncedNow(); 
      const now = new Date(nowMs);
      const msPerMinute = 60000;
      
      // Calculate end of current minute
      const currentMinuteEnd = Math.ceil(nowMs / msPerMinute) * msPerMinute;
      const secondsRemaining = (currentMinuteEnd - nowMs) / 1000;

      let startEpoch = currentMinuteEnd;

      // Logic: If less than 30s remaining in current candle/minute, 
      // the first available option should be the NEXT minute to avoid accidental 24h jumps
      if (secondsRemaining < 30) {
          startEpoch += msPerMinute;
      }

      const list = [];
      // Generate next 9 available slots
      for(let i=0; i<9; i++) {
          const t = new Date(startEpoch + (i * msPerMinute));
          const h = t.getHours().toString().padStart(2, '0');
          const m = t.getMinutes().toString().padStart(2, '0');
          list.push(`clock:${h}:${m}`);
      }
      setClockPresets(list);
  };

  const parseDuration = (timeStr: string) => {
      try {
          if (timeStr.includes(':')) {
              const parts = timeStr.split(':').map(Number);
              if (parts.length === 3) {
                  setHours(parts[0]); setMinutes(parts[1]); setSeconds(parts[2]);
              } else if (parts.length === 2) {
                  setHours(0); setMinutes(parts[0]); setSeconds(parts[1]);
              }
          }
      } catch (e) {
          setHours(0); setMinutes(1); setSeconds(0);
      }
  };

  const formatDisplay = (val: string) => {
      if (val.startsWith('clock:')) {
          return val.replace('clock:', '');
      }
      // Timer formatting
      const clean = val.replace('duration:', '');
      const parts = clean.split(':').map(Number);
      const h = parts[0];
      const m = parts[1];
      const s = parts[2];
      
      if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:00`;
      if (s === 0) return `${m} m`;
      if (m === 0) return `${s} s`;
      return `${m}m ${s}s`;
  };

  const handleSelect = (val: string) => {
      onSelect(val);
      onClose();
  };

  // Helper for Manual Wheel
  const formatVal = (val: number) => val.toString().padStart(2, '0');
  const handleScroll = (unit: 'H' | 'M' | 'S', direction: 1 | -1) => {
      let newH = hours;
      let newM = minutes;
      let newS = seconds;

      if (unit === 'H') newH = (hours + direction + 24) % 24;
      else if (unit === 'M') newM = (minutes + direction + 60) % 60;
      else if (unit === 'S') newS = (seconds + direction + 60) % 60;

      setHours(newH); setMinutes(newM); setSeconds(newS);
      
      if (activeTab === 'TIMER') {
          // Manually setting duration
          onSelect(`duration:${formatVal(newH)}:${formatVal(newM)}:${formatVal(newS)}`);
      } else {
          // Manually setting clock time
          onSelect(`clock:${formatVal(newH)}:${formatVal(newM)}`);
      }
  };

  const renderColumn = (value: number, unit: 'H' | 'M' | 'S', max: number) => {
      const prev = (value - 1 + max) % max;
      const next = (value + 1) % max;
      return (
          <div className="flex flex-col items-center justify-between h-full w-full relative z-20 py-0.5">
              <button onClick={(e) => { e.stopPropagation(); handleScroll(unit, -1); }} className="text-[9px] font-medium text-[#6B7180] hover:text-white h-4 flex items-center justify-center w-full active:scale-90">{formatVal(prev)}</button>
              <div className="text-sm font-bold text-white h-5 flex items-center justify-center w-full pointer-events-none">{formatVal(value)}</div>
              <button onClick={(e) => { e.stopPropagation(); handleScroll(unit, 1); }} className="text-[9px] font-medium text-[#6B7180] hover:text-white h-4 flex items-center justify-center w-full active:scale-90">{formatVal(next)}</button>
          </div>
      );
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[80] bg-transparent" onClick={onClose} />
      
      <div 
        className="absolute bottom-[140px] left-2 z-[90] w-[200px] bg-[#1E2329] rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.6)] border border-[#2B3139] overflow-hidden animate-in zoom-in-95 duration-200 origin-bottom-left select-none font-sans"
        onClick={e => e.stopPropagation()}
      >
        {/* Tabs */}
        <div className="flex bg-[#161A1F] border-b border-[#2B3139]">
            <button 
                onClick={() => { setActiveTab('TIMER'); setIsManual(false); }}
                className={`flex-1 py-2.5 text-[10px] font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'TIMER' ? 'text-[#315CFD] bg-[#1E2329]' : 'text-[#6B7180] hover:text-[#9CA3AF] bg-[#121519]'}`}
            >
                <Hourglass size={12} /> Timer
            </button>
            <div className="w-[1px] bg-[#2B3139]"></div>
            <button 
                onClick={() => { setActiveTab('TIME'); setIsManual(false); generateClockPresets(); }}
                className={`flex-1 py-2.5 text-[10px] font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'TIME' ? 'text-[#315CFD] bg-[#1E2329]' : 'text-[#6B7180] hover:text-[#9CA3AF] bg-[#121519]'}`}
            >
                <Clock size={12} /> Time
            </button>
        </div>

        {/* Content Area */}
        <div className="p-2 bg-[#1E2329]">
            {isManual ? (
                <div className="animate-in fade-in slide-in-from-right-4 duration-200">
                    <div className="flex justify-between px-4 pt-1 pb-2 text-[8px] font-bold text-[#575C6E] uppercase tracking-widest">
                        <span className="w-1/3 text-center">Hr</span>
                        <span className="w-1/3 text-center">Min</span>
                        {activeTab === 'TIMER' && <span className="w-1/3 text-center">Sec</span>}
                    </div>

                    <div className="relative h-[80px] flex items-center bg-[#161A1F] rounded border border-[#2B3139] mb-2 shadow-inner">
                        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-7 bg-[#315CFD]/10 w-full z-0 border-y border-[#315CFD]/20"></div>
                        <div className={`grid ${activeTab === 'TIMER' ? 'grid-cols-3' : 'grid-cols-2'} w-full px-2 relative z-10 h-full`}>
                            {renderColumn(hours, 'H', 24)}
                            {renderColumn(minutes, 'M', 60)}
                            {activeTab === 'TIMER' && renderColumn(seconds, 'S', 60)}
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => setIsManual(false)} 
                        className="w-full py-2 flex items-center justify-center text-[#838999] text-[10px] font-bold hover:text-white bg-[#2B3139] hover:bg-[#363C4A] rounded transition-colors"
                    >
                        <ChevronLeft size={12} className="mr-1" /> Presets
                    </button>
                </div>
            ) : (
                <div className="animate-in fade-in slide-in-from-left-4 duration-200">
                    {/* Grid of Presets */}
                    <div className="grid grid-cols-3 gap-1.5 mb-2">
                        {(activeTab === 'TIMER' ? TIMER_PRESETS : clockPresets).map(p => (
                            <button 
                                key={p} 
                                onClick={() => handleSelect(p)}
                                className={`bg-[#2B3139] hover:bg-[#363C4A] text-[#E5E7EB] text-[11px] font-bold py-2 rounded transition-colors border active:scale-95 ${selected === p ? 'border-[#315CFD] text-[#315CFD] bg-[#315CFD]/10' : 'border-transparent'}`}
                            >
                                {formatDisplay(p)}
                            </button>
                        ))}
                    </div>
                    
                    {/* Manual Button (Only needed for Timer mostly, but available for both) */}
                    <button 
                        onClick={() => setIsManual(true)}
                        className="w-full bg-[#2B3139] hover:bg-[#363C4A] text-[#9CA3AF] hover:text-white text-[10px] font-bold py-2 rounded transition-colors border border-transparent hover:border-[#2962FF]/50 active:scale-95 uppercase tracking-wide flex items-center justify-center"
                    >
                        Set manually
                    </button>
                </div>
            )}
        </div>
      </div>
    </>
  );
};

export default ExpirationSelector;
