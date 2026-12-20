
import React, { useState, useEffect } from 'react';
import { Copy, Clock, ArrowLeft, CheckCircle2, ShieldCheck, Loader2, Lock, Wifi } from 'lucide-react';

interface Props {
  methodName: string;
  agentNumber: string;
  amount: number;
  onSubmit: (trxId: string) => void;
  onCancel: () => void;
  instructions?: { title: string; subtitle: string };
}

const ExternalPaymentGateway: React.FC<Props> = ({ methodName, agentNumber, amount, onSubmit, onCancel, instructions }) => {
  const [trxId, setTrxId] = useState('');
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes in seconds
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [orderId] = useState(Math.floor(10000000 + Math.random() * 90000000).toString());

  // Dynamic Theme Colors based on Method
  const isNagad = methodName.toLowerCase().includes('nagad');
  const isBkash = methodName.toLowerCase().includes('bkash');
  const isRocket = methodName.toLowerCase().includes('rocket');

  let themeColor = 'bg-[#2563EB]'; // Default Blue
  let stripColor = 'bg-white/20'; // Default Strip
  let timerColor = 'bg-[#EFF6FF] text-[#2563EB]';
  let buttonColor = 'bg-[#2563EB]';
  let focusColor = 'focus:border-[#2563EB]';

  if (isNagad) {
      themeColor = 'bg-[#F7931A]'; // Nagad Orange
      stripColor = 'bg-[#FFB74D]/40'; // Lighter Orange Strip
      timerColor = 'bg-[#FFF3E0] text-[#E65100]';
      buttonColor = 'bg-[#F7931A]';
      focusColor = 'focus:border-[#F7931A]';
  } else if (isBkash) {
      themeColor = 'bg-[#E2136E]'; // Bkash Pink
      stripColor = 'bg-[#F48FB1]/40';
      timerColor = 'bg-[#FCE4EC] text-[#C2185B]';
      buttonColor = 'bg-[#E2136E]';
      focusColor = 'focus:border-[#E2136E]';
  } else if (isRocket) {
      themeColor = 'bg-[#8C3494]'; // Rocket Purple
      stripColor = 'bg-[#CE93D8]/40';
      timerColor = 'bg-[#F3E5F5] text-[#7B1FA2]';
      buttonColor = 'bg-[#8C3494]';
      focusColor = 'focus:border-[#8C3494]';
  }

  useEffect(() => {
      const timer = setTimeout(() => {
          setIsLoading(false);
      }, 2000); 
      return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const handleSubmit = () => {
      if(!trxId) return;
      setIsSubmitting(true);
      setTimeout(() => {
          onSubmit(trxId);
      }, 2000);
  };

  const now = new Date().toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // Use props instructions or fallback defaults
  const titleText = instructions?.title || "অনুগ্রহ করে এই পরিমাণ স্থানান্তর করুন এবং ব্যর্থ এড়াতে সঠিক TrxID পূরণ করুন";
  const subTextTemplate = instructions?.subtitle || "এই {method} এজেন্ট অ্যাকাউন্টে অর্থ প্রদান করতে ক্যাশ আউট ব্যবহার করুন";
  
  const subText = subTextTemplate.replace('{method}', methodName);

  if (isLoading) {
      return (
          <div className="fixed inset-0 z-[2000] bg-white flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300 font-sans">
              <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-gray-100 relative">
                  {isBkash && <img src="https://i.imghippo.com/files/HS3562UiU.png" className="w-12 h-12 object-contain animate-pulse" alt="bKash"/>}
                  {isNagad && <img src="https://i.imghippo.com/files/hwh5516mS.jpeg" className="w-12 h-12 object-contain animate-pulse" alt="Nagad"/>}
                  {(!isBkash && !isNagad) && <ShieldCheck size={40} className="text-gray-300 animate-pulse" />}
                  <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1.5 border-2 border-white">
                      <Lock size={12} className="text-white" />
                  </div>
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">Connecting...</h2>
              <p className="text-sm text-gray-500 mb-8 max-w-xs">Connecting to secure payment gateway.</p>
              <Loader2 size={24} className="animate-spin text-gray-400" />
          </div>
      );
  }

  return (
    <div className="fixed inset-0 z-[2000] bg-[#F3F4F6] text-gray-800 font-sans flex flex-col items-center overflow-y-auto animate-in slide-in-from-bottom-10 duration-500">
      
      {/* Top Bar */}
      <div className="w-full bg-white shadow-sm py-3 px-4 flex justify-between items-center sticky top-0 z-10 border-b border-gray-200">
          <div className="flex items-center text-xs text-gray-500 font-mono">
              <span className="mr-2">Order ID: {orderId}</span>
          </div>
          <div className="text-xs font-bold text-gray-400">{now}</div>
      </div>

      <div className="w-full max-w-md p-4 flex-1 flex flex-col">
          
          {/* Colored Card Header */}
          <div className={`${themeColor} text-white rounded-t-2xl pt-6 pb-0 text-center shadow-lg relative overflow-hidden`}>
              <button onClick={onCancel} className="absolute top-4 left-4 p-1.5 bg-white/20 rounded-full hover:bg-white/30 transition-colors z-20">
                  <ArrowLeft size={18} />
              </button>
              
              {/* Title */}
              <div className="px-8 mb-4">
                  <h2 className="text-[15px] font-bold leading-snug drop-shadow-md">{titleText}</h2>
              </div>

              {/* Highlighted Instruction Strip */}
              <div className={`${stripColor} backdrop-blur-sm py-2 px-4 mb-5 border-y border-white/10`}>
                  <p className="text-[11px] font-bold text-white drop-shadow-sm tracking-wide">
                      {subText}
                  </p>
              </div>
              
              {/* White Details Box */}
              <div className="bg-white rounded-t-2xl mx-4 p-5 text-gray-800 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] pb-6 relative -mb-1">
                  
                  {/* Method Row */}
                  <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">Wallet</span>
                      <div className="flex items-center space-x-2">
                          <span className={`font-black text-base ${isNagad ? 'text-[#E65100]' : isBkash ? 'text-[#C2185B]' : 'text-blue-600'}`}>
                              {methodName}
                          </span>
                          {isBkash && <img src="https://i.imghippo.com/files/HS3562UiU.png" className="h-5 w-auto" alt="bKash"/>}
                          {isNagad && <img src="https://i.imghippo.com/files/hwh5516mS.jpeg" className="h-5 w-auto" alt="Nagad"/>}
                      </div>
                  </div>

                  {/* Personal Number Row - Updated from Agent Number */}
                  <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">Personal Number</span>
                      <div className="flex items-center space-x-2 bg-gray-50 px-2 py-1 rounded-lg border border-gray-200">
                          <span className="font-mono font-black text-lg tracking-wide text-gray-800">{agentNumber}</span>
                          <button onClick={() => handleCopy(agentNumber, 'number')} className="p-1.5 hover:bg-white rounded text-gray-500 transition-colors">
                              {copiedField === 'number' ? <CheckCircle2 size={16} className="text-green-500" /> : <Copy size={16} />}
                          </button>
                      </div>
                  </div>

                  {/* Amount Row */}
                  <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">Amount</span>
                      <div className="flex items-center space-x-2">
                          <span className="font-black text-xl tracking-tight text-gray-900">৳{amount}</span>
                          <button onClick={() => handleCopy(amount.toString(), 'amount')} className="p-1.5 hover:bg-gray-100 rounded text-gray-400 transition-colors">
                              {copiedField === 'amount' ? <CheckCircle2 size={16} className="text-green-500" /> : <Copy size={16} />}
                          </button>
                      </div>
                  </div>
              </div>
          </div>

          {/* Form Section */}
          <div className="bg-white rounded-b-2xl p-6 shadow-lg border-t-0 mb-6 relative z-10">
              <div className="mb-6 text-center space-y-3">
                  <p className="text-sm font-bold text-gray-700">
                      রিচার্জ সম্পূর্ণ করতে অনুগ্রহ করে লেনদেন আইডি (TrxID) লিখুন
                  </p>
                  <div className={`inline-flex items-center space-x-2 px-4 py-1.5 rounded-full ${timerColor} text-xs font-bold`}>
                      <Clock size={12} />
                      <span>সময় বাকি: {formatTime(timeLeft)}</span>
                  </div>
              </div>

              <input 
                  type="text" 
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder="TrxID (উদাঃ 8J7S...)"
                  className={`w-full p-4 text-center text-base font-bold border-2 border-gray-200 rounded-xl focus:outline-none ${focusColor} transition-colors mb-4 placeholder-gray-400`}
              />

              <button 
                  onClick={handleSubmit}
                  disabled={!trxId || isSubmitting}
                  className={`w-full py-4 rounded-xl font-black text-white text-base uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed ${buttonColor}`}
              >
                  {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <span>জমা দিন</span>}
              </button>
          </div>

          {/* Secure Footer */}
          <div className="mt-auto text-center pb-4 opacity-60">
              <div className="flex items-center justify-center space-x-2 text-gray-500 mb-1">
                  <ShieldCheck size={14} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">100% Secure Payment</span>
              </div>
              <p className="text-[9px] text-gray-400">Powered by Hamproo Pay Secure</p>
          </div>

      </div>
    </div>
  );
};

export default ExternalPaymentGateway;
