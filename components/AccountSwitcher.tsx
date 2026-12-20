
import React, { useState } from 'react';
import { X, Trophy, Wallet, CheckCircle2, Medal, ChevronRight, RefreshCw, ShieldCheck, ArrowUpRight, ArrowDownLeft, Gift, Lock } from 'lucide-react';
import { AccountType } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  accountType: AccountType;
  onSwitch: (type: AccountType) => void;
  demoBalance: number;
  realBalance: number;
  bonusBalance: number;
  tournamentBalance: number;
  tournamentName?: string;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
}

const AccountSwitcher: React.FC<Props> = ({ 
  isOpen, 
  onClose, 
  accountType, 
  onSwitch, 
  demoBalance, 
  realBalance,
  bonusBalance,
  tournamentBalance,
  tournamentName,
  onOpenDeposit,
  onOpenWithdraw
}) => {
  const [isSwitching, setIsSwitching] = useState<AccountType | null>(null);

  if (!isOpen) return null;

  const handleSwitch = (type: AccountType) => {
      if (type === accountType) {
          onClose();
          return;
      }
      setIsSwitching(type);
      setTimeout(() => {
          onSwitch(type);
          setIsSwitching(null);
          onClose();
      }, 300);
  };

  const totalRealCombined = realBalance + bonusBalance;

  return (
    <div className="fixed inset-0 z-[600] flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose}>
      <div className="bg-[#0B1222] border border-[#1C2433] w-full max-w-md sm:rounded-[2rem] rounded-t-[2rem] shadow-2xl overflow-hidden text-white flex flex-col h-auto animate-in slide-in-from-bottom duration-300" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-[#1C2433] flex items-center justify-between bg-[#0B1222] shrink-0">
          <div>
              <h3 className="font-black text-xl text-white tracking-tight">Accounts</h3>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-0.5">Select Portfolio</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-white hover:bg-[#161F32] rounded-full transition-colors"><X size={20} /></button>
        </div>

        <div className="p-5 space-y-4 bg-[#06090F] overflow-y-auto max-h-[80vh]">
            {/* Real Account - Now Combined with Bonus */}
            <div className={`relative rounded-[1.5rem] transition-all duration-300 overflow-hidden group ${accountType === 'REAL' ? 'ring-2 ring-[#00C076] bg-gradient-to-br from-[#00C076]/20 to-[#0B1222]' : 'bg-[#11161D] border border-[#1C2433] hover:border-[#00C076]/50'} ${isSwitching === 'REAL' ? 'scale-95 opacity-80' : ''}`}>
                <div className="p-5 cursor-pointer relative z-10" onClick={() => handleSwitch('REAL')}>
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${accountType === 'REAL' ? 'bg-[#00C076] text-white shadow-lg shadow-green-500/30' : 'bg-[#1C2433] text-[#00C076]'}`}><Wallet size={20} /></div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Live Account</p>
                                <div className="flex items-center space-x-2"><span className="text-[10px] bg-[#00C076]/20 text-[#00C076] px-1.5 rounded font-bold">ACTIVE</span><ShieldCheck size={12} className="text-[#00C076]" /></div>
                            </div>
                        </div>
                        {accountType === 'REAL' && <div className="w-6 h-6 bg-[#00C076] rounded-full flex items-center justify-center text-white animate-in zoom-in"><CheckCircle2 size={16} /></div>}
                    </div>
                    <div className="mb-2">
                        <span className="text-2xl font-black tracking-tight text-white">
                            {totalRealCombined.toLocaleString(undefined, {minimumFractionDigits: 2})} 
                            <span className="text-sm text-gray-500 font-bold ml-1">USD</span>
                        </span>
                    </div>
                    {/* Breakdown for Professional View */}
                    <div className="flex items-center space-x-4 mt-1 opacity-70">
                         <div className="flex items-center space-x-1">
                             <div className="w-1.5 h-1.5 rounded-full bg-[#00C076]"></div>
                             <span className="text-[9px] font-bold text-gray-400 uppercase">Real: ${realBalance.toFixed(2)}</span>
                         </div>
                         {bonusBalance > 0 && (
                            <div className="flex items-center space-x-1">
                                <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                                <span className="text-[9px] font-bold text-gray-400 uppercase">Bonus: ${bonusBalance.toFixed(2)}</span>
                            </div>
                         )}
                    </div>
                </div>
                {accountType === 'REAL' && (
                    <div className="px-5 pb-5 pt-0 grid grid-cols-2 gap-3 relative z-10 animate-in slide-in-from-top-2 fade-in">
                        <button onClick={onOpenDeposit} className="py-3 bg-[#00C076] hover:bg-[#00A062] text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-green-900/20 flex items-center justify-center space-x-2 active:scale-95"><ArrowDownLeft size={16} /><span>Deposit</span></button>
                        <button onClick={onOpenWithdraw} className="py-3 bg-[#1C2433] hover:bg-[#252E3E] text-white border border-[#2B3545] rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center space-x-2 active:scale-95"><ArrowUpRight size={16} /><span>Withdraw</span></button>
                    </div>
                )}
            </div>

            {/* Demo Account */}
            <div className={`relative rounded-[1.5rem] transition-all duration-300 overflow-hidden cursor-pointer group ${accountType === 'DEMO' ? 'ring-2 ring-[#315CFD] bg-gradient-to-br from-[#315CFD]/20 to-[#0B1222]' : 'bg-[#11161D] border border-[#1C2433] hover:border-[#315CFD]/50'} ${isSwitching === 'DEMO' ? 'scale-95 opacity-80' : ''}`} onClick={() => handleSwitch('DEMO')}>
                <div className="p-5 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${accountType === 'DEMO' ? 'bg-[#315CFD] text-white shadow-lg shadow-blue-500/30' : 'bg-[#1C2433] text-[#315CFD]'}`}><Trophy size={24} /></div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Practice Account</p>
                            <p className="text-xl font-black text-white">{demoBalance.toLocaleString(undefined, {minimumFractionDigits: 2})} <span className="text-xs text-gray-500">DEMO</span></p>
                        </div>
                    </div>
                    {accountType === 'DEMO' ? <div className="w-6 h-6 bg-[#315CFD] rounded-full flex items-center justify-center text-white animate-in zoom-in"><CheckCircle2 size={16} /></div> : <ChevronRight size={20} className="text-gray-600 group-hover:text-white transition-colors" />}
                </div>
            </div>

            {/* Tournament Account (Only show if active or has balance) */}
            {(tournamentBalance > 0 || accountType === 'TOURNAMENT') && (
                <div onClick={() => handleSwitch('TOURNAMENT')} className={`relative rounded-[1.5rem] transition-all duration-300 overflow-hidden cursor-pointer group ${accountType === 'TOURNAMENT' ? 'ring-2 ring-yellow-500 bg-gradient-to-br from-yellow-500/20 to-[#0B1222]' : 'bg-[#11161D] border border-[#1C2433] hover:border-yellow-500/50'} ${isSwitching === 'TOURNAMENT' ? 'scale-95 opacity-80' : ''}`}>
                    <div className="p-5 flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${accountType === 'TOURNAMENT' ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/30' : 'bg-[#1C2433] text-yellow-500'}`}><Medal size={24} /></div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-yellow-500 mb-0.5">{tournamentName || 'Tournament'}</p>
                                <p className="text-xl font-black text-white">{tournamentBalance.toLocaleString(undefined, {minimumFractionDigits: 2})} <span className="text-xs text-gray-500">T£</span></p>
                            </div>
                        </div>
                        {accountType === 'TOURNAMENT' && <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center text-black animate-in zoom-in"><CheckCircle2 size={16} /></div>}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default AccountSwitcher;
