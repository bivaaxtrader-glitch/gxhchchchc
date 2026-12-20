
import React, { useState } from 'react';
import { 
  X, Search, ChevronRight, ChevronDown, 
  PenTool, TrendingUp, BarChart2, 
  Trash2, Layers, Check, Settings
} from 'lucide-react';
import { ActiveIndicator, IndicatorType, DrawingToolType } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  activeIndicators: ActiveIndicator[];
  onAddIndicator: (type: IndicatorType | DrawingToolType) => void;
  onRemoveIndicator: (id: string) => void;
}

const SECTIONS = [
    {
        id: 'drawing',
        title: 'Drawing',
        icon: <PenTool size={20} />,
        items: [
            { id: 'horizontal', name: 'Horizontal line', type: 'HORIZONTAL' },
            { id: 'vertical', name: 'Vertical line', type: 'VERTICAL' },
            { id: 'trend', name: 'Trend line', type: 'TREND' },
            { id: 'ray', name: 'Ray', type: 'RAY' },
            { id: 'fib', name: 'Fibonacci levels', type: 'FIB' },
            { id: 'rect', name: 'Rectangle', type: 'RECT' },
            { id: 'channel', name: 'Parallel Channel', type: 'CHANNEL' }
        ]
    },
    {
        id: 'trend',
        title: 'Trend indicators',
        icon: <TrendingUp size={20} />,
        items: [
            { id: 'SMA', name: 'SMA', type: 'SMA' },
            { id: 'EMA', name: 'EMA', type: 'EMA' },
            { id: 'BOLLINGER', name: 'Bollinger Bands', type: 'BOLLINGER' },
            { id: 'PARABOLIC', name: 'Parabolic SAR', type: 'PARABOLIC' },
            { id: 'ALLIGATOR', name: 'Alligator', type: 'ALLIGATOR' },
            { id: 'ZIGZAG', name: 'Zig Zag', type: 'ZIGZAG' },
            { id: 'FRACTAL', name: 'Fractal', type: 'FRACTAL' },
            { id: 'DONCHIAN', name: 'Donchian Channel', type: 'DONCHIAN' },
            { id: 'ICHIMOKU', name: 'Ichimoku Cloud', type: 'ICHIMOKU' },
            { id: 'SUPERTREND', name: 'Supertrend', type: 'SUPERTREND' }
        ]
    },
    {
        id: 'oscillators',
        title: 'Oscillators',
        icon: <BarChart2 size={20} className="rotate-90" />,
        items: [
            { id: 'RSI', name: 'RSI', type: 'RSI' },
            { id: 'MACD', name: 'MACD', type: 'MACD' },
            { id: 'STOCH', name: 'Stochastic Oscillator', type: 'STOCH' },
            { id: 'CCI', name: 'CCI', type: 'CCI' },
            { id: 'ADX', name: 'ADX', type: 'ADX' },
            { id: 'ATR', name: 'ATR', type: 'ATR' },
            { id: 'MOMENTUM', name: 'Momentum', type: 'MOMENTUM' },
            { id: 'BULLS', name: 'Bulls Power', type: 'BULLS' },
            { id: 'BEARS', name: 'Bears Power', type: 'BEARS' },
            { id: 'DEMARKER', name: 'DeMarker', type: 'DEMARKER' }
        ]
    }
];

