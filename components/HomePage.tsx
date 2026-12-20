
import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowRight, ShieldCheck, Zap, Globe, Smartphone, 
  PlayCircle, CheckCircle2, ChevronRight, Menu, X,
  Mail, MapPin, Rocket, Lock, TrendingUp, BarChart2,
  CreditCard, Award, HelpCircle, ChevronDown, Facebook, Twitter, Instagram, Linkedin,
  Users, Monitor, MousePointer2, Percent, Wallet, BarChart3, Download, Layers, Cpu, Check, Star,
  Activity, User, FileText, Briefcase, GraduationCap, Scale, Calendar, Crown, Gem, Bitcoin, Hexagon
} from 'lucide-react';
import LegalDocOverlay, { DocType } from './LegalDocOverlay';
import AboutOverlay from './AboutOverlay';

interface Props {
  onLoginClick: () => void;
}

// Data for Legal Docs
const LEGAL_DOCS_DATA = [
    { title: "Client Agreement", size: "2.4 MB", updated: "Nov 2024", type: 'TERMS' },
    { title: "AML & KYC Policy", size: "1.1 MB", updated: "Oct 2024", type: 'AML' },
    { title: "Risk Disclosure", size: "0.8 MB", updated: "Jan 2024", type: 'RISK' },
    { title: "Payment Policy", size: "1.5 MB", updated: "Nov 2024", type: 'PAYMENT' },
    { title: "Privacy Policy", size: "0.9 MB", updated: "Dec 2024", type: 'PRIVACY' },
    { title: "Order Execution", size: "1.2 MB", updated: "Sep 2024", type: 'TERMS' },
];

const MARKET_STATS = [
    { label: "Forex Pairs", count: "50+", color: "text-[#315CFD]", icon: <Globe size={24} /> },
    { label: "Cryptocurrencies", count: "20+", color: "text-orange-500", icon: <Zap size={24} /> },
    { label: "Commodities", count: "10+", color: "text-yellow-500", icon: <Layers size={24} /> },
    { label: "OTC Assets", count: "30+", color: "text-[#00B589]", icon: <Activity size={24} /> },
];

