
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Asset, Candlestick, Trade, ActiveIndicator, DrawingObject, DrawingToolType, Point } from '../types';
import { 
    generateHistory, getDeterministicPrice, getSyncedNow
} from '../marketEngine'; 

interface Props {
  asset: Asset;
  activeTrades: Trade[];
  onPriceUpdate: (price: number) => void;
  selectedTimeframe: string;
  chartConfig: {
    type: 'candle' | 'outline';
    upColor: string;
    downColor: string;
  };
  currentPriceProp: number;
  currencySymbol: string;
  chartType: string;
  theme: 'LIGHT' | 'DARK';
  lastClosedTrade: Trade | null;
  timezone?: string;
}

const TradingChart: React.FC<Props> = ({ 
    asset, selectedTimeframe, theme, chartType, timezone = 'UTC'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Interaction State
  const zoom = useRef(60); 
  const scroll = useRef(0);       
  const isDragging = useRef(false);
  const lastMouseX = useRef(0);
  const lastTouchDist = useRef<number | null>(null);

  const [dimensions, setDimensions] = useState({ w: 0, h: 0 });
  const [isLoading, setIsLoading] = useState(true);
  
  const candlesRef = useRef<Candlestick[]>([]);
  const liveCandleRef = useRef<Candlestick | null>(null);
  
  const animationFrame = useRef<number>(0);
  const pulseRef = useRef(0);
  
  const PRICE_SCALE_WIDTH = 65; 
  const BOTTOM_GUTTER = 25; 
  const TOP_GUTTER = 20;
  
  const COLOR_UP = '#0FAF59'; 
  const COLOR_DOWN = '#FF6251'; 
  const GRID_COLOR = 'rgba(255,255,255,0.05)';
  const TEXT_COLOR = '#64748B';
  const BG_COLOR = '#02050A';
  const LIVE_LINE_COLOR = 'rgba(49, 92, 253, 0.4)';

  const getTimeframeSeconds = useCallback((tf: string) => {
    if (tf.endsWith('s')) return parseInt(tf);
    if (tf.endsWith('m')) return parseInt(tf) * 60;
    return 60; 
  }, []);

  const formatTime = (ts: number) => {
      return new Date(ts).toLocaleTimeString('en-GB', {
          timeZone: timezone, hour12: false, hour: '2-digit', minute: '2-digit'
      });
  };

  useEffect(() => {
    setIsLoading(true);
    candlesRef.current = []; 
    liveCandleRef.current = null;
    scroll.current = 0;
    const timer = setTimeout(() => {
        candlesRef.current = generateHistory(asset, selectedTimeframe, 1000);
        setIsLoading(false);
    }, 400); 
    return () => clearTimeout(timer);
  }, [asset.id, selectedTimeframe]);

  useEffect(() => {
      if (isLoading) return; 
      const interval = setInterval(() => {
          const now = getSyncedNow(); 
          const tfMs = getTimeframeSeconds(selectedTimeframe) * 1000;
          const currentSlotStart = Math.floor(now / tfMs) * tfMs;
          const targetLivePrice = getDeterministicPrice(asset, now);
          
          if (!liveCandleRef.current || liveCandleRef.current.time !== currentSlotStart) {
              if (liveCandleRef.current) candlesRef.current.push({ ...liveCandleRef.current });
              liveCandleRef.current = { time: currentSlotStart, open: targetLivePrice, high: targetLivePrice, low: targetLivePrice, close: targetLivePrice };
          } else {
              const c = liveCandleRef.current;
              c.close = targetLivePrice;
              c.high = Math.max(c.high, targetLivePrice);
              c.low = Math.min(c.low, targetLivePrice);
          }
          // Pulse animation for the live price dot
          pulseRef.current = (pulseRef.current + 0.05) % (Math.PI * 2);
      }, 30); 
      return () => clearInterval(interval);
  }, [asset, selectedTimeframe, getTimeframeSeconds, isLoading]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || dimensions.w === 0 || isLoading) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    
    const { w, h } = dimensions;
    const dpr = window.devicePixelRatio || 1;
    const curZoom = zoom.current;
    const curScroll = scroll.current;

    const mainW = w - PRICE_SCALE_WIDTH;
    const mainH = h - BOTTOM_GUTTER - TOP_GUTTER;

    let allCandles = [...candlesRef.current]; if (liveCandleRef.current) allCandles.push(liveCandleRef.current);
    const total = allCandles.length; if (total === 0) return;
    
    const candleWidth = mainW / curZoom; 
    const rightPadding = 5; 
    const viewEndIdx = total - 1 - curScroll + rightPadding;
    const viewStartIdx = viewEndIdx - curZoom;
    
    const start = Math.max(0, Math.floor(viewStartIdx));
    const end = Math.min(total - 1, Math.ceil(viewEndIdx));
    const visibleData = allCandles.slice(start, end + 1);

    if (visibleData.length === 0) return;

    let minP = Infinity, maxP = -Infinity;
    visibleData.forEach(c => { minP = Math.min(minP, c.low); maxP = Math.max(maxP, c.high); });
    const pRange = (maxP - minP) || 0.001;
    const yPad = pRange * 0.15; // Slightly more padding for the price tag
    const yMin = minP - yPad;
    const yMax = maxP + yPad;

    const getX = (idx: number) => (idx - viewStartIdx) * candleWidth;
    const getY = (p: number) => TOP_GUTTER + mainH - ((p - yMin) / (yMax - yMin)) * mainH;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = GRID_COLOR;
    ctx.lineWidth = 1;
    for(let i=0; i<=5; i++) {
        const y = TOP_GUTTER + (mainH / 5) * i;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(mainW, y); ctx.stroke();
    }

    // Candles & Time Labels
    const bodyW = Math.max(1, candleWidth * 0.8);
    const labelStep = Math.max(1, Math.floor(curZoom / 5));

    visibleData.forEach((c, i) => {
        const idx = start + i;
        const x = getX(idx);
        const color = c.close >= c.open ? COLOR_UP : COLOR_DOWN;
        
        // Wick
        ctx.strokeStyle = color;
        ctx.beginPath(); ctx.moveTo(x, getY(c.high)); ctx.lineTo(x, getY(c.low)); ctx.stroke();
        // Body
        ctx.fillStyle = color;
        const bY = Math.min(getY(c.open), getY(c.close));
        const bH = Math.max(1, Math.abs(getY(c.open) - getY(c.close)));
        ctx.fillRect(x - bodyW/2, bY, bodyW, bH);

        // Time Label
        if (idx % labelStep === 0) {
            ctx.fillStyle = TEXT_COLOR;
            ctx.font = '10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(formatTime(c.time), x, h - 8);
            // Vertical line for time
            ctx.strokeStyle = 'rgba(255,255,255,0.03)';
            ctx.beginPath(); ctx.moveTo(x, TOP_GUTTER); ctx.lineTo(x, mainH + TOP_GUTTER); ctx.stroke();
        }
    });

    // Right Scale Prices
    ctx.fillStyle = TEXT_COLOR; ctx.textAlign = 'left';
    ctx.font = '10px sans-serif';
    for(let i=0; i<=5; i++) {
        const p = yMax - (i/5)*(yMax-yMin);
        ctx.fillText(p.toFixed(asset.id.includes('jpy') ? 3 : 5), mainW + 5, TOP_GUTTER + (mainH/5)*i);
    }

    // Current Price Tag & Horizontal Line
    const lastCandle = allCandles[total-1];
    const lastP = lastCandle.close;
    const curY = getY(lastP);
    const lastX = getX(total - 1);

    // Live Price Horizontal Line
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = LIVE_LINE_COLOR;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, curY);
    ctx.lineTo(mainW, curY);
    ctx.stroke();
    ctx.setLineDash([]); // Reset dash

    // Pulsing Live Dot at the price point
    const pulse = Math.abs(Math.sin(pulseRef.current)) * 4 + 2;
    ctx.fillStyle = '#315CFD';
    ctx.beginPath();
    ctx.arc(lastX, curY, pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(lastX, curY, 2, 0, Math.PI * 2);
    ctx.fill();

    // Price Label Box
    ctx.fillStyle = '#315CFD';
    ctx.beginPath();
    ctx.moveTo(mainW, curY);
    ctx.lineTo(mainW + 5, curY - 10);
    ctx.lineTo(w - 2, curY - 10);
    ctx.lineTo(w - 2, curY + 10);
    ctx.lineTo(mainW + 5, curY + 10);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = '#fff'; 
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(lastP.toFixed(asset.id.includes('jpy') ? 3 : 5), mainW + 8, curY + 4);

  }, [dimensions, asset, isLoading, timezone]);

  // Interaction Handlers
  useEffect(() => {
    const el = containerRef.current; if(!el) return;

    const handleWheel = (e: WheelEvent) => {
        e.preventDefault();
        if (e.ctrlKey) { // Zoom
            const delta = e.deltaY > 0 ? 1.1 : 0.9;
            zoom.current = Math.min(200, Math.max(10, zoom.current * delta));
        } else { // Scroll
            scroll.current += (e.deltaX || e.deltaY) / (dimensions.w / zoom.current);
            scroll.current = Math.max(0, scroll.current);
        }
    };

    const handleMouseDown = (e: MouseEvent) => { isDragging.current = true; lastMouseX.current = e.clientX; };
    const handleMouseMove = (e: MouseEvent) => {
        if (!isDragging.current) return;
        const dx = e.clientX - lastMouseX.current;
        scroll.current += dx / (dimensions.w / zoom.current);
        scroll.current = Math.max(0, scroll.current);
        lastMouseX.current = e.clientX;
    };
    const handleMouseUp = () => { isDragging.current = false; };

    const handleTouchStart = (e: TouchEvent) => {
        if (e.touches.length === 2) {
            lastTouchDist.current = Math.hypot(e.touches[0].pageX - e.touches[1].pageX, e.touches[0].pageY - e.touches[1].pageY);
        } else {
            isDragging.current = true;
            lastMouseX.current = e.touches[0].clientX;
        }
    };

    const handleTouchMove = (e: TouchEvent) => {
        if (e.touches.length === 2 && lastTouchDist.current !== null) {
            const dist = Math.hypot(e.touches[0].pageX - e.touches[1].pageX, e.touches[0].pageY - e.touches[1].pageY);
            const delta = lastTouchDist.current / dist;
            zoom.current = Math.min(200, Math.max(10, zoom.current * delta));
            lastTouchDist.current = dist;
        } else if (isDragging.current) {
            const dx = e.touches[0].clientX - lastMouseX.current;
            scroll.current += dx / (dimensions.w / zoom.current);
            scroll.current = Math.max(0, scroll.current);
            lastMouseX.current = e.touches[0].clientX;
        }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    el.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    el.addEventListener('touchstart', handleTouchStart);
    el.addEventListener('touchmove', handleTouchMove);

    return () => {
        el.removeEventListener('wheel', handleWheel);
        el.removeEventListener('mousedown', handleMouseDown);
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        el.removeEventListener('touchstart', handleTouchStart);
        el.removeEventListener('touchmove', handleTouchMove);
    };
  }, [dimensions.w]);

  useEffect(() => {
    const obs = new ResizeObserver(entries => {
        for (let entry of entries) {
            const { width, height } = entry.contentRect;
            setDimensions({ w: width, h: height });
            if (canvasRef.current) {
                const dpr = window.devicePixelRatio || 1;
                canvasRef.current.width = width * dpr;
                canvasRef.current.height = height * dpr;
            }
        }
    });
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    let active = true; 
    const animate = () => { if(active) { render(); animationFrame.current = requestAnimationFrame(animate); } };
    animate(); return () => { active = false; cancelAnimationFrame(animationFrame.current); };
  }, [render]);

  return (
    <div className="w-full h-full relative bg-[#02050A] overflow-hidden" ref={containerRef}>
      <canvas ref={canvasRef} className="block w-full h-full relative z-10 touch-none" />
      {isLoading && <div className="absolute inset-0 z-50 flex items-center justify-center bg-main text-[#315CFD] text-xs font-bold uppercase tracking-widest animate-pulse">Loading Chart...</div>}
    </div>
  );
};

export default TradingChart;
