
import React, { useState, useRef, useEffect } from 'react';
import { 
  X, ArrowLeft, MessageSquare, Search, ChevronDown, ChevronUp, 
  HelpCircle, Wallet, Gift, Send, Paperclip, 
  ShieldCheck, ArrowUpRight,
  CheckCircle2, Smile, Mic, FileText, ThumbsUp, ThumbsDown, Meh, Play, Loader2, Image as ImageIcon, Video
} from 'lucide-react';
import { db, auth } from '../firebase';
import { doc, setDoc, onSnapshot, updateDoc, getDoc } from 'firebase/firestore';
import { ChatMessage, SupportChat } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const QUICK_TOPICS = [
  { id: 'ver', icon: <ShieldCheck size={24} />, label: 'Verification', desc: 'ID & Address' },
  { id: 'dep', icon: <Wallet size={24} />, label: 'Deposit', desc: 'Methods & Limits' },
  { id: 'with', icon: <ArrowUpRight size={24} />, label: 'Withdrawal', desc: 'Status & Time' },
  { id: 'bon', icon: <Gift size={24} />, label: 'Bonuses', desc: 'Promo Codes' },
];

const FAQ_DATA = [
  {
    category: "General Information",
    items: [
      {
        id: 'gen_1',
        q: "What is Hamproo?",
        a: "Hamproo is an advanced online trading platform that allows you to profit from price fluctuations of various assets like currencies, crypto, and commodities. We offer high-speed execution, professional analysis tools, and 24/7 support."
      },
      {
        id: 'gen_2',
        q: "Is my money safe here?",
        a: "Yes, absolutely. We use bank-grade 256-bit SSL encryption to protect your data. User funds are kept in segregated accounts, ensuring maximum security and transparency according to international financial regulations."
      },
      {
        id: 'gen_3',
        q: "How much can I earn?",
        a: "Your earnings depend on your strategy, market knowledge, and investment amount. Our platform offers payouts up to 98% on successful trades. However, trading involves risk, and we recommend practicing on the Demo account first."
      }
    ]
  },
  {
    category: "Account & Verification",
    items: [
      {
        id: 'acc_1',
        q: "How do I verify my account?",
        a: "Go to Profile > KYC Verify. You need to upload a clear photo of your National ID (NID), Passport, or Driver's License (Front & Back). Verification typically takes 1-24 hours. Ensure your profile name matches your ID."
      },
      {
        id: 'acc_2',
        q: "Why is verification required?",
        a: "Verification is mandatory to comply with Anti-Money Laundering (AML) laws and to ensure the security of your funds. Withdrawals are only processed for verified accounts."
      },
      {
        id: 'acc_3',
        q: "Can I change my personal details?",
        a: "You can update your phone number and address in the Profile section. However, sensitive data like your Name and Email cannot be changed once verified. Contact support if you made a mistake during registration."
      }
    ]
  },
  {
    category: "Deposit & Withdrawal",
    items: [
      {
        id: 'fin_1',
        q: "What deposit methods are available?",
        a: "We support a wide range of local and international methods including Bkash, Nagad, Rocket, Local Bank Transfers, Binance Pay, and USDT (TRC20/BEP20). Visit the Deposit section to see all active methods for your region."
      },
      {
        id: 'fin_2',
        q: "What is the minimum deposit and withdrawal?",
        a: "The minimum deposit is $5 (approx ৳600). The minimum withdrawal amount is $10 (approx ৳1,200). There are NO hidden fees for deposits."
      },
      {
        id: 'fin_3',
        q: "How long does a withdrawal take?",
        a: "Withdrawals are processed 24/7. VIP status holders receive funds within 1 hour. For Standard accounts, it typically takes 1-24 hours depending on the payment provider (e.g., Banking hours may affect bank transfers)."
      },
      {
        id: 'fin_4',
        q: "My deposit hasn't arrived yet.",
        a: "Deposits usually credit instantly or within 15 minutes. If it takes longer, please check if you entered the correct Transaction ID (TrxID). If the issue persists after 1 hour, initiate a chat with support and attach your payment screenshot."
      }
    ]
  },
  {
    category: "Trading & Platform",
    items: [
      {
        id: 'trd_1',
        q: "What are OTC assets?",
        a: "Over-The-Counter (OTC) assets are traded directly between parties rather than on a centralized exchange. This allows us to offer trading opportunities 24/7, even on weekends when traditional markets are closed."
      },
      {
        id: 'trd_2',
        q: "Why is the price different from TradingView?",
        a: "Our quotes are aggregated from multiple top-tier liquidity providers to ensure stability. Slight differences may occur due to spread, server time (UTC), or specific OTC pricing algorithms during weekends."
      },
      {
        id: 'trd_3',
        q: "How do I use the Demo account?",
        a: "Your Demo account comes with $10,000 virtual funds. It simulates real market conditions so you can practice strategies risk-free. You can reload your demo balance anytime if it drops below $1,000."
      }
    ]
  }
];

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("File processing failed"));
  });
};

