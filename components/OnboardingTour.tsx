
import React, { useState, useEffect } from 'react';
import { ChevronRight, CheckCircle2, Wallet, TrendingUp, BarChart2, Menu, X, ArrowUpRight, Hexagon } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

const TOUR_STEPS = [
  {
    id: 1,
    title: "Welcome to Hamproo",
    desc: "Your professional trading journey starts here. Let's give you a quick tour of the powerful tools available at your fingertips.",
    icon: (
        <div className="w-12 h-12 bg-gradient-to-br from-[#315CFD] to-[#2563EB] rounded-xl flex items-center justify-center text-white shadow-lg overflow-hidden">
            <img src="https://i.imghippo.com/files/WRZ2720jN.jpg" className="w-full h-full object-cover" />
        </div>
    ),
    targetArea: 'CENTER'
  },
  {
    id: 2,
    title: "Account & Balance",
    desc: "Switch between your Real, Demo, and Tournament accounts instantly. Tap here to deposit funds securely.",
    icon: <Wallet size={32} className="text-[#315CFD]" />,
    targetArea: 'TOP_LEFT'
  },
  {
    id: 3,
    title: "Asset Selection",
    desc: "Choose from 100+ assets including Crypto, Forex, and OTC pairs. Check profitability and market status here.",
    icon: <TrendingUp size={32} className="text-orange-500" />,
    targetArea: 'TOP_LEFT_LOWER' // Position slightly below balance
  },
  {
    id: 4,
    title: "Chart Tools",
    desc: "Customize your view. Change timeframes, chart types (Candles/Heiken Ashi), and apply indicators.",
    icon: <BarChart2 size={32} className="text-purple-500" />,
    targetArea: 'TOP_RIGHT'
  },
  {
    id: 5,
    title: "Trading Controls",
    desc: "Set your investment amount and expiration time. Use the Green (Higher) and Red (Lower) buttons to place trades.",
    icon: <ArrowUpRight size={32} className="text-green-500" />,
    targetArea: 'BOTTOM'
  },
  {
    id: 6,
    title: "Menu & Features",
    desc: "Access your Profile, History, Signals, and Support from the main menu. Everything you need in one place.",
    icon: <Menu size={32} className="text-gray-400" />,
    targetArea: 'BOTTOM_LEFT' // Or Sidebar depending on device
  }
];

const OnboardingTour: React.FC<Props> = ({ isOpen, onComplete }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
        setStepIndex(0);
    }
  }, [isOpen]);

  const handleNext = () => {
      if (stepIndex < TOUR_STEPS.length - 1) {
          setIsAnimating(true);
          setTimeout(() => {
              setStepIndex(prev => prev + 1);
              setIsAnimating(false);
          }, 300);
      } else {
          onComplete();
      }
  };

  if (!isOpen) return null;

  const currentStep = TOUR_STEPS[stepIndex];
  const isLastStep = stepIndex === TOUR_STEPS.length - 1;

  // Determine Position Classes based on targetArea
  // This positions the Highlight Ring and the Info Card
  const getPositionStyles = (area: string) => {
      // Mobile First logic, md: overrides for desktop
      switch (area) {
          case 'CENTER':
              return {
                  ring: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
                  card: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
              };
          case 'TOP_LEFT':
              return {
                  ring: 'top-4 left-4 w-40 h-12 rounded-xl',
                  card: 'top-24 left-4 md:left-10'
              };
          case 'TOP_LEFT_LOWER':
              return {
                  ring: 'top-16 left-4 w-32 h-10 rounded-lg',
                  card: 'top-32 left-4 md:left-10'
              };
          case 'TOP_RIGHT':
              return {
                  ring: 'top-14 right-4 w-32 h-10 rounded-lg',
                  card: 'top-32 right-4 md:right-10'
              };
          case 'BOTTOM':
              return {
                  ring: 'bottom-0 left-0 right-0 h-24 rounded-t-3xl md:right-0 md:left-auto md:bottom-20 md:w-[300px] md:h-[400px]', // Highlight bottom bar on mobile, right panel on desktop
                  card: 'bottom-28 left-1/2 -translate-x-1/2 md:right-[320px] md:left-auto md:bottom-20'
              };
          case 'BOTTOM_LEFT':
              return {
                  ring: 'bottom-0 left-0 w-1/5 h-16 md:top-0 md:left-0 md:w-20 md:h-full', // Nav item on mobile, Sidebar on desktop
                  card: 'bottom-20 left-4 md:top-1/2 md:left-24 md:-translate-y-1/2'
              };
          default:
              return { ring: '', card: '' };
      }
  };

  const pos = getPositionStyles(currentStep.targetArea);

  return (
    <div className="fixed inset-0 z-[9999] overflow-hidden">
        {/* Dark Backdrop */}
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-500"></div>

        {/* Highlight Ring (The Spotlight) */}
        {currentStep.targetArea !== 'CENTER' && (
            <div className={`absolute border-2 border-[#315CFD] shadow-[0_0_50px_rgba(49,92,253,0.5)] bg-transparent transition-all duration-500 ease-in-out z-10 pointer-events-none animate-pulse ${pos.ring}`}></div>
        )}

        {/* Info Card */}
        <div 
            className={`absolute w-[90%] max-w-sm bg-[#0B1222] border border-[#1C2433] rounded-3xl p-6 shadow-2xl transition-all duration-500 ease-in-out z-20 ${pos.card} ${isAnimating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}
        >
            <button 
                onClick={onComplete} 
                className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
            >
                <X size={20} />
            </button>

            <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-[#161F32] rounded-2xl flex items-center justify-center shadow-inner border border-[#252E3E]">
                    {currentStep.icon}
                </div>
                
                <div>
                    <h3 className="text-xl font-black text-white mb-2">{currentStep.title}</h3>
                    <p className="text-sm text-gray-400 leading-relaxed font-medium">
                        {currentStep.desc}
                    </p>
                </div>

                <div className="flex items-center justify-between w-full pt-4">
                    <div className="flex space-x-1">
                        {TOUR_STEPS.map((_, i) => (
                            <div 
                                key={i} 
                                className={`w-2 h-2 rounded-full transition-colors ${i === stepIndex ? 'bg-[#315CFD]' : 'bg-[#1C2433]'}`}
                            />
                        ))}
                    </div>
                    
                    <button 
                        onClick={handleNext}
                        className="bg-[#315CFD] hover:bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all active:scale-95 flex items-center"
                    >
                        {isLastStep ? 'Finish' : 'Next'}
                        {!isLastStep && <ChevronRight size={16} className="ml-1" />}
                        {isLastStep && <CheckCircle2 size={16} className="ml-1" />}
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default OnboardingTour;
