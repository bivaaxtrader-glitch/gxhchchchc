
import { Asset, Candlestick } from './types';

// --- TIME SYNCHRONIZATION ---
let serverTimeOffset = 0;
let globalExposureBias = 0; // Negative for DOWN pressure, Positive for UP

export const setServerTimeOffset = (offset: number) => {
    serverTimeOffset = offset;
};

// এই ফাংশনটি অ্যাডমিন বা সিস্টেম কল করবে মার্কেট ইনভেস্টিং ব্যালেন্স করার জন্য
export const setMarketBias = (bias: number) => {
    // Bias range: -1.0 (Strong Sell) to 1.0 (Strong Buy)
    globalExposureBias = bias;
};

export const getSyncedNow = () => Date.now() + serverTimeOffset;

// --- ADVANCED DETERMINISTIC HASHING ---
const cyrb128 = (str: string) => {
    let h1 = 1779033703, h2 = 3144134277,
        h3 = 1013904242, h4 = 2773480762;
    for (let i = 0, k; i < str.length; i++) {
        k = str.charCodeAt(i);
        h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
        h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
        h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
        h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
    }
    h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
    h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
    h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
    h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
    return [(h1^h2^h3^h4)>>>0, (h2^h1)>>>0, (h3^h1)>>>0, (h4^h1)>>>0];
};

const pseudoRandom = (x: number) => {
    return Math.abs(Math.sin(x * 12.9898 + 78.233) * 43758.5453) % 1;
};

const interpolatedNoise = (x: number, seed: number) => {
    const integerX = Math.floor(x);
    const fractionalX = x - integerX;
    const v1 = pseudoRandom(integerX + seed);
    const v2 = pseudoRandom(integerX + 1 + seed);
    const ft = fractionalX * Math.PI;
    const f = (1 - Math.cos(ft)) * 0.5;
    return v1 * (1 - f) + v2 * f;
};

const fbm = (x: number, seed: number, octaves: number, persistence: number, lacunarity: number) => {
    let total = 0;
    let amplitude = 1;
    let frequency = 1;
    let maxValue = 0;
    for(let i=0; i<octaves; i++) {
        total += interpolatedNoise(x * frequency, seed) * amplitude;
        maxValue += amplitude;
        amplitude *= persistence;
        frequency *= lacunarity;
    }
    return total / maxValue;
};

export const getDeterministicPrice = (asset: Asset, timeMs: number): number => {
    const seeds = cyrb128(asset.id);
    const assetSeed = (seeds[0] + seeds[1]);
    const t = timeMs / 1000;
    
    // Macro movements
    const macroTrend = Math.sin((t / 70000) + (assetSeed % 100)) * 2.5;
    const sessionTrend = fbm(t / 3000, assetSeed, 5, 0.55, 2.1) * 6.0;

    let volatilityMult = 1.9;
    if (asset.category === 'CRYPTO') volatilityMult = 4.2;
    if (asset.id.includes('otc')) volatilityMult = 3.5; // OTC gets higher volatility

    const microNoise = fbm(t / 8, assetSeed + 100, 4, 0.65, 2.8);
    const spikeNoise = Math.pow(Math.sin(t / 30 + assetSeed), 5);
    
    // --- SMART RISK BIAS INJECTION ---
    // যদি globalExposureBias নেগেটিভ হয়, তবে প্রাইস কমবে (SELL Pressure)
    // এটি ইনভেস্টমেন্ট ম্যানেজমেন্টের জন্য ব্যবহার করা হয়
    const riskControlForce = globalExposureBias * 0.008 * volatilityMult;
    
    const rawMovement = (macroTrend * 0.15) + (sessionTrend * 0.08) + 
                       ((microNoise - 0.5) * 0.012 * volatilityMult) + 
                       (spikeNoise * 0.005 * volatilityMult) + 
                       riskControlForce;
    
    let price = asset.basePrice * Math.exp(rawMovement);
    
    // Pumping/Dumping pulse effect
    const uniquePattern = Math.sin(t * 0.015 + assetSeed) * (asset.basePrice * 0.0035);
    price += uniquePattern;

    let precision = 100000;
    if (asset.id.includes('jpy') || price > 500) precision = 100;
    return Math.floor(price * precision) / precision;
};

