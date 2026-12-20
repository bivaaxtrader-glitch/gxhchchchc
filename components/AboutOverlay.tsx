
import React from 'react';
import { X, ArrowLeft, ShieldCheck, Globe, Users, Award, Lock, CheckCircle2, Info, Star, Zap, TrendingUp, Cpu, Heart, Activity, Building2, FileCheck } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const AboutOverlay: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[400] bg-[#0B1222] flex flex-col animate-in slide-in-from-right duration-300 text-white font-sans">
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-[#1C2433] bg-[#0B1222] sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <button onClick={onClose} className="p-2 hover:bg-[#1C2433] rounded-full transition-colors">
            <ArrowLeft size={22} className="text-gray-400 hover:text-white" />
          </button>
          <h2 className="text-xl font-black text-white">About Hamproo</h2>
        </div>
        <button onClick={onClose} className="p-2 text-gray-400 hover:bg-[#1C2433] rounded-full transition-colors">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar bg-[#06090F]">
        
        {/* --- BRAND HERO --- */}
        <div className="relative pt-12 pb-10 px-6 bg-[#0B1222] border-b border-[#1C2433] overflow-hidden">
           {/* Background Effects */}
           <div className="absolute top-0 right-0 w-64 h-64 bg-[#315CFD]/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
           <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl -ml-12 -mb-12"></div>

           <div className="relative z-10 flex flex-col items-center text-center">
               <div className="w-28 h-28 bg-gradient-to-tr from-[#315CFD] to-[#2563EB] rounded-[2rem] p-1.5 shadow-2xl shadow-blue-500/20 mb-6 border border-[#252E3E] flex items-center justify-center overflow-hidden">
                  <img src="https://i.imghippo.com/files/mA4251YjM.jpg" alt="Logo" className="w-full h-full object-cover rounded-[1.5rem]" />
               </div>
               
               <h1 className="text-4xl font-black text-white tracking-tight mb-2">Hamproo<span className="text-[#315CFD]">.</span></h1>
               <p className="text-[#315CFD] font-bold text-xs uppercase tracking-[0.3em] mb-6">The Future of Trading</p>
               
               <p className="text-sm text-gray-400 leading-relaxed max-w-sm mx-auto">
                 We are redefining the binary options landscape with AI-driven technology, lightning-fast execution, and unmatched transparency.
               </p>
           </div>
        </div>

        {/* --- KEY STATS --- */}
        <div className="grid grid-cols-3 gap-1 px-1 py-1 bg-[#1C2433]">
           <StatCard icon={<Users size={18} />} label="Active Traders" val="2.4M+" />
           <StatCard icon={<Globe size={18} />} label="Countries" val="120+" />
           <StatCard icon={<TrendingUp size={18} />} label="Daily Volume" val="$15M+" />
        </div>

        {/* --- CONTENT AREA --- */}
        <div className="p-6 space-y-8">
           
           {/* Corporate Registration (Replaces License) */}
           <div className="bg-[#161F32] rounded-[2rem] p-6 border border-[#252E3E] relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                   <Building2 size={80} />
               </div>
               <h3 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center">
                   <FileCheck size={16} className="mr-2 text-[#00B589]" /> Corporate Info
               </h3>
               <div className="space-y-3 relative z-10">
                   <div className="flex justify-between items-center border-b border-white/5 pb-2">
                       <span className="text-xs text-gray-400 font-bold">Registered Name</span>
                       <span className="text-xs text-white font-bold">Hamproo Technologies Ltd.</span>
                   </div>
                   <div className="flex justify-between items-center border-b border-white/5 pb-2">
                       <span className="text-xs text-gray-400 font-bold">Registration No.</span>
                       <span className="text-xs text-white font-mono">13948201</span>
                   </div>
                   <div className="flex justify-between items-center border-b border-white/5 pb-2">
                       <span className="text-xs text-gray-400 font-bold">Incorporation</span>
                       <span className="text-xs text-white">St. Vincent & Grenadines</span>
                   </div>
                   <div className="flex justify-between items-center">
                       <span className="text-xs text-gray-400 font-bold">Status</span>
                       <span className="text-[10px] bg-[#00B589]/20 text-[#00B589] px-2 py-0.5 rounded font-black uppercase">Active</span>
                   </div>
               </div>
           </div>

           {/* Our Story / Timeline */}
           <div className="space-y-4">
              <h3 className="px-2 text-[11px] font-black text-gray-500 uppercase tracking-widest flex items-center">
                 <Star size={12} className="mr-2 text-[#315CFD]" /> Our Journey
              </h3>
              <div className="bg-[#0B1222] rounded-[2rem] p-6 border border-[#1C2433] space-y-6 relative">
                  {/* Vertical Line */}
                  <div className="absolute left-[2.25rem] top-8 bottom-8 w-0.5 bg-[#1C2433]"></div>

                  <TimelineItem year="2018" title="Inception" desc="Hamproo was founded in London with a vision to simplify trading." />
                  <TimelineItem year="2020" title="Global Expansion" desc="Reached 1M users across Asia and South America." />
                  <TimelineItem year="2022" title="AI Integration" desc="Launched industry-first AI signal analysis tools." />
                  <TimelineItem year="2024" title="Market Leader" desc="Awarded 'Best Mobile Trading Platform' globally." current />
              </div>
           </div>

           {/* Core Values */}
           <div className="space-y-4">
              <h3 className="px-2 text-[11px] font-black text-gray-500 uppercase tracking-widest flex items-center">
                 <Heart size={12} className="mr-2 text-red-500" /> Core Values
              </h3>
              <div className="grid gap-3">
                 <ValueCard 
                    title="Innovation" 
                    desc="Pushing the boundaries of what's possible in fintech." 
                    icon={<Cpu size={20} className="text-purple-500" />} 
                 />
                 <ValueCard 
                    title="Transparency" 
                    desc="No hidden fees. Real-time market data you can trust." 
                    icon={<Info size={20} className="text-blue-500" />} 
                 />
                 <ValueCard 
                    title="Security" 
                    desc="Your funds and data are protected by bank-grade protocols." 
                    icon={<Lock size={20} className="text-green-500" />} 
                 />
              </div>
           </div>

           {/* Security & Tech */}
           <div className="space-y-4">
              <h3 className="px-2 text-[11px] font-black text-gray-500 uppercase tracking-widest flex items-center">
                 <ShieldCheck size={12} className="mr-2 text-green-500" /> Infrastructure
              </h3>
              <div className="bg-gradient-to-br from-[#161F32] to-[#0B1222] rounded-[2.5rem] p-6 text-white relative overflow-hidden border border-[#252E3E]">
                 <div className="relative z-10 space-y-5">
                    <div className="space-y-3">
                       <SecurityPoint text="256-bit SSL Data Encryption" />
                       <SecurityPoint text="Segregated Client Accounts in Tier-1 Banks" />
                       <SecurityPoint text="99.99% Server Uptime Guarantee" />
                       <SecurityPoint text="Real-time Fraud Detection System" />
                    </div>
                 </div>
                 <ShieldCheck className="absolute -bottom-6 -right-6 text-white/5 rotate-12" size={140} />
              </div>
           </div>

           {/* Footer Legal */}
           <div className="text-center pt-4 border-t border-[#1C2433]">
              <p className="text-[10px] text-gray-600 leading-relaxed italic mb-4">
                Risk Warning: Financial operations offered on this site may involve increased risk. By using the financial services and tools of this site, you may suffer serious financial loss, or completely lose the funds in your guaranteed trading account.
              </p>
              <div>
                 <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em]">Hamproo Technologies Ltd.</p>
                 <p className="text-[9px] text-gray-500 mt-1">© 2018-2025 All Rights Reserved.</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

// --- Helper Components ---

const StatCard = ({ icon, label, val }: any) => (
  <div className="bg-[#0B1222] py-6 px-2 flex flex-col items-center justify-center text-center hover:bg-[#161F32] transition-colors">
     <div className="text-[#315CFD] mb-2">{icon}</div>
     <p className="text-lg font-black text-white tracking-tight">{val}</p>
     <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">{label}</p>
  </div>
);

const TimelineItem = ({ year, title, desc, current }: any) => (
    <div className="flex relative pl-8">
        <div className={`absolute left-0 top-1.5 w-4 h-4 rounded-full border-2 ${current ? 'bg-[#315CFD] border-[#315CFD] shadow-[0_0_10px_#315CFD]' : 'bg-[#0B1222] border-[#315CFD]'}`}></div>
        <div>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded ${current ? 'bg-[#315CFD] text-white' : 'bg-[#161F32] text-[#315CFD]'}`}>{year}</span>
            <h4 className="text-sm font-bold text-white mt-1.5">{title}</h4>
            <p className="text-xs text-gray-400 mt-0.5 leading-snug">{desc}</p>
        </div>
    </div>
);

const ValueCard = ({ title, desc, icon }: any) => (
    <div className="bg-[#0B1222] p-4 rounded-2xl border border-[#1C2433] flex items-center space-x-4">
        <div className="p-3 bg-[#161F32] rounded-xl">{icon}</div>
        <div>
            <h4 className="text-sm font-bold text-white">{title}</h4>
            <p className="text-[10px] text-gray-400 leading-tight mt-0.5">{desc}</p>
        </div>
    </div>
);

const SecurityPoint = ({ text }: { text: string }) => (
  <div className="flex items-center space-x-3 bg-black/20 p-3 rounded-xl border border-white/5">
     <CheckCircle2 size={16} className="text-[#00B589] shrink-0" />
     <span className="text-xs text-gray-200 font-medium">{text}</span>
  </div>
);

export default AboutOverlay;
