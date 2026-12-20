
import React, { useState, useRef } from 'react';
import { 
  BarChart2, Activity, AlignJustify, Kanban, 
  PenTool, Bell, Image as ImageIcon, Upload, Trash2, Sliders, X
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  chartType: string;
  onSetChartType: (type: string) => void;
  backgroundImage: string | null;
  onSetBackgroundImage: (url: string | null) => void;
  backgroundOpacity: number;
  onSetBackgroundOpacity: (val: number) => void;
}

const ChartSettings: React.FC<Props> = ({ 
  isOpen, onClose, chartType, onSetChartType,
  backgroundImage, onSetBackgroundImage,
  backgroundOpacity, onSetBackgroundOpacity
}) => {
  const [activeTab, setActiveTab] = useState<'TYPE' | 'BG' | 'TOOLS'>('TYPE');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => {
              if (ev.target?.result) {
                  onSetBackgroundImage(ev.target.result as string);
              }
          };
          reader.readAsDataURL(file);
      }
  };

  const PRESETS = [
      'https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&q=80&w=600', // Dark Tech
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600', // Abstract Fluid
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=600', // Cyberpunk
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&q=80&w=600', // Mountains
  ];

  return (
    <>
      {/* Backdrop to close on click outside */}
      <div className="fixed inset-0 z-[90]" onClick={onClose}></div>
      
      <div className="absolute top-12 right-4 z-[100] w-72 bg-[#1E2329] rounded-xl shadow-2xl border border-[#2B3139] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#2B3139] flex justify-between items-center bg-[#2B3139]">
            <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">Chart Settings</span>
            <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={16}/></button>
        </div>

        {/* Top Tabs */}
        <div className="flex border-b border-[#2B3139]">
          <button 
            onClick={() => setActiveTab('TYPE')}
            className={`flex-1 py-3 flex flex-col items-center justify-center transition-colors relative gap-1 ${activeTab === 'TYPE' ? 'text-[#315CFD] bg-[#2B3139]/50' : 'text-gray-400 hover:text-gray-200'}`}
          >
            <BarChart2 size={18} />
            <span className="text-[9px] font-bold uppercase">Type</span>
            {activeTab === 'TYPE' && <div className="absolute bottom-0 w-full h-0.5 bg-[#315CFD]"></div>}
          </button>
          <button 
            onClick={() => setActiveTab('BG')}
            className={`flex-1 py-3 flex flex-col items-center justify-center transition-colors relative gap-1 ${activeTab === 'BG' ? 'text-[#315CFD] bg-[#2B3139]/50' : 'text-gray-400 hover:text-gray-200'}`}
          >
            <ImageIcon size={18} />
            <span className="text-[9px] font-bold uppercase">Background</span>
            {activeTab === 'BG' && <div className="absolute bottom-0 w-full h-0.5 bg-[#315CFD]"></div>}
          </button>
        </div>

        {/* Content */}
        <div className="p-3 space-y-1 bg-[#1E2329] max-h-[400px] overflow-y-auto no-scrollbar">
          {activeTab === 'TYPE' && (
            <div className="grid grid-cols-2 gap-2">
              <TypeItem 
                label="Line" 
                icon={<Activity size={20} />} 
                active={chartType === 'line'} 
                onClick={() => onSetChartType('line')} 
              />
              <TypeItem 
                label="Candles" 
                icon={<BarChart2 size={20} className="rotate-90" />} 
                active={chartType === 'candle'} 
                onClick={() => onSetChartType('candle')} 
              />
              <TypeItem 
                label="Bars" 
                icon={<AlignJustify size={20} className="rotate-90" />} 
                active={chartType === 'bar'} 
                onClick={() => onSetChartType('bar')} 
              />
              <TypeItem 
                label="Heiken Ashi" 
                icon={<Kanban size={20} />} 
                active={chartType === 'heiken'} 
                onClick={() => onSetChartType('heiken')} 
              />
            </div>
          )}

          {activeTab === 'BG' && (
              <div className="space-y-5 p-1">
                  
                  {/* Upload Section */}
                  <div className="bg-[#2B3139] p-4 rounded-xl border border-dashed border-gray-600 text-center">
                      <div className="w-10 h-10 bg-[#315CFD]/20 rounded-full flex items-center justify-center mx-auto mb-2 text-[#315CFD]">
                          <Upload size={20} />
                      </div>
                      <p className="text-xs text-gray-300 font-bold mb-3">Upload Custom Wallpaper</p>
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-2 bg-[#315CFD] hover:bg-blue-600 rounded-lg text-xs font-black text-white uppercase tracking-widest transition-colors shadow-lg shadow-blue-500/20"
                      >
                          Select Image
                      </button>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </div>

                  {/* Opacity Slider */}
                  {backgroundImage && (
                      <div>
                          <div className="flex justify-between mb-2">
                             <span className="text-[10px] font-bold text-gray-400 uppercase">Opacity</span>
                             <span className="text-[10px] font-bold text-[#315CFD]">{Math.round(backgroundOpacity * 100)}%</span>
                          </div>
                          <input 
                            type="range" 
                            min="0.1" 
                            max="1" 
                            step="0.05" 
                            value={backgroundOpacity}
                            onChange={(e) => onSetBackgroundOpacity(parseFloat(e.target.value))}
                            className="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-[#315CFD]"
                          />
                      </div>
                  )}

                  {/* Presets */}
                  <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Pro Presets</p>
                      <div className="grid grid-cols-2 gap-3">
                          {PRESETS.map((url, i) => (
                              <div 
                                key={i}
                                onClick={() => onSetBackgroundImage(url)}
                                className={`h-20 rounded-lg bg-cover bg-center cursor-pointer border-2 transition-all relative group overflow-hidden ${backgroundImage === url ? 'border-[#315CFD] ring-2 ring-[#315CFD]/30' : 'border-transparent hover:border-gray-500'}`}
                                style={{ backgroundImage: `url(${url})` }}
                              >
                                  {backgroundImage === url && (
                                      <div className="absolute inset-0 bg-[#315CFD]/40 flex items-center justify-center">
                                          <div className="bg-white p-1 rounded-full text-[#315CFD]"><X size={12} strokeWidth={4} /></div>
                                      </div>
                                  )}
                              </div>
                          ))}
                      </div>
                  </div>

                  {backgroundImage && (
                      <button 
                        onClick={() => onSetBackgroundImage(null)}
                        className="w-full py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-red-500/20"
                      >
                          <Trash2 size={14} /> Remove Background
                      </button>
                  )}
              </div>
          )}
        </div>
      </div>
    </>
  );
};

const TypeItem = ({ label, icon, active, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all border ${active ? 'bg-[#315CFD] text-white border-[#315CFD]' : 'bg-[#2B3139] text-gray-400 border-transparent hover:border-gray-500 hover:text-white'}`}
  >
    <div className="mb-2">{icon}</div>
    <span className="text-[10px] font-bold uppercase">{label}</span>
  </button>
);

export default ChartSettings;