export const getCandleForTime = (asset: Asset, timeMs: number, timeframeMs: number) => {
    const openTime = Math.floor(timeMs / timeframeMs) * timeframeMs;
    const closeTime = openTime + timeframeMs;
    const open = getDeterministicPrice(asset, openTime);
    const close = getDeterministicPrice(asset, closeTime);
    let high = Math.max(open, close);
    let low = Math.min(open, close);
    const steps = 15; // Higher steps for precise manipulation
    for (let i = 1; i < steps; i++) {
        const t = openTime + (timeframeMs * (i / steps));
        const p = getDeterministicPrice(asset, t);
        if (p > high) high = p;
        if (p < low) low = p;
    }
    return { time: openTime, open, high, low, close };
};

export const generateHistory = (asset: Asset, timeframe: string, count: number) => {
    let tfMs = 60000; 
    if (timeframe === '5s') tfMs = 5000;
    else if (timeframe === '10s') tfMs = 10000;
    else if (timeframe === '15s') tfMs = 15000;
    else if (timeframe === '30s') tfMs = 30000;
    else if (timeframe === '1m') tfMs = 60000;
    else if (timeframe === '2m') tfMs = 120000;
    else if (timeframe === '5m') tfMs = 300000;
    else if (timeframe === '15m') tfMs = 900000;
    
    const now = getSyncedNow();
    const candles = [];
    const currentSlot = Math.floor(now / tfMs) * tfMs;
    for (let i = count; i > 0; i--) {
        const t = currentSlot - (i * tfMs);
        const candle = getCandleForTime(asset, t, tfMs);
        candles.push(candle);
    }
    return candles;
};

