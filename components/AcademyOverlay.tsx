
import React, { useState } from 'react';
import { X, ArrowLeft, GraduationCap, PlayCircle, BookOpen, CheckCircle2, Lock, Star, Clock } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const MODULES = [
  {
    id: 1,
    title: 'Beginner Basics',
    desc: 'Start your journey here. Learn the fundamentals of binary options.',
    progress: 100,
    lessons: [
      { id: 101, title: 'What is Binary Trading?', duration: '5:30', completed: true },
      { id: 102, title: 'Understanding the Interface', duration: '8:45', completed: true },
      { id: 103, title: 'How to Deposit & Withdraw', duration: '4:20', completed: true }
    ]
  },
  {
    id: 2,
    title: 'Technical Analysis',
    desc: 'Read the charts like a pro. Master indicators and patterns.',
    progress: 45,
    lessons: [
      { id: 201, title: 'Candlestick Patterns 101', duration: '12:10', completed: true },
      { id: 202, title: 'Support & Resistance', duration: '15:00', completed: false },
      { id: 203, title: 'Using RSI & MACD', duration: '18:30', completed: false }
    ]
  },
  {
    id: 3,
    title: 'Advanced Strategies',
    desc: 'High-win rate strategies for experienced traders.',
    progress: 0,
    locked: true,
    lessons: [
      { id: 301, title: 'The 5-Minute Scalp', duration: '22:00', completed: false },
      { id: 302, title: 'News Trading Mastery', duration: '25:15', completed: false }
    ]
  }
];

const AcademyOverlay: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[500] bg-main flex flex-col animate-in slide-in-from-right duration-300 text-txt">
      <div className="px-5 py-4 flex items-center justify-between border-b border-border bg-card sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <button onClick={onClose} className="p-2 hover:bg-hover rounded-full transition-colors">
            <ArrowLeft size={22} className="text-muted hover:text-txt" />
          </button>
          <h2 className="text-xl font-bold text-txt">Trading Academy</h2>
        </div>
        <button onClick={onClose} className="p-2 text-muted hover:bg-hover rounded-full transition-colors">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar bg-main p-5 space-y-6">
         {/* Hero Card */}
         <div className="bg-[#315CFD] rounded-[2.5rem] p-6 text-white relative overflow-hidden shadow-lg shadow-blue-500/20">
            <div className="relative z-10">
               <h1 className="text-2xl font-black mb-2">Master the Markets</h1>
               <p className="text-sm opacity-90 leading-relaxed mb-6 max-w-[80%]">
                 Complete courses, earn certificates, and improve your win rate with our professional curriculum.
               </p>
               <div className="inline-flex items-center space-x-2 bg-white/20 px-3 py-1.5 rounded-xl text-xs font-bold">
                  <Star size={14} fill="currentColor" />
                  <span>450 XP Earned</span>
               </div>
            </div>
            <GraduationCap size={120} className="absolute -bottom-4 -right-4 text-white/10 rotate-12" />
         </div>

         {/* Course Modules */}
         <div className="space-y-6">
            {MODULES.map((module) => (
              <div key={module.id} className={`bg-card rounded-[2rem] border border-border shadow-sm overflow-hidden ${module.locked ? 'opacity-70' : ''}`}>
                 <div className="p-6 border-b border-border">
                    <div className="flex justify-between items-start mb-2">
                       <h3 className="text-lg font-black text-txt">{module.title}</h3>
                       {module.locked ? <Lock size={18} className="text-muted" /> : <div className="text-xs font-black text-[#315CFD] bg-[#315CFD]/10 px-2 py-0.5 rounded-lg">{module.progress}%</div>}
                    </div>
                    <p className="text-xs text-muted leading-relaxed">{module.desc}</p>
                    
                    {!module.locked && (
                      <div className="w-full h-1.5 bg-hover rounded-full mt-4 overflow-hidden">
                         <div className="h-full bg-[#315CFD] rounded-full" style={{width: `${module.progress}%`}} />
                      </div>
                    )}
                 </div>

                 {!module.locked && (
                   <div className="divide-y divide-border">
                      {module.lessons.map(lesson => (
                        <div key={lesson.id} className="p-4 flex items-center justify-between hover:bg-hover transition-colors cursor-pointer group">
                           <div className="flex items-center space-x-4">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${lesson.completed ? 'bg-green-500/10 text-green-500' : 'bg-blue-500/10 text-blue-500'}`}>
                                 {lesson.completed ? <CheckCircle2 size={20} /> : <PlayCircle size={20} />}
                              </div>
                              <div>
                                 <p className={`text-sm font-bold ${lesson.completed ? 'text-muted line-through decoration-muted' : 'text-txt'}`}>{lesson.title}</p>
                                 <p className="text-[10px] text-muted font-medium flex items-center mt-0.5">
                                    <Clock size={10} className="mr-1" />
                                    {lesson.duration}
                                 </p>
                              </div>
                           </div>
                        </div>
                      ))}
                   </div>
                 )}
              </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default AcademyOverlay;
