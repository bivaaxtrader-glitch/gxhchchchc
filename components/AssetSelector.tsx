
import React, { useState } from 'react';
import { Search, X, ChevronDown, Info, Star } from 'lucide-react';
import { Asset } from '../types';
import FlagIcon from './FlagIcon';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (asset: Asset) => void;
  assets: Asset[]; 
}

const AssetSelector: React.FC<Props> = ({ isOpen, onClose, onSelect, assets }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'Fixed Time' | 'Forex' | 'Stocks'>('Fixed Time');
  const [profitFilter, setProfitFilter] = useState('Profitability');

  if (!isOpen) return null;

  // Filter assets based on search and basic tab logic
  const filtered = assets.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          a.symbol.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchesSearch) return false;

    // If searching, ignore tabs to show all matches
    if (searchTerm.length > 0) return true;

    if (activeTab === 'Fixed Time') return true; 
    if (activeTab === 'Forex') return a.category === 'FOREX';
    if (activeTab === 'Stocks') return a.category === 'STOCKS' || a.category === 'INDICES' || a.category === 'COMMODITIES';
    
    return true;
  }).sort((a, b) => {
      // Sort: Open first, then by profitability desc
      if (a.status === 'OPEN' && b.status === 'CLOSED') return -1;
      if (a.status === 'CLOSED' && b.status === 'OPEN') return 1;
      return b.profitability - a.profitability;
  });

  return (
    <div className="fixed inset-0 z-[500] bg-[#02050A] flex flex-col animate-in slide-in-from-bottom duration-300 text-white font-sans">
      
      {/* Header */}
      <div className="px-4 pt-4 pb-2 bg-[#02050A] flex items-center justify-between border-b border-white/5 shrink-0">
        <h2 className="text-xl font-bold">Assets</h2>
        <button onClick={onClose} className="p-2 -mr-2 text-gray-400 hover:text-white transition-colors bg-[#161F32] rounded-full">
            <X size={20} />
        </button>
      </div>

      {/* Search Bar - Remains on top, but NO AUTO-FOCUS */}
      <div className="px-4 py-3 shrink-0 bg-[#02050A]">
          <div className="relative bg-[#161F32] rounded-xl flex items-center border border-white/10 focus-within:border-[#315CFD] focus-within:ring-1 focus-within:ring-[#315CFD]/50 transition-all shadow-sm">
              <Search size={18} className="absolute left-3 text-gray-500" />
              <input 
                  type="text" 
                  placeholder="Search pair (e.g. EUR, Gold)..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent py-3.5 pl-10 pr-4 text-sm font-bold text-white placeholder-gray-500 outline-none"
              />
              {searchTerm && (
                  <button onClick={() => setSearchTerm('')} className="absolute right-3 text-gray-500 hover:text-white p-1">
                      <X size={16} />
                  </button>
              )}
          </div>
      </div>

      {/* Tabs - Only show if NOT searching */}
      {!searchTerm && (
          <div className="px-4 flex items-center border-b border-white/10 overflow-x-auto no-scrollbar shrink-0">
              {['Fixed Time', 'Forex', 'Stocks'].map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`mr-6 py-3 text-sm font-medium transition-all relative whitespace-nowrap ${
                        activeTab === tab ? 'text-white' : 'text-gray-400 hover:text-gray-300'
                    }`}
                  >
                      {tab}
                      {activeTab === tab && (
                          <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#315CFD] rounded-t-full shadow-[0_0_10px_#315CFD]"></div>
                      )}
                  </button>
              ))}
          </div>
      )}

      {/* Filters (Hidden when searching to save space) */}
      {!searchTerm && (
          <div className="px-4 py-3 flex space-x-3 overflow-x-auto no-scrollbar shrink-0 bg-[#02050A]">
              <div className="flex items-center space-x-1 bg-[#161F32] px-3 py-1.5 rounded-lg border border-white/5 cursor-pointer">
                  <span className="text-xs font-medium text-gray-300">Profitability</span>
                  <ChevronDown size={14} className="text-gray-400" />
              </div>
              <div className="flex items-center space-x-1 bg-[#161F32] px-3 py-1.5 rounded-lg border border-white/5 cursor-pointer">
                  <Star size={12} className="text-gray-400 mr-1" />
                  <span className="text-xs font-medium text-gray-300">Favorites</span>
              </div>
          </div>
      )}

      {/* Asset List */}
      <div className="flex-1 overflow-y-auto bg-[#02050A] pb-10">
          {filtered.length > 0 ? (
              filtered.map(asset => (
                  <div 
                    key={asset.id} 
                    onClick={() => asset.status === 'OPEN' && onSelect(asset)}
                    className={`flex items-center justify-between px-4 py-3.5 border-b border-white/5 transition-colors group ${asset.status === 'OPEN' ? 'hover:bg-[#161F32] cursor-pointer' : 'opacity-60 cursor-not-allowed'}`}
                  >
                      {/* Left: Icon & Name */}
                      <div className="flex items-center space-x-3">
                          <FlagIcon symbol={asset.symbol} size="md" />
                          <div>
                              <div className="text-sm font-bold text-gray-200">{asset.name}</div>
                              {asset.status === 'CLOSED' ? (
                                  <div className="text-[10px] text-red-400 font-medium mt-0.5 flex items-center">
                                      Closed • {asset.nextOpen || 'Opens soon'}
                                  </div>
                              ) : (
                                  <div className="text-[10px] text-gray-500 font-medium mt-0.5">
                                      {asset.category}
                                  </div>
                              )}
                          </div>
                      </div>

                      {/* Right: Profit/Status */}
                      <div className="flex items-center space-x-3">
                          {/* Mini Chart Placeholder (Static for visual) */}
                          <div className="hidden sm:block w-16 h-6 opacity-30">
                              <svg viewBox="0 0 50 20" className="w-full h-full stroke-current text-gray-400" fill="none" strokeWidth="2">
                                  <path d="M0 15 Q10 5 20 12 T40 8 T50 15" />
                              </svg>
                          </div>

                          {asset.status === 'OPEN' ? (
                              <div className="text-right">
                                  <span className="text-base font-bold text-[#00C076]">{asset.profitability}%</span>
                              </div>
                          ) : (
                              <span className="text-[10px] font-bold text-gray-500 bg-[#161F32] px-2 py-1 rounded">CLOSED</span>
                          )}
                          <Info size={18} className="text-gray-600 hover:text-gray-400" />
                      </div>
                  </div>
              ))
          ) : (
              <div className="py-20 text-center flex flex-col items-center justify-center opacity-50">
                  <Search size={40} className="text-gray-600 mb-4" />
                  <p className="text-gray-400 font-bold">No assets found</p>
                  <p className="text-xs text-gray-600 mt-1">Try searching for 'Gold' or 'EUR'</p>
              </div>
          )}
      </div>

    </div>
  );
};

export default AssetSelector;