export const calculateSMA = (data: (number | null)[], period: number) => {
    const sma: (number | null)[] = [];
    for(let i=0; i<data.length; i++) {
        if(i < period - 1 || data[i] === null) { sma.push(null); continue; }
        let sum = 0;
        let count = 0;
        for(let j=0; j<period; j++) {
            if(data[i-j] !== null) {
                sum += data[i-j]!;
                count++;
            }
        }
        sma.push(count === period ? sum / period : null);
    }
    return sma;
};
export const calculateEMA = (data: number[], period: number) => {
    const k = 2 / (period + 1);
    const ema: (number | null)[] = [];
    let prevEma: number | null = null;
    for (let i = 0; i < data.length; i++) {
        if (i < period - 1) { ema.push(null); continue; }
        if (prevEma === null) {
            let sum = 0;
            for(let j=0; j<period; j++) sum += data[i-j];
            prevEma = sum / period;
        } else {
            prevEma = (data[i] * k) + (prevEma * (1 - k));
        }
        ema.push(prevEma);
    }
    return ema;
};
const calculateSMMA = (data: number[], period: number) => {
    const smma: (number | null)[] = [];
    let prevSmma: number | null = null;
    for(let i=0; i<data.length; i++) {
        if(i < period - 1) { smma.push(null); continue; }
        if(prevSmma === null) {
            let sum = 0;
            for(let j=0; j<period; j++) sum += data[i-j];
            prevSmma = sum / period;
        } else {
            prevSmma = (prevSmma * (period - 1) + data[i]) / period;
        }
        smma.push(prevSmma);
    }
    return smma;
};
export const calculateBollinger = (data: Candlestick[], period: number = 20, stdDevMultiplier: number = 2) => {
    const closePrices = data.map(c => c.close);
    const sma = calculateSMA(closePrices, period);
    const bands: { upper: number | null, middle: number | null, lower: number | null }[] = [];
    for (let i = 0; i < data.length; i++) {
        if (i < period - 1 || sma[i] === null) { bands.push({ upper: null, middle: null, lower: null }); continue; }
        let sumSqDiff = 0;
        for (let j = 0; j < period; j++) { sumSqDiff += Math.pow(closePrices[i - j] - sma[i]!, 2); }
        const stdDev = Math.sqrt(sumSqDiff / period);
        bands.push({ upper: sma[i]! + (stdDev * stdDevMultiplier), middle: sma[i]!, lower: sma[i]! - (stdDev * stdDevMultiplier) });
    }
    return bands;
};
export const calculateParabolicSAR = (data: Candlestick[], startStep: number = 0.02, maxStep: number = 0.2) => {
    const sar: (number | null)[] = [];
    if(data.length === 0) return [];
    let isUptrend = true; let ep = data[0].high; let af = startStep; let currentSar = data[0].low;
    sar.push(currentSar);
    for (let i = 1; i < data.length; i++) {
        const prevSar = currentSar;
        currentSar = prevSar + af * (ep - prevSar);
        if (isUptrend) {
            if(i >= 1) currentSar = Math.min(currentSar, data[i-1].low);
            if(i >= 2) currentSar = Math.min(currentSar, data[i-2].low);
            if (data[i].low < currentSar) { isUptrend = false; currentSar = ep; ep = data[i].low; af = startStep; }
            else { if (data[i].high > ep) { ep = data[i].high; af = Math.min(maxStep, af + startStep); } }
        } else {
            if(i >= 1) currentSar = Math.max(currentSar, data[i-1].high);
            if(i >= 2) currentSar = Math.max(currentSar, data[i-2].high);
            if (data[i].high > currentSar) { isUptrend = true; currentSar = ep; ep = data[i].high; af = startStep; }
            else { if (data[i].low < ep) { ep = data[i].low; af = Math.min(maxStep, af + startStep); } }
        }
        sar.push(currentSar);
    }
    return sar;
};
export const calculateAlligator = (data: Candlestick[]) => {
    const medianPrices = data.map(c => (c.high + c.low) / 2);
    const jawRaw = calculateSMMA(medianPrices, 13);
    const teethRaw = calculateSMMA(medianPrices, 8);
    const lipsRaw = calculateSMMA(medianPrices, 5);
    return { jaw: jawRaw, teeth: teethRaw, lips: lipsRaw, jawShift: 8, teethShift: 5, lipsShift: 3 };
};
export const calculateZigZag = (data: Candlestick[], deviation: number = 5, depth: number = 12) => {
    const points: { index: number, price: number, type: 'H' | 'L' }[] = [];
    const zigzagLine: (number | null)[] = new Array(data.length).fill(null);
    let trend: 'UP' | 'DOWN' | null = null;
    let lastHigh = data[0].high; let lastHighIdx = 0;
    let lastLow = data[0].low; let lastLowIdx = 0;
    for(let i=0; i<data.length; i++) {
        const c = data[i];
        if (trend === null) {
            if (c.high > lastHigh) { lastHigh = c.high; lastHighIdx = i; }
            if (c.low < lastLow) { lastLow = c.low; lastLowIdx = i; }
            if (c.high > lastLow * (1 + deviation/100)) {
                trend = 'UP'; points.push({index: lastLowIdx, price: lastLow, type: 'L'}); points.push({index: i, price: c.high, type: 'H'}); lastHigh = c.high; lastHighIdx = i;
            } else if (c.low < lastHigh * (1 - deviation/100)) {
                trend = 'DOWN'; points.push({index: lastHighIdx, price: lastHigh, type: 'H'}); points.push({index: i, price: c.low, type: 'L'}); lastLow = c.low; lastLowIdx = i;
            }
        } 
        else if (trend === 'UP') {
            if (c.high > lastHigh) { lastHigh = c.high; lastHighIdx = i; points[points.length-1] = {index: i, price: c.high, type: 'H'}; }
            else if (c.low < lastHigh * (1 - deviation/100)) { trend = 'DOWN'; points.push({index: i, price: c.low, type: 'L'}); lastLow = c.low; lastLowIdx = i; }
        } 
        else if (trend === 'DOWN') {
            if (c.low < lastLow) { lastLow = c.low; lastLowIdx = i; points[points.length-1] = {index: i, price: c.low, type: 'L'}; }
            else if (c.high > lastLow * (1 + deviation/100)) { trend = 'UP'; points.push({index: i, price: c.high, type: 'H'}); lastHigh = c.high; lastHighIdx = i; }
        }
    }
    for (let i = 0; i < points.length - 1; i++) {
        const start = points[i]; const end = points[i+1];
        const steps = end.index - start.index; const diff = end.price - start.price;
        for (let j = 0; j <= steps; j++) { zigzagLine[start.index + j] = start.price + (diff * (j/steps)); }
    }
    return zigzagLine;
};
export const calculateFractals = (data: Candlestick[]) => {
    const upFractals: (number | null)[] = new Array(data.length).fill(null);
    const downFractals: (number | null)[] = new Array(data.length).fill(null);
    if (data.length < 5) return { up: upFractals, down: downFractals };
    for(let i = 2; i < data.length - 2; i++) {
        const h = data[i].high; const l = data[i].low;
        if(h > data[i-1].high && h > data[i-2].high && h > data[i+1].high && h > data[i+2].high) { upFractals[i] = h; }
        if(l < data[i-1].low && l < data[i-2].low && l < data[i+1].low && l < data[i+2].low) { downFractals[i] = l; }
    }
    return { up: upFractals, down: downFractals };
};
export const calculateDonchian = (data: Candlestick[], period: number = 20) => {
    const upper: (number | null)[] = []; const lower: (number | null)[] = []; const middle: (number | null)[] = [];
    for (let i = 0; i < data.length; i++) {
        if (i < period - 1) { upper.push(null); lower.push(null); middle.push(null); continue; }
        let maxH = -Infinity; let minL = Infinity;
        for(let j = 0; j < period; j++) { maxH = Math.max(maxH, data[i-j].high); minL = Math.min(minL, data[i-j].low); }
        upper.push(maxH); lower.push(minL); middle.push((maxH + minL) / 2);
    }
    return { upper, lower, middle };
};
export const calculateIchimoku = (data: Candlestick[]) => {
    const getHLAvg = (idx: number, p: number) => {
        if(idx < p - 1) return null;
        let h = -Infinity, l = Infinity;
        for(let j=0; j<p; j++) { h = Math.max(h, data[idx-j].high); l = Math.min(l, data[idx-j].low); }
        return (h + l) / 2;
    };
    const tenkan: (number | null)[] = []; const kijun: (number | null)[] = []; const spanA: (number | null)[] = []; const spanB: (number | null)[] = []; const chikou: (number | null)[] = [];
    for(let i=0; i<data.length; i++) {
        tenkan.push(getHLAvg(i, 9)); kijun.push(getHLAvg(i, 26));
        const t = tenkan[i]; const k = kijun[i];
        if(t !== null && k !== null) { spanA.push((t + k) / 2); } else { spanA.push(null); }
        spanB.push(getHLAvg(i, 52)); chikou.push(data[i].close);
    }
    return { tenkan, kijun, spanA, spanB, chikou };
};
export const calculateATR = (data: Candlestick[], period: number = 14) => {
    const tr: number[] = [];
    for(let i=0; i<data.length; i++) {
        if(i===0) { tr.push(data[i].high - data[i].low); continue; }
        const hl = data[i].high - data[i].low;
        const hc = Math.abs(data[i].high - data[i-1].close);
        const lc = Math.abs(data[i].low - data[i-1].close);
        tr.push(Math.max(hl, hc, lc));
    }
    let atr: (number | null)[] = []; let prevAtr = 0;
    let sum = 0; for(let i=0; i<period; i++) sum += tr[i];
    prevAtr = sum / period;
    for(let i=0; i<data.length; i++) {
        if(i < period - 1) { atr.push(null); continue; }
        if(i === period - 1) { atr.push(prevAtr); continue; }
        prevAtr = (prevAtr * (period - 1) + tr[i]) / period;
        atr.push(prevAtr);
    }
    return atr;
};
export const calculateSupertrend = (data: Candlestick[], period: number = 10, multiplier: number = 3) => {
    const atr = calculateATR(data, period);
    const supertrend: (number | null)[] = []; const directions: (1 | -1)[] = [];
    let prevUpper = 0; let prevLower = 0; let prevDir: 1 | -1 = 1;
    for (let i = 0; i < data.length; i++) {
        if (i < period || atr[i] === null) { supertrend.push(null); directions.push(1); continue; }
        const h = data[i].high; const l = data[i].low; const c = data[i].close; const hl2 = (h + l) / 2; const currentAtr = atr[i]!;
        let basicUpper = hl2 + (multiplier * currentAtr); let basicLower = hl2 - (multiplier * currentAtr);
        let finalUpper = basicUpper; let finalLower = basicLower;
        const prevC = data[i-1].close;
        if (basicUpper < prevUpper || prevC > prevUpper) { finalUpper = basicUpper; } else { finalUpper = prevUpper; }
        if (basicLower > prevLower || prevC < prevLower) { finalLower = basicLower; } else { finalLower = prevLower; }
        let dir: 1 | -1 = prevDir;
        if (prevDir === 1 && c < finalLower) { dir = -1; } else if (prevDir === -1 && c > finalUpper) { dir = 1; }
        const st = dir === 1 ? finalLower : finalUpper;
        supertrend.push(st); directions.push(dir);
        prevUpper = finalUpper; prevLower = finalLower; prevDir = dir;
    }
    return { supertrend, directions };
};
export const calculateRSI = (data: Candlestick[], period: number = 14) => {
    const rsi: (number | null)[] = []; let gains = 0; let losses = 0;
    for (let i = 0; i < data.length; i++) {
        if (i === 0) { rsi.push(null); continue; }
        const change = data[i].close - data[i-1].close;
        const gain = Math.max(0, change); const loss = Math.max(0, -change);
        if (i < period) { gains += gain; losses += loss; rsi.push(null); }
        else if (i === period) { gains /= period; losses /= period; const rs = gains / (losses || 1); rsi.push(100 - (100 / (1 + rs))); }
        else { gains = (gains * (period - 1) + gain) / period; losses = (losses * (period - 1) + loss) / period; const rs = gains / (losses || 1); rsi.push(100 - (100 / (1 + rs))); }
    }
    return rsi;
};
export const calculateMACD = (data: Candlestick[], fast: number = 12, slow: number = 26, signal: number = 9) => {
    const closePrices = data.map(c => c.close);
    const emaFast = calculateEMA(closePrices, fast);
    const emaSlow = calculateEMA(closePrices, slow);
    const macdLine: (number | null)[] = [];
    for(let i=0; i<data.length; i++) {
        if(emaFast[i] !== null && emaSlow[i] !== null) macdLine.push(emaFast[i]! - emaSlow[i]!); else macdLine.push(null);
    }
    const validMacd = macdLine.filter(x => x !== null) as number[];
    const signalLineRaw = calculateEMA(validMacd, signal);
    const signalLine: (number | null)[] = Array(data.length - validMacd.length).fill(null).concat(signalLineRaw);
    const histogram: (number | null)[] = [];
    for(let i=0; i<data.length; i++) {
        if(macdLine[i] !== null && signalLine[i] !== null) histogram.push(macdLine[i]! - signalLine[i]!); else histogram.push(null);
    }
    return { macd: macdLine, signal: signalLine, histogram };
};
export const calculateStochastic = (data: Candlestick[], kPeriod: number = 14, dPeriod: number = 3, smooth: number = 3) => {
    const kLine: (number | null)[] = [];
    for(let i=0; i<data.length; i++) {
        if(i < kPeriod - 1) { kLine.push(null); continue; }
        let highest = -Infinity; let lowest = Infinity;
        for(let j=0; j<kPeriod; j++) { highest = Math.max(highest, data[i-j].high); lowest = Math.min(lowest, data[i-j].low); }
        const current = data[i].close; const k = ((current - lowest) / (highest - lowest || 1)) * 100; kLine.push(k);
    }
    const kSmooth = calculateSMA(kLine, smooth); const dLine = calculateSMA(kSmooth, dPeriod);
    return { k: kSmooth, d: dLine };
};
export const calculateCCI = (data: Candlestick[], period: number = 20) => {
    const tp = data.map(c => (c.high + c.low + c.close) / 3);
    const smaTP = calculateSMA(tp, period);
    const cci: (number | null)[] = [];
    for(let i=0; i<data.length; i++) {
        if(smaTP[i] === null) { cci.push(null); continue; }
        let meanDev = 0; for(let j=0; j<period; j++) { meanDev += Math.abs(tp[i-j] - smaTP[i]!); } meanDev /= period;
        cci.push((tp[i] - smaTP[i]!) / (0.015 * meanDev || 1));
    }
    return cci;
};
export const calculateMomentum = (data: Candlestick[], period: number = 14) => {
    const mom: (number | null)[] = [];
    for(let i=0; i<data.length; i++) {
        if(i < period) { mom.push(null); continue; }
        mom.push(data[i].close - data[i-period].close);
    }
    return mom;
};
export const calculateBullsPower = (data: Candlestick[], period: number = 13) => {
    const ema = calculateEMA(data.map(c => c.close), period);
    const bulls: (number | null)[] = [];
    for(let i=0; i<data.length; i++) {
        if(ema[i] === null) { bulls.push(null); continue; }
        bulls.push(data[i].high - ema[i]!);
    }
    return bulls;
};
export const calculateBearsPower = (data: Candlestick[], period: number = 13) => {
    const ema = calculateEMA(data.map(c => c.close), period);
    const bears: (number | null)[] = [];
    for(let i=0; i<data.length; i++) {
        if(ema[i] === null) { bears.push(null); continue; }
        bears.push(data[i].low - ema[i]!);
    }
    return bears;
};
export const calculateDeMarker = (data: Candlestick[], period: number = 14) => {
    const deMax: number[] = []; const deMin: number[] = [];
    for(let i=0; i<data.length; i++) {
        if(i===0) { deMax.push(0); deMin.push(0); continue; }
        deMax.push(data[i].high > data[i-1].high ? data[i].high - data[i-1].high : 0);
        deMin.push(data[i].low < data[i-1].low ? data[i-1].low - data[i].low : 0);
    }
    const smaMax = calculateSMA(deMax, period); const smaMin = calculateSMA(deMin, period);
    const dem: (number | null)[] = [];
    for(let i=0; i<data.length; i++) {
        if(smaMax[i] === null || smaMin[i] === null) { dem.push(null); continue; }
        dem.push(smaMax[i]! / (smaMax[i]! + smaMin[i]! || 1));
    }
    return dem;
};
export const calculateADX = (data: Candlestick[], period: number = 14) => {
    const tr: number[] = []; const plusDM: number[] = []; const minusDM: number[] = [];
    for(let i=0; i<data.length; i++) {
        if(i===0) { tr.push(0); plusDM.push(0); minusDM.push(0); continue; }
        const hl = data[i].high - data[i].low;
        const hc = Math.abs(data[i].high - data[i-1].close);
        const lc = Math.abs(data[i].low - data[i-1].close);
        tr.push(Math.max(hl, hc, lc));
        const up = data[i].high - data[i-1].high; const down = data[i-1].low - data[i].low;
        plusDM.push((up > down && up > 0) ? up : 0); minusDM.push((down > up && down > 0) ? down : 0);
    }
    const trSmooth = calculateSMA(tr, period); const plusDMSmooth = calculateSMA(plusDM, period); const minusDMSmooth = calculateSMA(minusDM, period);
    const plusDI: (number | null)[] = []; const minusDI: (number | null)[] = []; const dx: (number | null)[] = [];
    for(let i=0; i<data.length; i++) {
        if(trSmooth[i]) {
            const pDI = (plusDMSmooth[i]! / trSmooth[i]!) * 100; const mDI = (minusDMSmooth[i]! / trSmooth[i]!) * 100;
            plusDI.push(pDI); minusDI.push(mDI);
            const diff = Math.abs(pDI - mDI); const sum = pDI + mDI;
            dx.push((diff / (sum || 1)) * 100);
        } else { plusDI.push(null); minusDI.push(null); dx.push(null); }
    }
    const adx = calculateSMA(dx, period);
    return { adx, plusDI, minusDI };
};