const IndicatorsOverlay: React.FC<Props> = ({ isOpen, onClose, activeIndicators, onAddIndicator, onRemoveIndicator }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSection, setExpandedSection] = useState<string | null>('trend'); 

  if (!isOpen) return null;

  const toggleSection = (id: string) => {
      if (expandedSection === id) setExpandedSection(null);
      else setExpandedSection(id);
  };

  const handleItemClick = (item: any) => {
      // Pass the type directly. App.tsx will distinguish between Indicator and Drawing based on the type string.
      onAddIndicator(item.type);
  };

  return (
    <div className="fixed inset-0 z-[999] flex justify-end">
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
        
        {/* Main Panel - Binolla Style */}
        <div className="relative w-full max-w-md h-full bg-[#1E2329] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#2B3139] bg-[#22272E]">
                <h2 className="text-base font-bold text-white tracking-wide">Drawing tools and indicators</h2>
                <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                    <X size={22} />
                </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#1E2329]">
                
                {/* 1. Active / No Added Section */}
                <div className="p-4">
                    {activeIndicators.length === 0 ? (
                        <div className="bg-[#252B33] rounded-xl p-4 flex items-center space-x-3 border border-[#2B3139]">
                            <div className="p-2 bg-[#1E2329] rounded-lg text-gray-500">
                                <Layers size={20} />
                            </div>
                            <span className="text-sm font-medium text-gray-400">No added indicators</span>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {activeIndicators.map(ind => (
                                <div key={ind.id} className="bg-[#252B33] p-3 rounded-xl flex items-center justify-between border border-[#2B3139] group">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-1 h-8 rounded-full" style={{ backgroundColor: ind.color || '#315CFD' }}></div>
                                        <div>
                                            <p className="text-sm font-bold text-white">{ind.type}</p>
                                            <p className="text-[10px] text-gray-500 font-medium">Period: {ind.period || 14}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <button className="p-2 text-gray-400 hover:text-white hover:bg-[#2B3139] rounded-lg transition-colors">
                                            <Settings size={16} />
                                        </button>
                                        <button 
                                            onClick={() => onRemoveIndicator(ind.id)}
                                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-[#2B3139] rounded-lg transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* 2. Search Bar */}
                <div className="px-4 mb-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-gray-500" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-[#121519] border border-[#2B3139] rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium text-white outline-none focus:border-[#315CFD] placeholder-gray-600 transition-colors"
                        />
                    </div>
                </div>

                {/* 3. Collapsible Sections */}
                <div className="mt-2">
                    {SECTIONS.map((section) => {
                        // Search Filter Logic
                        const filteredItems = section.items.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()));
                        
                        // Auto-expand if searching, otherwise use state
                        const isExpanded = searchTerm ? filteredItems.length > 0 : expandedSection === section.id;
                        
                        if (searchTerm && filteredItems.length === 0) return null;

                        return (
                            <div key={section.id} className="border-b border-[#2B3139] last:border-0">
                                {/* Header */}
                                <button 
                                    onClick={() => toggleSection(section.id)}
                                    className={`w-full flex items-center justify-between px-5 py-4 hover:bg-[#252B33] transition-colors ${isExpanded ? 'bg-[#252B33]' : ''}`}
                                >
                                    <div className="flex items-center space-x-3 text-gray-400">
                                        <span className={isExpanded ? 'text-white' : ''}>{section.icon}</span>
                                        <span className={`text-sm font-bold ${isExpanded ? 'text-white' : ''}`}>{section.title}</span>
                                    </div>
                                    {isExpanded ? <ChevronDown size={18} className="text-gray-500" /> : <ChevronRight size={18} className="text-gray-500" />}
                                </button>

                                {/* List Items */}
                                {isExpanded && (
                                    <div className="bg-[#16191D]">
                                        {filteredItems.map(item => (
                                            <button 
                                                key={item.id}
                                                onClick={() => handleItemClick(item)}
                                                className="w-full text-left px-5 py-3 pl-12 text-sm font-medium text-gray-400 hover:text-white hover:bg-[#2B3139] transition-colors flex justify-between items-center group border-l-2 border-transparent hover:border-[#315CFD]"
                                            >
                                                <span>{item.name}</span>
                                                {/* Show check if indicator active */}
                                                {activeIndicators.some(i => i.type === item.type) && (
                                                    <Check size={16} className="text-[#00C076]" />
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

            </div>
        </div>
    </div>
  );
};

export default IndicatorsOverlay;
