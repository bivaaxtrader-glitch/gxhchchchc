
import React, { useState, useEffect, useMemo } from 'react';
import { X, Gift, Sparkles, Loader2, AlertCircle, Coins, CheckCircle2 } from 'lucide-react';
import { db, auth } from '../firebase';
import { doc, getDoc, updateDoc, increment, collection, query, where, getDocs, setDoc } from 'firebase/firestore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onWin: (amount: number) => void;
}

// Prizes Config - Ordered Clockwise
const PRIZES = [
  { id: '1', amount: 1, label: '৳1', color: '#6366F1', text: 'white' },        
  { id: '2', amount: 5000, label: '৳5k', color: '#F59E0B', text: 'black' },   
  { id: '3', amount: 20, label: '৳20', color: '#10B981', text: 'white' },     
  { id: '4', amount: 10000, label: '৳10k', color: '#EF4444', text: 'white' }, 
  { id: '5', amount: 30, label: '৳30', color: '#8B5CF6', text: 'white' },     
  { id: '6', amount: 1000, label: '৳1k', color: '#EC4899', text: 'white' },   
  { id: '7', amount: 5, label: '৳5', color: '#3B82F6', text: 'white' },        
  { id: '8', amount: 50, label: '৳50', color: '#FCD34D', text: 'black' }      
];