const HomePage: React.FC<Props> = ({ onLoginClick }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<DocType>(null);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
        if (containerRef.current) {
            setScrolled(containerRef.current.scrollTop > 20);
        }
    };
    
    const container = containerRef.current;
    if (container) {
        container.addEventListener('scroll', handleScroll);
    }
    return () => {
        if (container) {
            container.removeEventListener('scroll', handleScroll);
        }
    };
  }, []);

  const openDoc = (type: DocType) => {
      setSelectedDoc(type);
      setMobileMenuOpen(false);
  };

  const scrollToSection = (id: string) => {
      setMobileMenuOpen(false);
      const element = document.getElementById(id);
      if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
      }
  };

  return (
    <div ref={containerRef} className="fixed inset-0 w-full h-full bg-[#02050A] text-white font-sans selection:bg-[#315CFD] selection:text-white overflow-y-auto overflow-x-hidden scroll-smooth z-[100]">
      
      {/* Dynamic Background Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px] pointer-events-none fixed"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#02050A]/80 to-[#02050A] pointer-events-none fixed"></div>

      {/* Overlays */}
      <LegalDocOverlay isOpen={!!selectedDoc} onClose={() => setSelectedDoc(null)} docType={selectedDoc} />
      <AboutOverlay isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />

      {/* --- NAVBAR --- */}
      <nav className={`fixed top-0 left-0 right-0 z-[200] transition-all duration-500 border-b ${scrolled ? 'bg-[#06090F]/80 backdrop-blur-xl border-[#161F32] py-3 shadow-2xl' : 'bg-transparent border-transparent py-6'}`}>
        <div className="max-w-[1400px] mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={onLoginClick}>
            <div className="relative">
                <div className="absolute inset-0 bg-[#315CFD] blur-xl opacity-20 group-hover:opacity-50 transition-opacity duration-500"></div>
                <div className="w-10 h-10 bg-gradient-to-br from-[#315CFD] to-[#2563EB] rounded-xl flex items-center justify-center text-white shadow-2xl relative z-10 border border-white/10 overflow-hidden">
                    <img src="https://i.imghippo.com/files/mA4251YjM.jpg" alt="Logo" className="w-full h-full object-cover" />
                </div>
            </div>
            <span className="text-2xl font-black tracking-tighter text-white hidden sm:block">Hamproo<span className="text-[#315CFD]">.</span></span>
          </div>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center space-x-12 text-sm font-bold text-gray-400">
             <button onClick={() => scrollToSection('market')} className="hover:text-white transition-colors hover:scale-105 transform duration-200">Markets</button>
             <button onClick={() => scrollToSection('tools')} className="hover:text-white transition-colors hover:scale-105 transform duration-200">Tools</button>
             <button onClick={() => scrollToSection('accounts')} className="hover:text-white transition-colors hover:scale-105 transform duration-200">VIP</button>
             <button onClick={() => setIsAboutOpen(true)} className="hover:text-white transition-colors hover:scale-105 transform duration-200">About</button>
             <button onClick={() => scrollToSection('legal')} className="hover:text-white transition-colors hover:scale-105 transform duration-200">Legal</button>
          </div>

          {/* Action Button */}
          <div className="flex items-center space-x-6">
             <button onClick={onLoginClick} className="hidden sm:block text-sm font-bold text-white hover:text-[#315CFD] transition-colors">Log In</button>
             <button 
               onClick={onLoginClick}
               className="bg-[#315CFD] hover:bg-blue-600 text-white px-8 py-3 rounded-2xl text-sm font-black transition-all hover:shadow-[0_0_30px_rgba(49,92,253,0.3)] hover:-translate-y-0.5 active:scale-95 flex items-center shadow-lg shadow-blue-500/20"
             >
               Sign Up
               <ArrowRight size={18} className="ml-2" />
             </button>
             <button className="lg:hidden text-gray-300 p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X /> : <Menu />}
             </button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
            <div className="absolute top-full left-0 w-full bg-[#0B1222]/95 backdrop-blur-xl border-b border-[#161F32] p-6 flex flex-col space-y-6 md:hidden animate-in slide-in-from-top-5 shadow-2xl">
                <button onClick={() => scrollToSection('market')} className="text-lg font-bold text-gray-300 hover:text-white text-left">Markets</button>
                <button onClick={() => scrollToSection('tools')} className="text-lg font-bold text-gray-300 hover:text-white text-left">Tools</button>
                <button onClick={() => scrollToSection('accounts')} className="text-lg font-bold text-gray-300 hover:text-white text-left">VIP Accounts</button>
                <button onClick={() => { setIsAboutOpen(true); setMobileMenuOpen(false); }} className="text-lg font-bold text-gray-300 hover:text-white text-left">About Hamproo</button>
                <button onClick={() => scrollToSection('legal')} className="text-lg font-bold text-gray-300 hover:text-white text-left">Legal Docs</button>
                <div className="h-px bg-white/5 my-2"></div>
                <button onClick={onLoginClick} className="w-full py-4 bg-[#161F32] rounded-xl font-bold text-white">Log In</button>
                <button onClick={onLoginClick} className="w-full py-4 bg-[#315CFD] text-white rounded-xl font-bold">Create Account</button>
            </div>
        )}
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="relative pt-40 pb-32 lg:pt-56 lg:pb-48 px-6 overflow-hidden">
        {/* Cinematic Lighting Effects */}
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-[#315CFD]/10 rounded-full blur-[180px] -z-10 translate-x-1/4 -translate-y-1/3 animate-pulse" style={{animationDuration: '8s'}} />
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-purple-600/10 rounded-full blur-[150px] -z-10 -translate-x-1/4 translate-y-1/3 animate-pulse" style={{animationDuration: '10s'}} />

        <div className="max-w-[1400px] mx-auto grid lg:grid-cols-2 gap-20 items-center">
           {/* Left Content */}
           <div className="text-center lg:text-left z-10">
               <div className="inline-flex items-center space-x-2 bg-[#161F32]/50 backdrop-blur-md border border-[#315CFD]/30 px-5 py-2 rounded-full mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 cursor-default hover:bg-[#161F32] transition-colors shadow-lg shadow-blue-900/10">
                  <Award size={16} className="text-[#315CFD]" />
                  <span className="text-xs font-bold text-[#315CFD] uppercase tracking-widest">#1 Professional Platform</span>
               </div>

               <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white tracking-tight mb-8 leading-[1.05] animate-in fade-in slide-in-from-bottom-6 duration-1000">
                  Master The <br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#315CFD] via-blue-400 to-cyan-300 drop-shadow-2xl">Digital Markets</span>
               </h1>

               <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto lg:mx-0 mb-12 leading-relaxed font-medium animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
                  Execute trades with millisecond precision on our institutional-grade platform. 
                  Designed for traders who demand speed, reliability, and advanced analytics.
               </p>

               <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-200">
                  <button 
                    onClick={onLoginClick}
                    className="w-full sm:w-auto px-10 py-5 bg-[#315CFD] hover:bg-blue-600 text-white rounded-2xl font-black text-lg transition-all hover:scale-105 hover:shadow-xl hover:shadow-[#315CFD]/30 flex items-center justify-center group"
                  >
                     <span>Start Trading Now</span>
                     <ArrowRight size={22} className="ml-2 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button 
                    onClick={onLoginClick}
                    className="w-full sm:w-auto px-10 py-5 bg-[#161F32]/50 hover:bg-[#252E3E] text-white border border-[#252E3E] hover:border-[#315CFD]/30 rounded-2xl font-bold text-lg transition-all flex items-center justify-center backdrop-blur-md group"
                  >
                     <PlayCircle size={22} className="mr-3 text-gray-400 group-hover:text-[#315CFD] transition-colors" />
                     <span>Practice on Demo</span>
                  </button>
               </div>

               <div className="mt-16 flex flex-wrap items-center justify-center lg:justify-start gap-x-10 gap-y-4 text-sm font-bold text-gray-500 animate-in fade-in duration-1000 delay-500">
                  <div className="flex items-center space-x-3">
                     <div className="p-2 bg-[#161F32] rounded-lg border border-[#252E3E]"><Zap size={18} className="text-[#315CFD]" /></div>
                     <span className="uppercase tracking-wider">0.1ms Execution</span>
                  </div>
                  <div className="flex items-center space-x-3">
                     <div className="p-2 bg-[#161F32] rounded-lg border border-[#252E3E]"><ShieldCheck size={18} className="text-[#315CFD]" /></div>
                     <span className="uppercase tracking-wider">Bank-Grade Security</span>
                  </div>
                  <div className="flex items-center space-x-3">
                     <div className="p-2 bg-[#161F32] rounded-lg border border-[#252E3E]"><HelpCircle size={18} className="text-[#315CFD]" /></div>
                     <span className="uppercase tracking-wider">24/7 Expert Support</span>
                  </div>
               </div>
           </div>

           {/* Right Content: 3D Composition */}
           <div className="relative animate-in fade-in duration-1000 delay-300 hidden lg:block perspective-2000 group">
               
               {/* Ambient Glow behind mockup */}
               <div className="absolute inset-0 bg-[#315CFD]/20 blur-[100px] rounded-full transform scale-75 group-hover:scale-90 transition-transform duration-1000"></div>

               {/* Main Glass Dashboard */}
               <div className="relative bg-[#0B1222]/60 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl transform rotate-y-[-10deg] rotate-x-[5deg] group-hover:rotate-y-0 group-hover:rotate-x-0 transition-all duration-1000 ease-out border-t-white/20 border-l-white/20">
                   
                   {/* Header of Mockup */}
                   <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-6">
                       <div className="flex items-center space-x-4">
                           <div className="w-12 h-12 bg-gradient-to-tr from-[#F7931A] to-[#FCD535] rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-orange-500/20">
                               <Bitcoin size={28} />
                           </div>
                           <div>
                               <h4 className="font-black text-white text-xl tracking-tight">Bitcoin / USD</h4>
                               <div className="flex items-center space-x-2 mt-1">
                                   <span className="text-[10px] bg-[#315CFD] text-white px-2 py-0.5 rounded font-bold uppercase tracking-wider">Crypto</span>
                                   <span className="text-xs text-gray-400 font-mono">24h Volume: $42B</span>
                               </div>
                           </div>
                       </div>
                       <div className="text-right">
                           <h4 className="font-black text-[#00B589] text-3xl font-mono tracking-tighter">$64,230.50</h4>
                           <p className="text-xs text-[#00B589] font-bold mt-1 bg-[#00B589]/10 px-2 py-1 rounded inline-block">+2.4% Today</p>
                       </div>
                   </div>
                   
                   {/* Mock Chart Area */}
                   <div className="h-64 flex items-end justify-between space-x-1.5 mb-8 relative">
                       {/* Background Grid Lines */}
                       <div className="absolute inset-0 flex flex-col justify-between opacity-10 pointer-events-none">
                           <div className="border-t border-white w-full"></div>
                           <div className="border-t border-white w-full"></div>
                           <div className="border-t border-white w-full"></div>
                           <div className="border-t border-white w-full"></div>
                       </div>

                       {[...Array(40)].map((_, i) => {
                           const height = 30 + Math.random() * 60;
                           const isUp = Math.random() > 0.45;
                           return (
                               <div 
                                key={i} 
                                className={`w-3 rounded-sm ${isUp ? 'bg-[#00B589]' : 'bg-[#FF4B4B]'} relative group/candle`}
                                style={{ height: `${height}%` }}
                               >
                                   <div className={`absolute left-1/2 -translate-x-1/2 w-[1px] ${isUp ? 'bg-[#00B589]' : 'bg-[#FF4B4B]'} -top-2 -bottom-2 opacity-50`}></div>
                               </div>
                           );
                       })}
                       
                       {/* Pulsing Dot */}
                       <div className="absolute right-0 top-[30%] w-3 h-3 bg-white rounded-full shadow-[0_0_15px_white] animate-pulse"></div>
                       <div className="absolute right-0 top-[30%] w-full h-[1px] bg-white/20 border-t border-dashed border-white/50"></div>
                   </div>

                   {/* Action Buttons */}
                   <div className="grid grid-cols-2 gap-6">
                       <div className="bg-[#FF4B4B] py-4 rounded-2xl text-center shadow-lg shadow-red-900/30 cursor-pointer hover:bg-[#FF3333] transition-all group/btn relative overflow-hidden">
                           <div className="absolute inset-0 bg-black/10 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300"></div>
                           <span className="relative font-black text-white text-xl uppercase tracking-widest flex items-center justify-center gap-2">
                               <TrendingUp size={24} className="rotate-180" /> Lower
                           </span>
                       </div>
                       <div className="bg-[#00B589] py-4 rounded-2xl text-center shadow-lg shadow-green-900/30 cursor-pointer hover:bg-[#00A37A] transition-all group/btn relative overflow-hidden">
                           <div className="absolute inset-0 bg-black/10 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300"></div>
                           <span className="relative font-black text-white text-xl uppercase tracking-widest flex items-center justify-center gap-2">
                               <TrendingUp size={24} /> Higher
                           </span>
                       </div>
                   </div>
               </div>

               {/* Floating Elements (Orbits) */}
               
               {/* 1. Payout Badge */}
               <div className="absolute -right-8 top-20 bg-[#161F32] p-5 rounded-3xl border border-[#252E3E] shadow-2xl animate-bounce [animation-duration:3s] flex items-center space-x-4 z-20">
                   <div className="bg-[#00B589]/20 p-3 rounded-2xl text-[#00B589]"><Percent size={24} /></div>
                   <div>
                       <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Profitability</p>
                       <p className="text-2xl font-black text-white">92%</p>
                   </div>
               </div>

               {/* 2. Success Notification */}
               <div className="absolute -left-12 bottom-32 bg-[#161F32]/90 backdrop-blur p-4 rounded-2xl border border-green-500/30 shadow-2xl animate-pulse [animation-duration:4s] flex items-center space-x-3 z-20 max-w-[200px]">
                   <div className="bg-green-500 rounded-full p-1"><Check size={14} className="text-white" strokeWidth={3} /></div>
                   <div>
                       <p className="text-[10px] text-gray-300 font-bold">Trade Won</p>
                       <p className="text-sm font-black text-[#00B589]">+ $184.00</p>
                   </div>
               </div>

               {/* 3. Asset Pills */}
               <div className="absolute top-0 left-10 bg-black/40 backdrop-blur border border-white/10 px-4 py-2 rounded-full flex items-center gap-2 text-xs font-bold text-gray-300 transform -rotate-6">
                   <Gem size={14} className="text-purple-400" /> Ethereum
               </div>
               <div className="absolute bottom-10 right-10 bg-black/40 backdrop-blur border border-white/10 px-4 py-2 rounded-full flex items-center gap-2 text-xs font-bold text-gray-300 transform rotate-3">
                   <Layers size={14} className="text-yellow-400" /> Gold OTC
               </div>

           </div>
        </div>
      </header>

      {/* --- LIVE TICKER (Full Width) --- */}
      <div className="bg-[#0B1222] border-y border-[#161F32] overflow-hidden py-5 relative z-10">
         <div className="flex animate-scroll whitespace-nowrap">
            {[...Array(10)].map((_, i) => (
                <div key={i} className="flex items-center space-x-12 px-10 border-r border-white/5">
                    <div className="flex items-center space-x-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#00B589] animate-pulse shadow-[0_0_10px_#00B589]" />
                        <span className="font-black text-lg text-white tracking-tight">EUR/USD</span>
                        <span className="text-[#00B589] font-mono font-bold text-lg">1.0842 ▲</span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#FF4B4B] animate-pulse shadow-[0_0_10px_#FF4B4B]" />
                        <span className="font-black text-lg text-white tracking-tight">BTC/USD</span>
                        <span className="text-[#FF4B4B] font-mono font-bold text-lg">64,230 ▼</span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#00B589] animate-pulse shadow-[0_0_10px_#00B589]" />
                        <span className="font-black text-lg text-white tracking-tight">GOLD</span>
                        <span className="text-[#00B589] font-mono font-bold text-lg">2,340 ▲</span>
                    </div>
                </div>
            ))}
         </div>
      </div>

      {/* --- HOW IT WORKS --- */}
      <section className="py-32 px-6 bg-[#02050A] relative">
         <div className="max-w-[1400px] mx-auto relative z-10">
            <div className="text-center mb-24">
               <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tight">Start Trading in <span className="text-[#315CFD]">3 Steps</span></h2>
               <p className="text-gray-400 max-w-2xl mx-auto text-xl leading-relaxed">Your journey to financial freedom starts here. It takes less than 2 minutes to get started.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-10">
               <StepCard 
                  num="01" 
                  title="Register Account" 
                  desc="Sign up for free. No credit card required. Receive $10,000 in your demo account instantly."
                  icon={<User size={40} />}
                  color="bg-[#315CFD]"
               />
               <StepCard 
                  num="02" 
                  title="Deposit Funds" 
                  desc="Top up your real account with as little as $5 using Bkash, Nagad, or Crypto."
                  icon={<Wallet size={40} />}
                  color="bg-[#00B589]"
               />
               <StepCard 
                  num="03" 
                  title="Start Earning" 
                  desc="Predict market direction. Profit up to 98% on every trade in as little as 5 seconds."
                  icon={<TrendingUp size={40} />}
                  color="bg-purple-600"
               />
            </div>
         </div>
      </section>

      {/* --- TOOLS SECTION --- */}
      <section id="tools" className="py-32 bg-[#06090F] border-t border-[#161F32] relative overflow-hidden">
         {/* Background Grid for Tools */}
         <div className="absolute inset-0 bg-[radial-gradient(#161F32_1px,transparent_1px)] [background-size:20px_20px] opacity-20"></div>
         
         <div className="max-w-[1400px] mx-auto px-6 relative z-10">
            <div className="text-center mb-20">
               <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tight">Professional Trading Tools</h2>
               <p className="text-gray-400 max-w-2xl mx-auto text-xl leading-relaxed">
                  Everything you need to analyze the markets and make profitable decisions.
               </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
               {[
                   { title: 'Advanced Charts', desc: 'Over 50+ technical indicators and drawing tools for precision analysis.', icon: <BarChart2 size={32} /> },
                   { title: 'AI Signals', desc: 'Real-time market predictions powered by advanced AI algorithms.', icon: <Zap size={32} /> },
                   { title: 'Economic Calendar', desc: 'Track major news events and economic data releases that move the market.', icon: <Calendar size={32} /> },
                   { title: 'Risk Management', desc: 'Tools like stop loss, take profit, and pending orders to protect capital.', icon: <ShieldCheck size={32} /> }
               ].map((tool, i) => (
                   <div key={i} className="bg-[#0B1222]/80 backdrop-blur p-8 rounded-[2rem] border border-[#161F32] hover:border-[#315CFD] transition-all group cursor-default hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/10">
                       <div className="w-16 h-16 bg-[#161F32] rounded-2xl flex items-center justify-center text-[#315CFD] mb-6 group-hover:bg-[#315CFD] group-hover:text-white transition-all shadow-lg">
                           {tool.icon}
                       </div>
                       <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#315CFD] transition-colors">{tool.title}</h3>
                       <p className="text-base text-gray-400 leading-relaxed">{tool.desc}</p>
                   </div>
               ))}
            </div>
         </div>
      </section>

      {/* --- MARKET ECOSYSTEM --- */}
      <section id="market" className="py-32 bg-[#02050A] border-y border-[#161F32]">
         <div className="max-w-[1400px] mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-20 items-center">
               <div>
                  <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tight">Diverse Trading Assets</h2>
                  <p className="text-gray-400 text-xl mb-12 leading-relaxed">
                     Don't limit yourself. Hamproo offers a wide range of assets to ensure you always have a profitable opportunity, regardless of market conditions.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-6">
                     {MARKET_STATS.map((stat, i) => (
                        <div key={i} className="bg-[#161F32] p-6 rounded-[2rem] border border-[#252E3E] hover:border-gray-600 transition-colors group">
                           <div className={`mb-4 ${stat.color} group-hover:scale-110 transition-transform origin-left`}>{stat.icon}</div>
                           <h4 className="text-3xl font-black text-white">{stat.count}</h4>
                           <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">{stat.label}</p>
                        </div>
                     ))}
                  </div>
               </div>
               
               <div className="relative group">
                  <div className="absolute inset-0 bg-[#315CFD]/20 blur-[100px] rounded-full group-hover:bg-[#315CFD]/30 transition-colors duration-1000"></div>
                  <div className="relative z-10 rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-[#252E3E] bg-[#0B1222]">
                      <img 
                        src="https://images.unsplash.com/photo-1642543492481-44e81e3914a7?q=80&w=2000&auto=format&fit=crop" 
                        className="w-full opacity-80 group-hover:scale-105 transition-transform duration-1000"
                        alt="Markets"
                      />
                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#02050A] via-transparent to-transparent"></div>
                  </div>
                  
                  {/* Floating Elements */}
                  <div className="absolute -bottom-8 -left-8 z-20 bg-[#161F32] p-8 rounded-[2rem] border border-[#252E3E] shadow-2xl">
                     <p className="text-xs text-gray-400 uppercase font-black mb-2 tracking-widest">Weekend Trading</p>
                     <div className="flex items-center space-x-4">
                        <CheckCircle2 size={32} className="text-[#00B589]" />
                        <span className="text-2xl font-black text-white">OTC Available</span>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </section>

      {/* --- VIP ACCOUNTS --- */}
      <section id="accounts" className="py-32 bg-[#06090F] border-b border-[#161F32]">
         <div className="max-w-[1400px] mx-auto px-6">
            <div className="text-center mb-24">
               <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tight">Account Tiers</h2>
               <p className="text-gray-400 max-w-2xl mx-auto text-xl">
                  Choose the account type that fits your trading volume. Upgrade anytime.
               </p>
            </div>

            <div className="grid md:grid-cols-3 gap-10">
               {/* Standard */}
               <div className="bg-[#0B1222] rounded-[2.5rem] p-10 border border-[#252E3E] flex flex-col hover:border-gray-600 transition-all hover:-translate-y-2">
                   <h3 className="text-2xl font-black text-white mb-2">Standard</h3>
                   <p className="text-gray-400 text-sm mb-8 font-medium">For beginners starting out</p>
                   <div className="text-4xl font-black text-white mb-8">$5 <span className="text-sm text-gray-500 font-bold">min deposit</span></div>
                   <ul className="space-y-5 mb-10 flex-1">
                       <li className="flex items-center text-base text-gray-300"><Check size={20} className="text-gray-500 mr-4" /> 82% Max Profitability</li>
                       <li className="flex items-center text-base text-gray-300"><Check size={20} className="text-gray-500 mr-4" /> 24h Withdrawal Time</li>
                       <li className="flex items-center text-base text-gray-300"><Check size={20} className="text-gray-500 mr-4" /> Basic Support</li>
                   </ul>
                   <button onClick={onLoginClick} className="w-full py-5 bg-[#161F32] hover:bg-[#252E3E] text-white rounded-2xl font-bold transition-colors border border-[#252E3E] text-sm uppercase tracking-widest">Get Started</button>
               </div>

               {/* Gold */}
               <div className="bg-[#0B1222] rounded-[2.5rem] p-10 border border-yellow-500/30 relative flex flex-col transform md:-translate-y-6 shadow-2xl shadow-yellow-500/10 z-10">
                   <div className="absolute top-0 right-0 bg-yellow-500 text-black text-xs font-black px-4 py-2 rounded-bl-2xl rounded-tr-[2.3rem] uppercase tracking-widest">Most Popular</div>
                   <h3 className="text-2xl font-black text-white mb-2 flex items-center gap-2">Gold <Crown size={24} className="text-yellow-500" fill="currentColor" /></h3>
                   <p className="text-gray-400 text-sm mb-8 font-medium">For experienced traders</p>
                   <div className="text-4xl font-black text-yellow-500 mb-8">$500 <span className="text-sm text-gray-500 font-bold">min deposit</span></div>
                   <ul className="space-y-5 mb-10 flex-1">
                       <li className="flex items-center text-base text-white font-bold"><Check size={20} className="text-yellow-500 mr-4" /> 88% Max Profitability</li>
                       <li className="flex items-center text-base text-white font-bold"><Check size={20} className="text-yellow-500 mr-4" /> 6h Withdrawal Time</li>
                       <li className="flex items-center text-base text-white font-bold"><Check size={20} className="text-yellow-500 mr-4" /> Personal Manager</li>
                       <li className="flex items-center text-base text-white font-bold"><Check size={20} className="text-yellow-500 mr-4" /> Monthly Cashback</li>
                   </ul>
                   <button onClick={onLoginClick} className="w-full py-5 bg-yellow-500 hover:bg-yellow-400 text-black rounded-2xl font-black transition-colors shadow-lg shadow-yellow-500/20 text-sm uppercase tracking-widest">Upgrade Now</button>
               </div>

               {/* VIP */}
               <div className="bg-gradient-to-b from-[#315CFD]/10 to-[#0B1222] rounded-[2.5rem] p-10 border border-[#315CFD]/50 relative overflow-hidden flex flex-col hover:-translate-y-2 transition-transform">
                   <div className="absolute top-0 left-0 w-full h-1 bg-[#315CFD]"></div>
                   <h3 className="text-2xl font-black text-white mb-2">VIP</h3>
                   <p className="text-gray-400 text-sm mb-8 font-medium">For professional investors</p>
                   <div className="text-4xl font-black text-[#315CFD] mb-8">$2,000 <span className="text-sm text-gray-500 font-bold">min deposit</span></div>
                   <ul className="space-y-5 mb-10 flex-1">
                       <li className="flex items-center text-base text-white font-bold"><Check size={20} className="text-[#315CFD] mr-4" /> 95% Max Profitability</li>
                       <li className="flex items-center text-base text-white font-bold"><Check size={20} className="text-[#315CFD] mr-4" /> 1h Withdrawal Time</li>
                       <li className="flex items-center text-base text-white font-bold"><Check size={20} className="text-[#315CFD] mr-4" /> VIP Signals Access</li>
                       <li className="flex items-center text-base text-white font-bold"><Check size={20} className="text-[#315CFD] mr-4" /> Risk-Free Trades</li>
                       <li className="flex items-center text-base text-white font-bold"><Check size={20} className="text-[#315CFD] mr-4" /> Exclusive Events</li>
                   </ul>
                   <button onClick={onLoginClick} className="w-full py-5 bg-[#315CFD] hover:bg-blue-600 text-white rounded-2xl font-black transition-colors shadow-lg shadow-blue-500/20 text-sm uppercase tracking-widest">Become VIP</button>
               </div>
            </div>
         </div>
      </section>

      {/* --- LEGAL DOCUMENTS --- */}
      <section id="legal" className="py-32 bg-[#0B1222] border-t border-[#161F32]">
         <div className="max-w-[1400px] mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16">
               <div className="max-w-2xl">
                  <div className="inline-flex items-center space-x-2 bg-[#161F32] px-5 py-2 rounded-full mb-6 border border-[#252E3E]">
                     <Scale size={16} className="text-gray-400" />
                     <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Transparency First</span>
                  </div>
                  <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight">Legal Documentation</h2>
                  <p className="text-gray-400 text-lg leading-relaxed">
                     Hamproo operates with full transparency. All legal documentation regarding our services, user agreements, and policies are publicly available for your review.
                  </p>
               </div>
               <button 
                 onClick={() => openDoc('TERMS')}
                 className="hidden md:flex items-center space-x-2 text-[#315CFD] font-bold text-sm hover:text-white transition-colors mt-6 md:mt-0 uppercase tracking-widest"
               >
                  <span>View Documents</span>
                  <ChevronRight size={18} />
               </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
               {LEGAL_DOCS_DATA.map((doc, i) => (
                  <div 
                    key={i} 
                    onClick={() => openDoc(doc.type as DocType)}
                    className="bg-[#161F32] p-8 rounded-2xl border border-[#252E3E] hover:border-[#315CFD]/50 transition-all group cursor-pointer flex items-center justify-between hover:-translate-y-1"
                  >
                     <div className="flex items-center space-x-5">
                        <div className="w-14 h-14 bg-[#0B1222] rounded-2xl flex items-center justify-center text-gray-400 group-hover:text-[#315CFD] group-hover:bg-[#315CFD]/10 transition-colors border border-[#252E3E]">
                           <FileText size={28} />
                        </div>
                        <div>
                           <h4 className="font-bold text-white text-base mb-1 group-hover:text-[#315CFD] transition-colors">{doc.title}</h4>
                           <div className="flex items-center space-x-2 text-xs text-gray-500 font-medium">
                              <span>PDF • {doc.size}</span>
                              <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                              <span>Updated {doc.updated}</span>
                           </div>
                        </div>
                     </div>
                     <Download size={20} className="text-gray-600 group-hover:text-[#315CFD] transition-colors" />
                  </div>
               ))}
            </div>
         </div>
      </section>

      {/* --- PAYMENT METHODS --- */}
      <section className="py-32 bg-[#06090F] border-t border-[#161F32]">
         <div className="max-w-[1400px] mx-auto px-6 text-center">
            <h2 className="text-3xl font-black text-white mb-20 uppercase tracking-widest text-opacity-50">Trusted Payment Partners</h2>
            
            <div className="flex flex-wrap justify-center items-center gap-12 md:gap-16 opacity-70 hover:opacity-100 transition-opacity duration-500">
                <div className="bg-white p-4 rounded-3xl h-20 w-40 flex items-center justify-center hover:scale-105 transition-transform shadow-xl cursor-pointer">
                    <img src="https://i.imghippo.com/files/HS3562UiU.png" className="h-full object-contain" alt="Bkash" />
                </div>
                <div className="bg-white p-4 rounded-3xl h-20 w-40 flex items-center justify-center hover:scale-105 transition-transform shadow-xl cursor-pointer">
                    <img src="https://i.imghippo.com/files/hwh5516mS.jpeg" className="h-full object-contain" alt="Nagad" />
                </div>
                <div className="bg-white p-4 rounded-3xl h-20 w-40 flex items-center justify-center hover:scale-105 transition-transform shadow-xl cursor-pointer">
                    <img src="https://seeklogo.com/images/D/dutch-bangla-rocket-logo-B4D1CC458D-seeklogo.com.png" className="h-full object-contain" alt="Rocket" />
                </div>
                <div className="bg-[#161F32] border border-[#252E3E] p-4 rounded-3xl h-20 w-40 flex items-center justify-center hover:scale-105 transition-transform shadow-xl cursor-pointer">
                    <img src="https://cryptologos.cc/logos/binance-coin-bnb-logo.png" className="h-12 object-contain" alt="Binance" />
                </div>
                <div className="bg-[#161F32] border border-[#252E3E] p-4 rounded-3xl h-20 w-40 flex items-center justify-center hover:scale-105 transition-transform shadow-xl cursor-pointer">
                    <img src="https://cryptologos.cc/logos/tether-usdt-logo.png" className="h-12 object-contain" alt="USDT" />
                </div>
                <div className="bg-[#161F32] border border-[#252E3E] p-4 rounded-3xl h-20 w-40 flex items-center justify-center hover:scale-105 transition-transform shadow-xl cursor-pointer">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png" className="h-10 object-contain" alt="Mastercard" />
                </div>
            </div>
         </div>
      </section>

      {/* --- CTA BANNER --- */}
      <section className="py-32 px-6">
         <div className="max-w-6xl mx-auto bg-[#315CFD] rounded-[3rem] p-16 md:p-24 text-center shadow-2xl shadow-blue-500/20 relative overflow-hidden group">
            {/* Animated Grid */}
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 animate-pulse"></div>
            
            <div className="relative z-10">
                <h2 className="text-5xl md:text-7xl font-black text-white mb-8 tracking-tight group-hover:scale-105 transition-transform duration-500">Ready to Start?</h2>
                <p className="text-white/80 text-xl mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
                Join the fastest growing trading platform today. Create your free account in seconds.
                </p>
                <button 
                onClick={onLoginClick}
                className="px-16 py-6 bg-[#06090F] text-white rounded-3xl font-black text-lg uppercase tracking-widest hover:scale-105 transition-transform shadow-2xl border border-white/10"
                >
                Create Free Account
                </button>
            </div>
         </div>
      </section>

      {/* --- PROFESSIONAL FOOTER --- */}
      <footer className="bg-[#02050A] border-t border-[#161F32] pt-24 pb-12 px-6">
         <div className="max-w-[1400px] mx-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-16 mb-24">
            <div className="col-span-2 lg:col-span-2">
               <div className="flex items-center space-x-3 mb-8">
                  <div className="w-10 h-10 bg-[#315CFD] rounded-xl flex items-center justify-center font-black text-white text-2xl shadow-lg overflow-hidden">
                      <img src="https://i.imghippo.com/files/mA4251YjM.jpg" alt="Logo" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-3xl font-black text-white">Hamproo.</span>
               </div>
               <p className="text-gray-500 text-sm leading-relaxed mb-10 max-w-sm">
                  Hamproo is a cutting-edge online trading platform designed for modern traders. We provide the fastest execution, secure withdrawals, and professional tools to help you succeed.
               </p>
               <div className="flex space-x-5">
                  <SocialIcon icon={<Facebook size={20} />} />
                  <SocialIcon icon={<Twitter size={20} />} />
                  <SocialIcon icon={<Instagram size={20} />} />
                  <SocialIcon icon={<Linkedin size={20} />} />
               </div>
            </div>

            <div>
               <h4 className="text-white font-bold mb-8 text-sm uppercase tracking-widest">Platform</h4>
               <ul className="space-y-5 text-sm text-gray-400 font-medium">
                  <li><button onClick={() => setIsAboutOpen(true)} className="hover:text-[#315CFD] transition-colors">About Us</button></li>
                  <li><button onClick={onLoginClick} className="hover:text-[#315CFD] transition-colors">Web Trader</button></li>
                  <li><button onClick={onLoginClick} className="hover:text-[#315CFD] transition-colors">Mobile App</button></li>
                  <li><button onClick={onLoginClick} className="hover:text-[#315CFD] transition-colors">Desktop App</button></li>
                  <li><button onClick={onLoginClick} className="hover:text-[#315CFD] transition-colors">Asset List</button></li>
               </ul>
            </div>

            <div>
               <h4 className="text-white font-bold mb-8 text-sm uppercase tracking-widest">Legal</h4>
               <ul className="space-y-5 text-sm text-gray-400 font-medium">
                  <li><button onClick={() => openDoc('PRIVACY')} className="hover:text-[#315CFD] transition-colors">Privacy Policy</button></li>
                  <li><button onClick={() => openDoc('TERMS')} className="hover:text-[#315CFD] transition-colors">Terms of Service</button></li>
                  <li><button onClick={() => openDoc('AML')} className="hover:text-[#315CFD] transition-colors">AML Policy</button></li>
                  <li><button onClick={() => openDoc('PAYMENT')} className="hover:text-[#315CFD] transition-colors">Payment Policy</button></li>
                  <li><button onClick={() => openDoc('RISK')} className="hover:text-[#315CFD] transition-colors">Risk Disclosure</button></li>
               </ul>
            </div>

            <div>
               <h4 className="text-white font-bold mb-8 text-sm uppercase tracking-widest">Contact</h4>
               <ul className="space-y-5 text-sm text-gray-400 font-medium">
                  <li className="flex items-center"><Mail size={16} className="mr-4 text-gray-600"/> support@hamproo.com</li>
                  <li className="flex items-center"><MapPin size={16} className="mr-4 text-gray-600"/> 123 Finance St, London</li>
                  <li className="flex items-center"><Briefcase size={16} className="mr-4 text-gray-600"/> Partner Program</li>
                  <li className="flex items-center"><HelpCircle size={16} className="mr-4 text-gray-600"/> Help Center</li>
               </ul>
            </div>
         </div>

         <div className="max-w-[1400px] mx-auto border-t border-[#161F32] pt-12">
            <div className="bg-[#0B1222] p-8 rounded-3xl border border-[#161F32] mb-10">
                <h5 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Risk Warning</h5>
                <p className="text-xs text-gray-500 leading-relaxed text-justify">
                   Trading financial assets involves a high level of risk and may result in the loss of your capital. You should not invest money that you cannot afford to lose. Leverage can work against you as well as for you. Before deciding to trade, you should carefully consider your investment objectives, level of experience, and risk appetite. The information on this site is not intended for distribution to, or use by, any person in any country or jurisdiction where such distribution or use would be contrary to local law or regulation. Past performance is not indicative of future results.
                </p>
            </div>
            
            <div className="flex flex-col md:flex-row justify-between items-center text-xs text-gray-600 font-bold uppercase tracking-wider">
               <p>© 2018-2025 Hamproo Trading Ltd. All rights reserved.</p>
               <div className="flex space-x-8 mt-6 md:mt-0">
                  <span className="flex items-center"><ShieldCheck size={14} className="mr-2"/> SSL Secured</span>
                  <span className="flex items-center"><CheckCircle2 size={14} className="mr-2"/> Secure Platform</span>
               </div>
            </div>
         </div>
      </footer>
    </div>
  );
};

const StepCard = ({ num, title, desc, icon, color }: any) => (
   <div className="bg-[#0B1222] p-10 rounded-[2.5rem] border border-[#161F32] relative group hover:-translate-y-3 transition-transform duration-300">
      <div className="absolute top-8 right-8 text-8xl font-black text-[#161F32] group-hover:text-white/5 transition-colors select-none duration-500">{num}</div>
      <div className={`w-20 h-20 ${color} rounded-3xl flex items-center justify-center mb-8 text-white shadow-xl shadow-black/20`}>
         {icon}
      </div>
      <h3 className="text-2xl font-bold text-white mb-4">{title}</h3>
      <p className="text-gray-400 leading-relaxed text-base">{desc}</p>
   </div>
);

const SocialIcon = ({ icon }: { icon: React.ReactNode }) => (
    <a href="#" className="w-12 h-12 rounded-full bg-[#161F32] flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#252E3E] transition-all hover:scale-110">
        {icon}
    </a>
);

export default HomePage;