const SupportOverlay: React.FC<Props> = ({ isOpen, onClose }) => {
  const [view, setView] = useState<'HOME' | 'CHAT'>('HOME');
  const [chatView, setChatView] = useState<'LIST' | 'CONVERSATION'>('LIST');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [showAttachments, setShowAttachments] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false); 
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [isChatClosed, setIsChatClosed] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const currentUid = auth.currentUser?.uid;

  useEffect(() => {
      if (!currentUid) return;

      const chatRef = doc(db, "support_chats", currentUid);
      
      const unsub = onSnapshot(chatRef, (docSnap) => {
          if (docSnap.exists()) {
              const data = docSnap.data() as SupportChat;
              setMessages(data.messages || []);
              
              if (data.status === 'CLOSED') {
                  setIsChatClosed(true);
                  if (view === 'CHAT') {
                      setShowRatingModal(true);
                  }
              } else {
                  setIsChatClosed(false);
                  setShowRatingModal(false);
              }
          } else {
              setMessages([]);
          }
      }, (error) => {
          console.warn("Support chat listener error:", error.message);
      });

      return () => unsub();
  }, [currentUid, view]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, view, chatView, isChatLoading]);

  const initiateChat = async () => {
      if (!currentUid) return;
      setIsChatLoading(true);
      
      if (isChatClosed) {
          try {
              await setDoc(doc(db, "support_chats", currentUid), {
                  status: 'OPEN',
                  rating: null, 
                  messages: [],
                  lastMessage: 'Chat started',
                  lastMessageTime: Date.now()
              }, { merge: true });
          } catch(e: any) { console.error(e.message || String(e)); }
      }

      setTimeout(() => {
          setIsChatLoading(false);
          setView('CHAT');
          setChatView('CONVERSATION');
      }, 1000);
  };

  const submitRating = async (rating: 'BAD' | 'NEUTRAL' | 'GOOD') => {
      if (!currentUid) return;
      try {
          await updateDoc(doc(db, "support_chats", currentUid), {
              rating: rating
          });
          setShowRatingModal(false);
          setView('HOME');
          setChatView('LIST');
      } catch(e: any) { console.error(e.message || String(e)); }
  };

  const handleSendMessage = async (attachmentType?: 'image' | 'audio', attachmentUrl?: string) => {
    if ((!chatMessage.trim() && !attachmentUrl) || !currentUid) return;
    
    const newUserMsg: ChatMessage = { 
        id: Date.now(), 
        text: chatMessage, 
        sender: 'user', 
        timestamp: Date.now(),
        read: false
    };

    if (attachmentType) newUserMsg.attachmentType = attachmentType;
    if (attachmentUrl) newUserMsg.attachmentUrl = attachmentUrl;
    
    setMessages(prev => [...prev, newUserMsg]);
    setChatMessage('');
    setShowAttachments(false);

    const chatRef = doc(db, "support_chats", currentUid);
    
    let userName = "Trader";
    let userEmail = auth.currentUser?.email || "";
    try {
        const userDoc = await getDoc(doc(db, "users", currentUid));
        if (userDoc.exists()) {
            userName = userDoc.data().username || userName;
        }
    } catch(e) { }

    try {
        await setDoc(chatRef, {
            id: currentUid,
            userName: userName,
            email: userEmail,
            lastMessage: attachmentType ? `[${attachmentType}]` : chatMessage,
            lastMessageTime: Date.now(),
            unreadCount: 1, 
            status: 'OPEN',
            messages: [...messages, newUserMsg]
        }, { merge: true });
        
    } catch(e: any) {
        console.error("Error sending message", e.message || String(e));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'audio') => {
      const file = e.target.files?.[0];
      if (!file) return;

      try {
          const base64 = await fileToBase64(file);
          handleSendMessage(type, base64);
      } catch (err: any) {
          console.error("File upload failed", err.message || String(err));
      }
  };

  const formatTime = (ts: number) => {
      return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!isOpen) return null;

  const renderRatingModal = () => (
      <div className="absolute bottom-4 left-4 right-4 z-[100] animate-in slide-in-from-bottom duration-500">
          <div className="bg-card p-6 rounded-3xl shadow-2xl border border-border text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"></div>
              
              <h3 className="text-lg font-black text-txt mb-2">Chat Ended</h3>
              <p className="text-sm text-muted mb-6 font-medium">How was your support experience?</p>
              
              <div className="flex justify-center items-center space-x-6">
                  <button onClick={() => submitRating('BAD')} className="group flex flex-col items-center space-y-2 transition-transform active:scale-95">
                      <div className="w-12 h-12 rounded-full bg-hover group-hover:bg-red-500/20 flex items-center justify-center text-muted group-hover:text-red-500 transition-colors">
                          <ThumbsDown size={24} />
                      </div>
                  </button>
                  <button onClick={() => submitRating('NEUTRAL')} className="group flex flex-col items-center space-y-2 transition-transform active:scale-95">
                      <div className="w-12 h-12 rounded-full bg-hover group-hover:bg-yellow-500/20 flex items-center justify-center text-muted group-hover:text-yellow-500 transition-colors">
                          <Meh size={24} />
                      </div>
                  </button>
                  <button onClick={() => submitRating('GOOD')} className="group flex flex-col items-center space-y-2 transition-transform active:scale-95">
                      <div className="w-12 h-12 rounded-full bg-hover group-hover:bg-green-500/20 flex items-center justify-center text-muted group-hover:text-green-500 transition-colors">
                          <ThumbsUp size={24} />
                      </div>
                  </button>
              </div>
          </div>
      </div>
  );

  const renderAttachmentSheet = () => (
      <div className="fixed inset-x-0 bottom-0 z-[650] bg-card border-t border-border text-txt rounded-t-[2rem] p-6 animate-in slide-in-from-bottom duration-300 shadow-[0_-10px_40px_rgba(0,0,0,0.2)]">
          <h3 className="text-center font-bold text-lg mb-6 text-txt">Share Media</h3>
          <div className="grid grid-cols-4 gap-4">
              <div onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center space-y-2 cursor-pointer active:scale-95 transition-transform">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                      <ImageIcon size={24} />
                  </div>
                  <span className="text-xs font-medium text-muted">Gallery</span>
                  <input type="file" ref={fileInputRef} accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'image')} />
              </div>
              
              <div className="flex flex-col items-center space-x-2 opacity-50 cursor-not-allowed">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                      <Video size={24} />
                  </div>
                  <span className="text-xs font-medium text-muted">Video</span>
              </div>

              <label className="flex flex-col items-center space-x-2 cursor-pointer active:scale-95 transition-transform">
                  <div className="w-14 h-14 bg-gradient-to-br from-red-400 to-red-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                      <Mic size={24} />
                  </div>
                  <span className="text-xs font-medium text-muted">Audio</span>
                  <input type="file" accept="audio/*" className="hidden" onChange={(e) => handleFileUpload(e, 'audio')} />
              </label>

              <div className="flex flex-col items-center space-x-2 opacity-50 cursor-not-allowed">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl flex items-center justify-center text-white shadow-lg">
                      <FileText size={24} />
                  </div>
                  <span className="text-xs font-medium text-muted">Files</span>
              </div>
          </div>
          <button onClick={() => setShowAttachments(false)} className="w-full mt-8 py-3 bg-hover rounded-2xl font-bold text-muted hover:text-txt transition-colors">
              Cancel
          </button>
      </div>
  );

  return (
    <div className="fixed inset-0 z-[600] bg-main flex flex-col animate-in slide-in-from-right duration-300 text-txt font-sans select-none">
      
      {showAttachments && (
          <div className="fixed inset-0 bg-black/60 z-[640] backdrop-blur-sm" onClick={() => setShowAttachments(false)} />
      )}
      {showAttachments && renderAttachmentSheet()}

      {/* --- HEADER --- */}
      <div className={`px-5 py-4 border-b border-border flex items-center justify-between sticky top-0 z-50 transition-colors ${view === 'CHAT' && chatView === 'CONVERSATION' && !isChatLoading ? 'bg-[#FFC107] text-black border-[#FFC107]' : 'bg-card/95 backdrop-blur-md text-txt'}`}>
        <div className="flex items-center space-x-3">
            {view === 'CHAT' ? (
                <button 
                    onClick={() => { setView('HOME'); setChatView('LIST'); }}
                    className={`p-2 rounded-full transition-colors ${chatView === 'CONVERSATION' && !isChatLoading ? 'hover:bg-black/10' : 'hover:bg-hover text-muted hover:text-txt'}`}
                >
                    <ArrowLeft size={22} />
                </button>
            ) : (
                <button onClick={onClose} className="p-2 hover:bg-hover text-muted hover:text-txt rounded-full">
                    <ArrowLeft size={22} />
                </button>
            )}
            
            {view === 'CHAT' && chatView === 'CONVERSATION' && !isChatLoading ? (
                <div>
                    <h2 className="text-lg font-black tracking-tight leading-none">Support Team</h2>
                    <p className="text-[10px] font-bold opacity-70 mt-0.5">Online</p>
                </div>
            ) : (
                <div>
                    <h2 className="text-xl font-black tracking-tight">{view === 'CHAT' ? 'Live Support' : 'Help Center'}</h2>
                    {view === 'HOME' && <p className="text-[10px] text-muted font-bold uppercase tracking-wider">How can we help?</p>}
                </div>
            )}
        </div>
        
        {view === 'CHAT' && chatView === 'CONVERSATION' && !isChatLoading ? (
            <button className="p-2 hover:bg-black/10 rounded-full text-black/70">
                <ChevronDown size={24} />
            </button>
        ) : (
            <button onClick={onClose} className="p-2 text-muted hover:text-txt transition-colors">
                <X size={24} />
            </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar bg-main relative">
        
        {isChatLoading && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-main">
                <div className="w-12 h-12 border-4 border-[#315CFD]/30 border-t-[#315CFD] rounded-full animate-spin mb-4"></div>
                <p className="text-xs font-black text-muted uppercase tracking-widest animate-pulse">Connecting to Support...</p>
            </div>
        )}

        {view === 'HOME' && (
            <div className="p-5 animate-in fade-in duration-300">
                <div className="relative mb-6">
                    <Search className="absolute left-4 top-3.5 text-muted" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search for answers..."
                        className="w-full bg-card border border-border rounded-xl py-3 pl-11 pr-4 text-sm font-bold text-txt outline-none focus:border-[#315CFD]"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>

                <h3 className="text-[11px] font-black text-muted uppercase tracking-widest mb-3">Common Topics</h3>
                <div className="grid grid-cols-2 gap-3 mb-8">
                    {QUICK_TOPICS.map(topic => (
                        <div key={topic.id} className="bg-card p-4 rounded-2xl border border-border hover:border-[#315CFD]/30 transition-all cursor-pointer">
                            <div className="mb-3 text-[#315CFD] bg-[#315CFD]/10 w-10 h-10 rounded-xl flex items-center justify-center">
                                {topic.icon}
                            </div>
                            <h4 className="font-bold text-sm text-txt">{topic.label}</h4>
                            <p className="text-[10px] text-muted mt-0.5">{topic.desc}</p>
                        </div>
                    ))}
                </div>

                <h3 className="text-[11px] font-black text-muted uppercase tracking-widest mb-3">Frequently Asked Questions</h3>
                <div className="space-y-4 mb-24">
                    {FAQ_DATA.map((cat) => (
                        <div key={cat.category} className="space-y-2">
                            <h4 className="text-xs font-bold text-[#315CFD] px-2">{cat.category}</h4>
                            {cat.items.map(item => (
                                <div key={item.id} className="bg-card border border-border rounded-xl overflow-hidden">
                                    <button 
                                        onClick={() => setExpandedFaq(expandedFaq === item.id ? null : item.id)}
                                        className="w-full flex items-center justify-between p-4 text-left"
                                    >
                                        <span className="text-sm font-bold text-txt">{item.q}</span>
                                        {expandedFaq === item.id ? <ChevronUp size={16} className="text-[#315CFD]" /> : <ChevronDown size={16} className="text-muted" />}
                                    </button>
                                    {expandedFaq === item.id && (
                                        <div className="px-4 pb-4 text-xs text-muted leading-relaxed border-t border-border pt-3 bg-hover/30">
                                            {item.a}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>

                <div className="fixed bottom-0 left-0 w-full p-5 bg-gradient-to-t from-main via-main to-transparent">
                    <button 
                        onClick={initiateChat}
                        className="w-full py-4 bg-[#315CFD] text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-500/20 flex items-center justify-center space-x-2 hover:bg-blue-600 transition-all active:scale-95"
                    >
                        <MessageSquare size={18} fill="currentColor" />
                        <span>{isChatClosed ? 'Start New Chat' : 'Continue Chat'}</span>
                    </button>
                </div>
            </div>
        )}

        {view === 'CHAT' && chatView === 'CONVERSATION' && !isChatLoading && (
          <div className="h-full flex flex-col bg-main relative animate-in slide-in-from-right duration-300">
             
             {showRatingModal && renderRatingModal()}

             <div className="absolute top-4 left-0 right-0 flex justify-center z-10">
                 <span className="text-[10px] font-bold text-muted bg-card border border-border px-3 py-1 rounded-full shadow-sm">
                     Live Support
                 </span>
             </div>

             <div ref={scrollRef} className={`flex-1 p-4 pt-12 space-y-4 overflow-y-auto no-scrollbar ${showRatingModal ? 'opacity-50 pointer-events-none filter blur-sm' : ''}`}>
                
                {messages.map((msg, index) => (
                  <div key={msg.id || index} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                     
                     {msg.attachmentType === 'image' && msg.attachmentUrl && (
                         <div className={`mb-1 overflow-hidden rounded-2xl border-4 ${msg.sender === 'user' ? 'border-[#FFC107]' : 'border-hover'}`}>
                             <img src={msg.attachmentUrl} alt="attachment" className="max-w-[200px] max-h-[200px] object-cover" />
                         </div>
                     )}

                     {msg.attachmentType === 'audio' && (
                         <div className={`flex items-center space-x-2 px-4 py-3 rounded-2xl mb-1 ${msg.sender === 'user' ? 'bg-[#FFC107] text-black' : 'bg-hover text-txt'}`}>
                             <div className={`p-2 rounded-full ${msg.sender === 'user' ? 'bg-black/10' : 'bg-card'}`}>
                                 <Play size={16} fill="currentColor" />
                             </div>
                             <div className="h-1 w-24 bg-current opacity-30 rounded-full" />
                             <span className="text-[10px] font-bold">Audio</span>
                         </div>
                     )}

                     {msg.text && (
                        <div className={`max-w-[85%] p-4 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${
                            msg.sender === 'user' 
                            ? 'bg-[#FFC107] text-black rounded-tr-none' 
                            : 'bg-hover text-txt border border-border rounded-tl-none'
                        }`}>
                            {msg.text}
                        </div>
                     )}
                     
                     <span className={`text-[10px] mt-1 font-bold opacity-50 ${msg.sender === 'user' ? 'text-muted mr-1' : 'text-muted ml-1'}`}>
                        {formatTime(msg.timestamp)}
                     </span>
                  </div>
                ))}
                
                {isChatClosed && !showRatingModal && (
                    <div className="flex justify-center my-4 opacity-50">
                        <span className="text-[10px] font-bold text-muted uppercase">Chat ended</span>
                    </div>
                )}
             </div>

             <div className={`p-3 bg-card border-t border-border ${showRatingModal ? 'opacity-20 pointer-events-none' : ''}`}>
                <div className="flex items-center space-x-2">
                   <button 
                        onClick={() => setShowAttachments(true)}
                        className="p-3 text-muted hover:text-txt transition-colors"
                   >
                       <Paperclip size={24} />
                   </button>
                   
                   <div className="flex-1 bg-hover rounded-full px-4 py-3 flex items-center border border-transparent focus-within:border-[#FFC107] transition-all">
                       <input 
                        type="text" 
                        placeholder={isChatClosed ? "Chat ended." : "Type your message..."}
                        className="flex-1 bg-transparent text-sm outline-none font-medium text-txt placeholder-muted"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        disabled={isChatClosed}
                       />
                       <button className="ml-2 text-muted hover:text-[#FFC107] transition-colors">
                           <Smile size={20} />
                       </button>
                   </div>
                   
                   {chatMessage.trim() ? (
                       <button 
                        onClick={() => handleSendMessage()}
                        className="p-3 bg-[#FFC107] text-black rounded-full shadow-lg hover:bg-[#FFB300] transition-colors active:scale-95"
                       >
                          <Send size={20} fill="currentColor" />
                       </button>
                   ) : (
                       <button className="p-3 text-muted hover:text-txt transition-colors">
                           <Mic size={24} />
                       </button>
                   )}
                </div>
             </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default SupportOverlay;