const DailySpinOverlay: React.FC<Props> = ({ isOpen, onClose, onWin }) => {
  const [canSpin, setCanSpin] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winAmount, setWinAmount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [nextSpinTime, setNextSpinTime] = useState<string | null>(null);
  
  const WHEEL_SIZE = 340;
  const CENTER = WHEEL_SIZE / 2;
  const RADIUS = WHEEL_SIZE / 2 - 10; // Padding

  useEffect(() => {
    if (!isOpen || !auth.currentUser) return;

    const checkEligibility = async () => {
        setLoading(true);
        try {
            const userRef = doc(db, "users", auth.currentUser!.uid);
            const snap = await getDoc(userRef);
            
            if (snap.exists()) {
                const lastSpin = snap.data().lastSpinTime || 0;
                const now = Date.now();
                const oneDay = 24 * 60 * 60 * 1000;

                if (now - lastSpin > oneDay) {
                    setCanSpin(true);
                    setNextSpinTime(null);
                } else {
                    setCanSpin(false);
                    const nextTime = new Date(lastSpin + oneDay);
                    setNextSpinTime(nextTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }));
                }
            } else {
                // If user doc doesn't exist, create it or allow spin
                setCanSpin(true);
            }
        } catch (e: any) {
            console.error("Spin check failed", e.message || String(e));
            // Fallback: Allow spin if error (to not block user) but warn? No, better to fail safe.
            setCanSpin(false); 
        }
        setLoading(false);
    };

    checkEligibility();
  }, [isOpen]);

  const spinWheel = async () => {
    if (!canSpin || isSpinning || !auth.currentUser) return;

    setIsSpinning(true);

    try {
        const uid = auth.currentUser.uid;
        
        // 1. Determine User Status (Depositor vs Free)
        let hasDeposited = false;
        try {
            const userDoc = await getDoc(doc(db, "users", uid));
            if (userDoc.exists()) {
                const data = userDoc.data();
                if (data.totalDeposited && data.totalDeposited > 0) hasDeposited = true;
            }
            if (!hasDeposited) {
                const q = query(collection(db, "transactions"), where("userId", "==", uid), where("type", "==", "DEPOSIT"), where("status", "==", "COMPLETED"));
                const txSnap = await getDocs(q);
                if (!txSnap.empty) hasDeposited = true;
            }
        } catch(e: any) { console.error("Deposit check error", e.message || String(e)); }

        // 2. Select Prize Index
        let winningIndex = 0; // Default ৳1 (Index 0)
        
        if (!hasDeposited) {
            winningIndex = 0; // Always ৳1 for free users
        } else {
            // Depositors can win: ৳5 (Index 6), ৳20 (Index 2), ৳30 (Index 4)
            // Weighted random
            const r = Math.random();
            if (r < 0.5) winningIndex = 6; // 50% chance for ৳5
            else if (r < 0.8) winningIndex = 2; // 30% chance for ৳20
            else winningIndex = 4; // 20% chance for ৳30
        }

        // 3. Calculate Rotation
        // We render segments starting from -90deg (Top) clockwise.
        // Segment 0 center is at: -90 + (360/8)/2 = -67.5 deg.
        // Wait, simpler SVG logic: 
        // Segment 0 is drawn from angle 0 to 45 (where 0 is 3 o'clock).
        // Let's stick to the SVG render logic below: 
        // Segment i spans [i*angle, (i+1)*angle].
        // To align segment i to Top (270 deg or -90 deg):
        // Target Angle = 270.
        // Center of Segment i = i * 45 + 22.5.
        // Rotation needed = Target - Center = 270 - (i * 45 + 22.5).
        // Add random full spins (e.g. 5 * 360).
        
        const segmentAngle = 360 / PRIZES.length;
        const prizeCenterAngle = (winningIndex * segmentAngle) + (segmentAngle / 2);
        const targetPointerAngle = 270; // Top
        
        let delta = targetPointerAngle - prizeCenterAngle;
        const fullSpins = 360 * 8; 
        
        const finalRotation = fullSpins + delta;

        setRotation(finalRotation);

        // 4. End Spin
        setTimeout(async () => {
            const prize = PRIZES[winningIndex];
            setWinAmount(prize.amount);
            setCanSpin(false);
            setIsSpinning(false);

            try {
                const userRef = doc(db, "users", uid);
                // Ensure document exists
                const userSnap = await getDoc(userRef);
                if (!userSnap.exists()) {
                    await setDoc(userRef, { 
                        uid: uid,
                        realBalance: prize.amount, 
                        lastSpinTime: Date.now() 
                    }, { merge: true });
                } else {
                    await updateDoc(userRef, {
                        realBalance: increment(prize.amount),
                        lastSpinTime: Date.now()
                    });
                }
                onWin(prize.amount);
            } catch (e: any) {
                console.error("DB Update Failed", e.message || String(e));
            }
        }, 5000);

    } catch (e: any) {
        console.error("Spin Logic Failed", e.message || String(e));
        setIsSpinning(false);
    }
  };

  const WheelSVG = useMemo(() => {
      const anglePerSeg = 360 / PRIZES.length;
      
      const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
          const start = polarToCartesian(x, y, radius, endAngle);
          const end = polarToCartesian(x, y, radius, startAngle);
          const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
          return [
              "M", start.x, start.y, 
              "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
              "L", x, y,
              "L", start.x, start.y
          ].join(" ");
      };

      function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
        const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
        return {
          x: centerX + (radius * Math.cos(angleInRadians)),
          y: centerY + (radius * Math.sin(angleInRadians))
        };
      }

      return (
          <svg viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`} className="w-full h-full transform transition-all ease-out duration-[5000ms]" style={{ transform: `rotate(${rotation}deg)` }}>
              {PRIZES.map((prize, i) => {
                  const startAngle = i * anglePerSeg;
                  const endAngle = (i + 1) * anglePerSeg;
                  const midAngle = startAngle + (anglePerSeg / 2);
                  
                  // Text Position
                  const textPos = polarToCartesian(CENTER, CENTER, RADIUS * 0.75, midAngle);
                  
                  return (
                      <g key={prize.id}>
                          <path 
                            d={describeArc(CENTER, CENTER, RADIUS, startAngle, endAngle)} 
                            fill={prize.color} 
                            stroke="#1E2329" 
                            strokeWidth="2"
                          />
                          <text 
                            x={textPos.x} 
                            y={textPos.y} 
                            fill={prize.text} 
                            fontSize="16" 
                            fontWeight="900" 
                            textAnchor="middle" 
                            dominantBaseline="middle"
                            transform={`rotate(${midAngle}, ${textPos.x}, ${textPos.y})`}
                          >
                              {prize.label}
                          </text>
                      </g>
                  );
              })}
          </svg>
      );
  }, [rotation]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
      
      {/* WIN POPUP */}
      {winAmount !== null && (
          <div className="absolute inset-0 z-[610] flex items-center justify-center bg-black/80 animate-in zoom-in duration-500">
              <div className="bg-gradient-to-br from-[#161F32] to-[#0F172A] border-2 border-[#FCD535] p-8 rounded-[2.5rem] text-center relative overflow-hidden shadow-[0_0_100px_rgba(252,213,53,0.4)] max-w-sm w-full mx-4">
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 animate-pulse"></div>
                  <div className="relative z-10">
                      <div className="w-20 h-20 bg-[#FCD535] rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl animate-bounce">
                          <Gift size={40} className="text-black" />
                      </div>
                      <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-2">Awesome!</h2>
                      <p className="text-gray-400 text-sm mb-6 font-medium">You've successfully claimed</p>
                      <div className="text-6xl font-black text-[#FCD535] mb-8 drop-shadow-lg tracking-tighter">৳{winAmount}</div>
                      <button onClick={() => { setWinAmount(null); onClose(); }} className="w-full py-4 bg-[#FCD535] hover:bg-yellow-400 text-black font-black uppercase tracking-widest rounded-2xl transition-all active:scale-95 shadow-lg">
                          Add to Wallet
                      </button>
                  </div>
              </div>
          </div>
      )}

      <div className="relative w-full max-w-md flex flex-col items-center">
         <button onClick={onClose} className="absolute top-0 right-0 p-2 text-gray-400 hover:text-white z-10 bg-[#1E2329] rounded-full border border-[#2B3139]">
             <X size={24} />
         </button>

         <div className="text-center mb-8">
             <div className="inline-flex items-center space-x-2 bg-[#FCD535]/10 text-[#FCD535] px-4 py-1.5 rounded-full border border-[#FCD535]/20 mb-3 animate-pulse">
                 <Sparkles size={14} fill="currentColor" />
                 <span className="text-xs font-black uppercase tracking-widest">Daily Jackpot</span>
             </div>
             <h2 className="text-3xl font-black text-white uppercase tracking-tight leading-none mb-2">Spin & Win</h2>
             <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Guaranteed Prize Every Day</p>
         </div>

         {/* WHEEL CONTAINER */}
         <div className="relative mb-10" style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}>
             {/* Pointer */}
             <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-20">
                 <div className="w-12 h-14 bg-gradient-to-b from-[#FCD535] to-[#F59E0B] [clip-path:polygon(100%_0,0_0,50%_100%)] drop-shadow-xl filter drop-shadow-lg"></div>
             </div>
             {/* Wheel */}
             <div className="w-full h-full rounded-full border-8 border-[#1E2329] shadow-2xl relative overflow-hidden bg-[#0B1222]">
                 {WheelSVG}
             </div>
             {/* Center Knob */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-gradient-to-br from-[#1E2329] to-[#0B1222] rounded-full border-4 border-[#FCD535] flex items-center justify-center shadow-2xl z-10">
                 <div className="w-14 h-14 bg-[#161F32] rounded-full flex items-center justify-center border border-[#2B3139]">
                     <div className="text-center">
                        <Coins size={18} className="text-[#FCD535] mx-auto mb-0.5" />
                        <span className="text-[8px] font-black text-white uppercase tracking-widest">BONUS</span>
                     </div>
                 </div>
             </div>
         </div>

         {/* Controls */}
         <div className="w-full px-6">
             {loading ? (
                 <button disabled className="w-full py-4 bg-[#1E2329] text-gray-500 rounded-2xl font-bold uppercase tracking-widest flex items-center justify-center border border-[#2B3139]">
                     <Loader2 className="animate-spin mr-2" size={18} /> Syncing...
                 </button>
             ) : canSpin ? (
                 <button 
                    onClick={spinWheel}
                    disabled={isSpinning}
                    className="w-full py-4 bg-gradient-to-r from-[#FCD535] to-[#F59E0B] text-black rounded-2xl font-black text-lg uppercase tracking-widest shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 relative overflow-hidden group"
                 >
                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                    {isSpinning ? 'Spinning...' : 'SPIN NOW'}
                 </button>
             ) : (
                 <div className="bg-[#1E2329] p-5 rounded-3xl text-center border border-[#2B3139] shadow-lg">
                     <div className="flex items-center justify-center text-orange-500 mb-3 bg-orange-500/10 w-12 h-12 rounded-full mx-auto">
                         <AlertCircle size={24} />
                     </div>
                     <h3 className="text-white font-bold text-sm mb-1">Come back tomorrow!</h3>
                     <p className="text-gray-500 text-xs mb-3">Your next free spin is available at</p>
                     <div className="bg-black/40 py-2 rounded-xl border border-white/5">
                        <span className="text-[#FCD535] font-mono font-bold text-lg">{nextSpinTime}</span>
                     </div>
                 </div>
             )}
         </div>

      </div>
    </div>
  );
};

export default DailySpinOverlay;
