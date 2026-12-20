
import React from 'react';
import { Bitcoin, Gem, Droplet, CircleDollarSign, Zap, Boxes, Coins, Disc, Activity, Building2, BarChart3, Globe } from 'lucide-react';

interface Props {
  symbol: string;
  size?: 'sm' | 'md' | 'lg';
}

const FlagIcon: React.FC<Props> = ({ symbol, size = 'md' }) => {
  // Safe split
  const parts = symbol ? symbol.split('/') : ['UN', 'UN'];
  const f1 = parts[0];
  const f2 = parts[1] || 'UN';
  
  // Size Classes
  const containerDim = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';
  const flagDim = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'; // Slightly smaller relative flag size for cleaner look
  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 20 : 16;

  // --- CRYPTO RENDERING LOGIC ---
  if (['BT', 'ET', 'LT', 'XR', 'BN', 'SO', 'AD', 'DO', 'TR'].includes(f1)) {
      let iconColor = '';
      let bgColor = '';
      let IconComponent = Bitcoin; 

      switch (f1) {
          case 'BT': iconColor = 'text-orange-500'; bgColor = 'bg-orange-500/10'; IconComponent = Bitcoin; break;
          case 'ET': iconColor = 'text-indigo-500'; bgColor = 'bg-indigo-500/10'; IconComponent = Gem; break;
          case 'LT': iconColor = 'text-gray-400'; bgColor = 'bg-gray-500/10'; IconComponent = Zap; break;
          case 'XR': iconColor = 'text-white'; bgColor = 'bg-gray-700/50'; IconComponent = Boxes; break;
          case 'BN': iconColor = 'text-yellow-500'; bgColor = 'bg-yellow-500/10'; IconComponent = Coins; break;
          case 'SO': iconColor = 'text-purple-500'; bgColor = 'bg-purple-500/10'; IconComponent = Zap; break;
          case 'AD': iconColor = 'text-blue-500'; bgColor = 'bg-blue-500/10'; IconComponent = Disc; break;
          case 'DO': iconColor = 'text-yellow-400'; bgColor = 'bg-yellow-400/10'; IconComponent = Coins; break;
          case 'TR': iconColor = 'text-red-500'; bgColor = 'bg-red-500/10'; IconComponent = Activity; break;
      }

      return (
          <div className={`${containerDim} ${bgColor} rounded-lg flex items-center justify-center ${iconColor} border border-white/5`}>
              <IconComponent size={iconSize} fill="currentColor" />
          </div>
      );
  }

  // --- COMMODITIES / INDICES / STOCKS SPECIAL HANDLING ---
  // If f1 is 2 chars but represents a special asset (Gold, Oil, Stock)
  if (['AU', 'AG', 'OI', 'UK', 'NG', 'CP', 'PL'].includes(f1) && ['GD', 'SV', 'US', 'OI', 'AS', 'PR', 'AT'].includes(f2)) {
      let Icon = CircleDollarSign;
      let color = 'text-yellow-500';
      
      if(f1 === 'AU' && f2 === 'GD') { Icon = CircleDollarSign; color = 'text-yellow-500'; } // Gold
      else if(f1 === 'AG') { Icon = Gem; color = 'text-gray-300'; } // Silver
      else if(f1 === 'OI' || f1 === 'UK' || f1 === 'NG') { Icon = Droplet; color = 'text-gray-400'; } // Oil/Gas
      else if(f1 === 'CP' || f1 === 'PL') { Icon = Gem; color = 'text-orange-300'; } // Copper/Plat

      return (
          <div className={`${containerDim} bg-[#161F32] rounded-lg flex items-center justify-center ${color} border border-white/5`}>
              <Icon size={iconSize} />
          </div>
      );
  }

  // --- STOCKS / INDICES (Generic) ---
  // Examples: AP/PL (Apple), US/500 (S&P), EU/50
  if (['AP', 'TS', 'AM', 'GO', 'MS', 'IN', 'NF', 'ME', 'BO', 'AL', 'IB', 'MA', 'MC', 'NV', 'SB', 'VI', 'BM', 'CO'].includes(f1)) {
      return (
          <div className={`${containerDim} bg-[#161F32] rounded-lg flex items-center justify-center text-blue-400 border border-white/5`}>
              <Building2 size={iconSize} />
          </div>
      );
  }
  
  if (['EU', 'UK', 'US', 'HK', 'JP', 'DE', 'FR', 'AS', 'CM', 'ST', 'SP', 'BZ', 'NQ', 'RE'].includes(f1) && !['US', 'CA'].includes(f2)) {
      // Likely an Index like EU/50 or US/30 (Dow) unless it's a forex pair
      // Check if f2 is a number-like or specialized code
      if(['50', '100', '30', '225', 'IA', 'PD', 'BL', 'VL', 'RV', 'AL'].includes(f2) || f2.length > 2) {
           return (
              <div className={`${containerDim} bg-[#161F32] rounded-lg flex items-center justify-center text-purple-400 border border-white/5`}>
                  <BarChart3 size={iconSize} />
              </div>
          );
      }
  }

  // --- FOREX (DOUBLE FLAGS) ---
  // Default fall-through for standard country codes
  const mapCode = (c: string) => {
    const codes: Record<string, string> = {
      'AU': 'au', 'CA': 'ca', 'CH': 'ch', 'JP': 'jp', 'US': 'us', 
      'EU': 'eu', 'GB': 'gb', 'NZ': 'nz', 'MX': 'mx', 'NO': 'no', 
      'SG': 'sg', 'TR': 'tr', 'ZA': 'za', 'BR': 'br', 'IN': 'in',
      'RU': 'ru', 'KR': 'kr', 'CN': 'cn', 'HK': 'hk'
    };
    return codes[c] || 'un';
  };

  const code1 = mapCode(f1);
  const code2 = mapCode(f2);

  return (
    <div className={`relative ${containerDim}`}>
      <img 
        src={`https://flagcdn.com/w40/${code1}.png`} 
        alt={f1} 
        className={`${flagDim} rounded-full border border-[#161F32] object-cover absolute top-0 left-0 z-10`}
        style={{ borderWidth: '1.5px' }}
      />
      <img 
        src={`https://flagcdn.com/w40/${code2}.png`} 
        alt={f2} 
        className={`${flagDim} rounded-full border border-[#161F32] object-cover absolute bottom-0 right-0 z-0`}
        style={{ borderWidth: '1.5px' }}
      />
    </div>
  );
};

export default FlagIcon;
