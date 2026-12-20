
import React, { useEffect, useRef, useState } from 'react';
import { X, ArrowUp, ArrowDown, Clock, Hash, DollarSign, Target, Calendar } from 'lucide-react';
import { Trade } from '../types';
import { ASSETS } from '../constants';
import { getDeterministicPrice } from '../marketEngine';
import FlagIcon from './FlagIcon';

interface Props {
  trade: Trade;
  onClose: () => void;
}

const TradeDetailsModal: React.FC<Props> = ({ trade, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const asset = ASSETS.find(a => a.name === trade.asset);
  
  useEffect(() => {
    if (!canvasRef.current || !asset) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dimensions
    const w = canvas.width = canvas.clientWidth * 2;
    const h = canvas.height = canvas.clientHeight * 2;
    ctx.scale(2, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    // Generate Data Points for the trade duration
    const startTime = trade.timestamp;
    const endTime = trade.expiry;
    const duration = endTime - startTime;
    const steps = 100; // Resolution
    const dataPoints: { t: number, p: number }[] = [];

    let minP = Infinity, maxP = -Infinity;

    for (let i = 0; i <= steps; i++) {
        const t = startTime + (duration * (i / steps));
        const p = getDeterministicPrice(asset, t);
        dataPoints.push({ t, p });
        if (p < minP) minP = p;
        if (p > maxP) maxP = p;
    }

    // Include Entry Price in range to ensure line is visible
    minP = Math.min(minP, trade.entryPrice);
    maxP = Math.max(maxP, trade.entryPrice);

    // Add padding
    const range = maxP - minP || 1;
    const padding = range * 0.2;
    const yMin = minP - padding;
    const yMax = maxP + padding;
    const yRange = yMax - yMin;

    // Helpers
    const getX = (t: number) => ((t - startTime) / duration) * width;
    const getY = (p: number) => height - ((p - yMin) / yRange) * height;

    // Draw Background
    ctx.clearRect(0, 0, width, height);
    
    // Draw Grid
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for(let i=1; i<5; i++) {
        const y = (height/5) * i;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
    }
    for(let i=1; i<5; i++) {
        const x = (width/5) * i;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
    }
    ctx.stroke();

    // Draw Entry Line (Dotted)
    const entryY = getY(trade.entryPrice);
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1;
    ctx.moveTo(0, entryY);
    ctx.lineTo(width, entryY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Price Curve
    ctx.beginPath();
    ctx.lineWidth = 3;
    const isWin = trade.status === 'WON';
    ctx.strokeStyle = '#3B82F6'; // Blue line for path

    dataPoints.forEach((pt, i) => {
        const x = getX(pt.t);
        const y = getY(pt.p);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Area Fill
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, 'rgba(59, 130, 246, 0.2)');
    grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Start Dot
    const startX = getX(startTime);
    const startY = getY(dataPoints[0].p);
    ctx.beginPath();
    ctx.fillStyle = '#fff';
    ctx.arc(startX, startY, 4, 0, Math.PI * 2);
    ctx.fill();

    // End Dot (Result)
    const endX = getX(endTime);
    const endY = getY(trade.exitPrice || dataPoints[dataPoints.length-1].p);
    ctx.beginPath();
    ctx.fillStyle = isWin ? '#10B981' : '#EF4444';
    ctx.arc(endX, endY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Entry Price Label
    ctx.fillStyle = '#94A3B8';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(trade.entryPrice.toFixed(5), width - 5, entryY - 5);

  }, [trade, asset]);

  if (!asset) return null;

  const isWin = trade.status === 'WON';
  const durationSec = Math.floor((trade.expiry - trade.timestamp) / 1000);
  const durationStr = new Date(durationSec * 1000).toISOString().substr(11, 8);
  const symbol = trade.currencySymbol || '$';
  const profit = trade.payout ? trade.payout - trade.amount : -trade.amount;

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in zoom-in duration-300">
      <div className="bg-[#0B1222] w-full max-w-sm rounded-[2rem] overflow-hidden border border-[#1E293B] shadow-2xl relative">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#1E293B] flex items-center justify-between bg-[#161F32]">
           <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-white">Trade Result</h2>
              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${isWin ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                  {isWin ? 'WON' : 'LOST'}
              </span>
           </div>
           <button onClick={onClose} className="p-1.5 bg-[#0B1222] rounded-full text-gray-400 hover:text-white transition-colors">
              <X size={18} />
           </button>
        </div>

        {/* Top Info */}
        <div className="p-5 pb-2">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-3">
                    <FlagIcon symbol={asset.symbol} size="lg" />
                    <div>
                        <h3 className="text-lg font-black text-white">{asset.name}</h3>
                        <div className="flex items-center space-x-2 text-xs text-gray-400 mt-0.5">
                            <Clock size={12} />
                            <span className="font-mono">{durationStr}</span>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Profit</p>
                    <p className={`text-xl font-black ${isWin ? 'text-green-500' : 'text-red-500'}`}>
                        {profit >= 0 ? '+' : ''}{symbol}{Math.abs(profit).toLocaleString(undefined, {minimumFractionDigits: 2})}
                    </p>
                </div>
            </div>

            {/* Price Grid */}
            <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-[#161F32] p-3 rounded-xl border border-[#252E3E]">
                    <p className="text-[9px] font-bold text-gray-500 uppercase">Opening</p>
                    <p className="text-sm font-bold text-white font-mono mt-0.5">{trade.entryPrice}</p>
                    <p className="text-[9px] text-gray-500 mt-1">{new Date(trade.timestamp).toLocaleTimeString()}</p>
                </div>
                <div className="bg-[#161F32] p-3 rounded-xl border border-[#252E3E]">
                    <p className="text-[9px] font-bold text-gray-500 uppercase">Closing</p>
                    <p className={`text-sm font-bold font-mono mt-0.5 ${isWin ? 'text-green-500' : 'text-red-500'}`}>
                        {trade.exitPrice?.toFixed(5)}
                    </p>
                    <p className="text-[9px] text-gray-500 mt-1">{new Date(trade.expiry).toLocaleTimeString()}</p>
                </div>
            </div>
        </div>

        {/* Chart Area */}
        <div className="h-48 w-full bg-[#0F172A] relative border-t border-b border-[#1E293B]">
            <canvas ref={canvasRef} className="w-full h-full block" />
            <div className="absolute bottom-2 left-4 text-[10px] font-bold text-white flex items-center space-x-1 opacity-50">
               <div className="w-4 h-4 bg-[#315CFD] rounded-full flex items-center justify-center">
                  <span className="text-[8px]">H</span>
               </div>
               <span>Hamproo</span>
            </div>
            <div className="absolute bottom-2 right-4 text-[10px] font-mono text-gray-500">
               {new Date(trade.expiry).toLocaleTimeString()}
            </div>
        </div>

        {/* Footer Details */}
        <div className="p-5 bg-[#161F32]">
            <div className="grid grid-cols-2 gap-y-3 text-sm">
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Trade ID</span>
                    <span className="font-mono text-white text-xs">{trade.id}</span>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Status</span>
                    <span className={`font-black text-xs ${isWin ? 'text-green-500' : 'text-red-500'}`}>
                        {isWin ? 'PROFIT' : 'LOSS'}
                    </span>
                </div>
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Invested</span>
                    <span className="font-bold text-white">{symbol}{trade.amount.toLocaleString()}</span>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Total Payout</span>
                    <span className="font-bold text-[#FCD535]">{symbol}{(trade.payout || 0).toLocaleString()}</span>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default TradeDetailsModal;
