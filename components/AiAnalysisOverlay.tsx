
import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Zap, BrainCircuit, Activity, Clock, Lock, CheckCircle2, 
  AlertTriangle, Fingerprint, Settings, ChevronLeft, Sliders, 
  Database, Wifi, BarChart2, Layers, Cpu, Globe, Search, Terminal, Loader2
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  assetName: string;
  currentPrice: number;
  onAutoTrade: (direction: 'HIGHER' | 'LOWER', duration: string, amount: number) => void;
  balance: number;
  currencySymbol: string;
}

const INDICATORS = ['RSI', 'MACD', 'BOLL', 'EMA', 'SMA', 'STOCH'];

const AiAnalysisOverlay: React.FC<Props> = ({ isOpen, onClose, assetName, currentPrice, onAutoTrade, balance, currencySymbol }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0); // 0: Idle, 1: Deep Scan, 2: Indicator Check, 3: Signal Lock
  const [statusText, setStatusText] = useState('SYSTEM READY');
  const [investment, setInvestment] = useState(100);
  const [showSettings, setShowSettings] = useState(false);
  
  // Dynamic Metrics
  const [metrics, setMetrics] = useState<Record<string, { val: string, status: 'NEUTRAL' | 'BUY' | 'SELL' }>>({});
  const [logs, setLogs] = useState<string[]>([]);
  const [confidence, setConfidence] = useState(0);
  
  // Configuration State
  const [config, setConfig] = useState({
      sensitivity: 'MED', // LOW, MED, HIGH
      minAccuracy: 85,
      timeframes: ['00:01:00']
  });

  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      resetState();
    } else {
        // Init metrics
        const initMetrics: any = {};
        INDICATORS.forEach(i => initMetrics[i] = { val: '--', status: 'NEUTRAL' });
        setMetrics(initMetrics);
        addLog("System initialized. Waiting for command...");
    }
  }, [isOpen]);

  const resetState = () => {
      setIsScanning(false);
      setScanStep(0);
      setStatusText('SYSTEM READY');
      setShowSettings(false);
      setLogs([]);
      setConfidence(0);
  };

  const addLog = (msg: string) => {
      setLogs(prev => [...prev.slice(-4), `> ${msg}`]);
  };

  const startAiProcess = () => {
    if (investment > balance) {
        alert("Insufficient balance for AI trade.");
        return;
    }
    
    setIsScanning(true);
    setScanStep(1);
    setStatusText('INITIALIZING DEEP SCAN...');
    addLog(`Connecting to ${assetName} data stream...`);

    let progress = 0;
    
    // Phase 1: Data Acquisition & Volatility (0-40%)
    const scanInterval = setInterval(() => {
        progress += 2;
        setConfidence(Math.min(config.minAccuracy, Math.floor(progress * 0.8) + 10));

        // Simulate random logs and simple checks
        if (progress % 10 === 0) addLog(`Fetching tick data packet ${Math.floor(Math.random()*9999)}...`);
        
        if (progress === 40) {
            setScanStep(2);
            setStatusText('ANALYZING INDICATORS...');
            addLog("Calculating technical indicators...");
        }

        // Phase 2: Indicators (40-90%)
        if (progress > 40 && progress < 90) {
            // Randomly update an indicator
            const ind = INDICATORS[Math.floor(Math.random() * INDICATORS.length)];
            const val = Math.floor(Math.random() * 100);
            const status = val > 70 ? 'SELL' : val < 30 ? 'BUY' : 'NEUTRAL';
            
            setMetrics(prev => ({
                ...prev,
                [ind]: { val: val.toString(), status }
            }));
        }

        // Phase 3: Final Calculation (90-100%)
        if (progress >= 100) {
            clearInterval(scanInterval);
            finalizeTrade();
        }
    }, 60); // Total ~3 seconds
  };

  const finalizeTrade = () => {
      setScanStep(3);
      setStatusText('SIGNAL LOCKED');
      addLog("Consensus reached. Executing strategy.");
      setConfidence(config.minAccuracy + Math.floor(Math.random() * (99 - config.minAccuracy)));
      
      const direction = Math.random() > 0.5 ? 'HIGHER' : 'LOWER';
      
      setTimeout(() => {
          onAutoTrade(direction, config.timeframes[0], investment);
          onClose();
      }, 1500);
  };

  if (!isOpen) return null;

  const renderSettingsView = () => (
      <div className="w-full h-full flex flex-col p-6 animate-in fade-in slide-in-from-right absolute inset-0 z-50 bg-[#02050A]">
          {/* Header */}
          <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-4">
              <div className="flex items-center space-x-3">
                <button onClick={() => setShowSettings(false)} className="p-2 bg-[#161F32] rounded-full text-gray-400 hover:text-white transition-colors">
                    <ChevronLeft size={20} />
                </button>
                <h2 className="text-lg font-black text-white uppercase tracking-widest">Neural Config</h2>
              </div>
              <Sliders size={20} className="text-[#315CFD]" />
          </div>

          <div className="space-y-8">
              {/* Sensitivity */}
              <div>
                  <label className="text-[10px] font-black text-[#315CFD] uppercase tracking-widest mb-3 block">Algorithm Sensitivity</label>
                  <div className="grid grid-cols-3 gap-3">
                      {['LOW', 'MED', 'HIGH'].map(level => (
                          <button
                              key={level}
                              onClick={() => setConfig({...config, sensitivity: level as any})}
                              className={`py-4 rounded-xl text-xs font-black transition-all border relative overflow-hidden group ${config.sensitivity === level ? 'bg-[#315CFD] text-white border-[#315CFD] shadow-[0_0_20px_rgba(49,92,253,0.3)]' : 'bg-[#161F32] text-gray-400 border-[#252E3E] hover:border-gray-600'}`}
                          >
                              <div className="relative z-10">{level}</div>
                              {config.sensitivity === level && <div className="absolute inset-0 bg-white/10 animate-pulse"></div>}
                          </button>
                      ))}
                  </div>
              </div>

              {/* Accuracy */}
              <div>
                  <div className="flex justify-between mb-3">
                      <label className="text-[10px] font-black text-[#315CFD] uppercase tracking-widest">Min Confidence</label>
                      <span className="text-[#00B589] font-black font-mono">{config.minAccuracy}%</span>
                  </div>
                  <input 
                      type="range" 
                      min="75" 
                      max="98" 
                      step="1"
                      value={config.minAccuracy} 
                      onChange={(e) => setConfig({...config, minAccuracy: parseInt(e.target.value)})}
                      className="w-full h-1.5 bg-[#161F32] rounded-lg appearance-none cursor-pointer accent-[#00B589]"
                  />
              </div>

              {/* Timeframes */}
              <div>
                  <label className="text-[10px] font-black text-[#315CFD] uppercase tracking-widest mb-3 block">Target Expiry</label>
                  <div className="grid grid-cols-2 gap-3">
                      {['00:01:00', '00:02:00', '00:05:00'].map(tf => (
                          <button
                              key={tf}
                              onClick={() => setConfig({...config, timeframes: [tf]})}
                              className={`py-3 px-4 rounded-xl text-xs font-bold transition-all border flex justify-between items-center ${config.timeframes.includes(tf) ? 'bg-[#315CFD]/20 border-[#315CFD] text-white' : 'bg-[#161F32] text-gray-400 border-[#252E3E] hover:border-gray-600'}`}
                          >
                              <span className="font-mono">{tf}</span>
                              {config.timeframes.includes(tf) && <CheckCircle2 size={14} className="text-[#315CFD]" />}
                          </button>
                      ))}
                  </div>
              </div>
          </div>
          
          <div className="mt-auto">
              <button 
                onClick={() => setShowSettings(false)}
                className="w-full py-4 bg-[#315CFD] hover:bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-500/20 transition-all"
              >
                  Apply Settings
              </button>
          </div>
      </div>
  );

  return (
    <div className="fixed inset-0 z-[1000] bg-[#02050A] flex flex-col items-center justify-center animate-in fade-in duration-500 overflow-hidden">
      
      {/* Dynamic Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(49,92,253,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(49,92,253,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#02050A] via-transparent to-[#02050A] pointer-events-none"></div>

      {showSettings ? renderSettingsView() : (
        <>
            {/* Top HUD */}
            <div className="absolute top-0 w-full p-6 flex justify-between items-start z-20">
                <div className="flex flex-col">
                    <div className="flex items-center space-x-2 text-[#315CFD] mb-1">
                        <BrainCircuit size={18} />
                        <h3 className="font-black text-sm tracking-[0.2em]">NEURAL ENGINE</h3>
                    </div>
                    <div className="flex items-center space-x-2 text-[10px] font-mono text-gray-500">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                        <span>ONLINE // {assetName}</span>
                    </div>
                </div>
                
                <div className="flex items-center space-x-3">
                    <div className="text-right hidden sm:block">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Balance</p>
                        <p className="text-sm font-mono font-bold text-white">{currencySymbol}{balance.toLocaleString()}</p>
                    </div>
                    <button 
                        onClick={() => !isScanning && setShowSettings(true)} 
                        disabled={isScanning}
                        className="p-3 bg-[#161F32]/50 backdrop-blur border border-[#315CFD]/30 rounded-xl text-[#315CFD] hover:bg-[#315CFD] hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        <Settings size={20} />
                    </button>
                    <button onClick={onClose} className="p-3 bg-[#161F32]/50 backdrop-blur border border-red-500/30 rounded-xl text-red-500 hover:bg-red-500 hover:text-white transition-all">
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* CENTRAL RADAR VISUAL */}
            <div className="relative w-[340px] h-[340px] flex items-center justify-center mb-8">
                {/* Rotating Rings */}
                <div className={`absolute inset-0 rounded-full border border-[#315CFD]/20 ${isScanning ? 'animate-[spin_4s_linear_infinite]' : ''}`}></div>
                <div className={`absolute inset-8 rounded-full border border-dashed border-[#315CFD]/30 ${isScanning ? 'animate-[spin_10s_linear_infinite_reverse]' : ''}`}></div>
                <div className={`absolute inset-20 rounded-full border-2 border-t-[#315CFD] border-r-transparent border-b-[#315CFD] border-l-transparent ${isScanning ? 'animate-spin' : ''}`}></div>
                
                {/* Active Scan Effect */}
                {isScanning && (
                    <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#315CFD]/5 to-transparent animate-pulse"></div>
                )}

                {/* Central HUD Data */}
                <div className="relative z-10 flex flex-col items-center justify-center text-center bg-[#02050A]/80 backdrop-blur-xl w-32 h-32 rounded-full border border-[#315CFD]/50 shadow-[0_0_30px_rgba(49,92,253,0.2)]">
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Confidence</span>
                    <span className={`text-3xl font-black font-mono tracking-tighter ${confidence > 90 ? 'text-[#00B589]' : 'text-white'}`}>
                        {confidence}%
                    </span>
                    {isScanning && <Loader2 size={16} className="text-[#315CFD] mt-2 animate-spin" />}
                </div>

                {/* Satellite Nodes (Decor) */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 w-1 h-4 bg-[#315CFD]/50"></div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-2 w-1 h-4 bg-[#315CFD]/50"></div>
                <div className="absolute left-0 top-1/2 -translate-x-2 -translate-y-1/2 w-4 h-1 bg-[#315CFD]/50"></div>
                <div className="absolute right-0 top-1/2 translate-x-2 -translate-y-1/2 w-4 h-1 bg-[#315CFD]/50"></div>
            </div>

            {/* SCANNER STATUS & INDICATORS */}
            <div className="w-full max-w-sm px-6">
                
                {/* Status Text */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center space-x-2 px-4 py-1.5 bg-[#315CFD]/10 border border-[#315CFD]/30 rounded-full">
                        <Activity size={14} className={`${isScanning ? 'text-[#00B589] animate-pulse' : 'text-gray-500'}`} />
                        <span className="text-[10px] font-black text-[#315CFD] uppercase tracking-[0.2em] animate-pulse">
                            {statusText}
                        </span>
                    </div>
                </div>

                {/* Live Indicators Grid */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                    {INDICATORS.map((ind) => {
                        const data = metrics[ind] || { val: '--', status: 'NEUTRAL' };
                        const color = data.status === 'BUY' ? 'text-[#00B589]' : data.status === 'SELL' ? 'text-[#FF4B4B]' : 'text-gray-500';
                        const bg = data.status === 'BUY' ? 'bg-[#00B589]/10 border-[#00B589]/30' : data.status === 'SELL' ? 'bg-[#FF4B4B]/10 border-[#FF4B4B]/30' : 'bg-[#161F32] border-[#252E3E]';
                        
                        return (
                            <div key={ind} className={`p-2 rounded-lg border flex flex-col items-center transition-all ${bg}`}>
                                <span className="text-[8px] font-black text-gray-400 uppercase tracking-wider mb-1">{ind}</span>
                                <span className={`text-xs font-mono font-bold ${color}`}>{data.val}</span>
                            </div>
                        );
                    })}
                </div>

                {/* System Terminal Log */}
                <div className="bg-black/50 border border-white/10 rounded-xl p-3 h-24 overflow-y-auto no-scrollbar font-mono text-[9px] text-green-500/80 mb-6 space-y-1 shadow-inner">
                    {logs.length === 0 && <span className="text-gray-600">Waiting for initialization...</span>}
                    {logs.map((log, i) => (
                        <div key={i} className="animate-in fade-in slide-in-from-left-2">{log}</div>
                    ))}
                    <div ref={logEndRef} />
                </div>

                {/* Control Bar */}
                <div className="flex items-center space-x-3">
                    <div className="flex-1 bg-[#161F32] rounded-xl px-4 py-2 border border-[#252E3E] flex items-center justify-between">
                        <span className="text-[10px] font-black text-gray-500 uppercase">Invest</span>
                        <div className="flex items-center space-x-2">
                            <span className="text-[#315CFD] font-bold text-xs">{currencySymbol}</span>
                            <input 
                                type="number" 
                                value={investment}
                                onChange={(e) => setInvestment(Number(e.target.value))}
                                disabled={isScanning}
                                className="w-16 bg-transparent text-right font-black text-white outline-none disabled:opacity-50"
                            />
                        </div>
                    </div>

                    <button 
                        onClick={startAiProcess}
                        disabled={isScanning}
                        className={`flex-[2] py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-lg transition-all active:scale-95 flex items-center justify-center space-x-2 ${
                            isScanning 
                            ? 'bg-[#161F32] text-gray-500 border border-[#252E3E] cursor-not-allowed' 
                            : 'bg-[#315CFD] text-white hover:bg-blue-600 shadow-blue-500/20'
                        }`}
                    >
                        {isScanning ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                <span>Processing</span>
                            </>
                        ) : (
                            <>
                                <Zap size={16} fill="currentColor" />
                                <span>Start Scan</span>
                            </>
                        )}
                    </button>
                </div>
                
                <p className="text-center text-[9px] text-gray-600 mt-4 uppercase font-bold tracking-wider flex items-center justify-center">
                    <Lock size={8} className="mr-1" />
                    Secure Connection Established
                </p>
            </div>
        </>
      )}
    </div>
  );
};

export default AiAnalysisOverlay;
