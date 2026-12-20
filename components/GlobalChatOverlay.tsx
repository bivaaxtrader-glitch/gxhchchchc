
import React, { useState, useEffect, useRef } from 'react';
import { X, Send, ArrowLeft, Users, ShieldCheck, Crown, Pin, MoreVertical, Hash, Globe, Smile, Zap, Loader2, Wifi, Lock } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: number;
  user: string;
  text: string;
  type: 'USER' | 'ADMIN' | 'VIP' | 'SYSTEM';
  country: string;
  time: string;
  channel: string;
}

// Channels Configuration
const CHANNELS = [
    { id: 'general', name: 'General', icon: <Globe size={14} /> },
    { id: 'vip', name: 'VIP Signals', icon: <Crown size={14} className="text-yellow-500" /> },
    { id: 'bangla', name: 'Bangla Chat', icon: <img src="https://flagcdn.com/w20/bd.png" className="w-3.5 h-3.5 rounded-sm" alt="BD"/> }
];

// Extensive Virtual Users Database
const VIRTUAL_USERS = [
  { name: 'CryptoKing_99', country: 'us', type: 'VIP' },
  { name: 'Dhaka_Trader_BD', country: 'bd', type: 'USER' },
  { name: 'Rahul_Sharma', country: 'in', type: 'USER' },
  { name: 'Alpha_Wolf_X', country: 'ae', type: 'VIP' },
  { name: 'Sarah_Jones', country: 'gb', type: 'USER' },
  { name: 'Hans_Muller', country: 'de', type: 'VIP' },
  { name: 'Bd_Earner_71', country: 'bd', type: 'USER' },
  { name: 'Binary_Boss_CA', country: 'ca', type: 'VIP' },
  { name: 'Lucky_Winner_AU', country: 'au', type: 'USER' },
  { name: 'Forex_Guru_ZA', country: 'za', type: 'USER' },
  { name: 'Sylheti_Vip_Boy', country: 'bd', type: 'VIP' },
  { name: 'Tokyo_Drift', country: 'jp', type: 'USER' },
  { name: 'Carlos_MX', country: 'mx', type: 'USER' },
  { name: 'Elena_Ru', country: 'ru', type: 'VIP' },
  { name: 'Nguyen_Trader', country: 'vn', type: 'USER' },
  { name: 'Ali_Hassan', country: 'pk', type: 'USER' },
  { name: 'Trading_Master_ID', country: 'id', type: 'USER' },
  { name: 'Chittagong_Pro', country: 'bd', type: 'VIP' },
  { name: 'Rajshahi_King', country: 'bd', type: 'USER' },
  { name: 'Barisal_Boy', country: 'bd', type: 'USER' },
  { name: 'Khulna_Trader', country: 'bd', type: 'USER' },
  { name: 'Pedro_BR', country: 'br', type: 'USER' },
  { name: 'John_Doe_US', country: 'us', type: 'USER' },
  { name: 'Ahmed_UAE', country: 'ae', type: 'VIP' },
  { name: 'Fatima_TR', country: 'tr', type: 'USER' },
  { name: 'Kim_KR', country: 'kr', type: 'VIP' },
  { name: 'Chin_SG', country: 'sg', type: 'USER' },
  { name: 'David_UK', country: 'gb', type: 'VIP' },
  { name: 'Maria_ES', country: 'es', type: 'USER' },
  { name: 'Comilla_Top', country: 'bd', type: 'USER' }
];

// Expanded Chat Templates with Dynamic Placeholders
const CHAT_TEMPLATES: Record<string, string[]> = {
    general: [
        "{Asset} breaking resistance! 🚀",
        "Market is very volatile right now, trade carefully.",
        "Anyone trading Crypto today?",
        "Withdrawal received in {Time} mins! Fast service 😍",
        "{Asset} going DOWN 👇",
        "Support level rejected on {Asset}, buy now!",
        "Just recovered my losses. Patience is key.",
        "Good luck everyone!",
        "Just hit my daily target of ${Amount}. Done for today.",
        "Is {Asset} OTC open?",
        "Hello from {Country}!",
        "How is the market today?",
        "Nice drop on {Asset}.",
        "Be careful with {Asset} OTC.",
        "Anyone here from India?",
        "Deposited via Crypto, instant credit.",
        "Love this platform, very smooth.",
        "My strategy works best on {Asset}.",
        "Can someone explain RSI?",
        "Wait for the next candle.",
        "Trend is your friend.",
        "Don't trade against the trend guys.",
        "Who is winning the tournament?",
        "I need {Amount} more for VIP.",
        "Let's go bulls! 🐂",
        "Bears are taking over {Asset} 🐻",
    ],
    vip: [
        "{Asset} Buy {Time} Min confirmed ✅",
        "VIP Signal: {Asset} LOWER now!",
        "Whale movement detected on {Asset} 🐋",
        "Strong sell pressure on JPY pairs.",
        "My strategy is giving 90% accuracy today.",
        "Another ITM! VIP group rocks 🔥",
        "Signal {Number} WIN 🤑",
        "Thanks admin for the signal.",
        "Compounding looking good.",
        "Recovery trade successful.",
        "Don't overtrade guys, follow MM.",
        "Wait for admin confirmation.",
        "Entering big on {Asset}.",
        "Clean chart, easy win.",
        "4/5 wins today. Stopping now.",
        "Join the Telegram for more signals.",
        "Is the next signal ready?",
        "Boom! 💰",
        "Sniper entry on {Asset}.",
        "Respect the money management.",
    ],
    bangla: [
        "ভাই {Asset} এর অবস্থা কি?",
        "বিকাশ এ উইথড্র কতক্ষণ লাগে?",
        "আজকে মার্কেট খুব ভালো, প্রফিট করলাম {Amount} টাকা।",
        "কারও কাছে ভালো সিগন্যাল আছে?",
        "লস খাবেন না, মানি ম্যানেজমেন্ট ফলো করেন।",
        "ভাই সাপোর্ট এ কথা বলেন, ঠিক করে দিবে।",
        "ট্রেডিং এ ধৈর্য লাগে ভাই।",
        "কেমন আছেন সবাই?",
        "আমার ডিপোজিট হতে ৫ মিনিট লাগছে।",
        "ভাই ১ মিনিটের ক্যান্ডেল দেখেন।",
        "সিগন্যাল গ্রুপ এ জয়েন করেন।",
        "আজকে {Asset} খুব নড়ছে।",
        "ওটিসি মার্কেট এখন ভালো না।",
        "উইথড্র কি চালু আছে?",
        "ভাই আমি নতুন, কি করব?",
        "ট্রেড লস হইছে ভাই। রিকভার করব কিভাবে?",
        "৫০০০ টাকা লাভ করলাম।",
        "সবাই সাবধানে ট্রেড করবেন।",
        "নেটওয়ার্ক প্রবলেম করতেছে কার কার?",
        "ভাই আপনার বাসা কই?",
        "কুমিল্লার কেউ আছেন?",
        "সিলেট এর ভাই ব্রাদার সাড়া দেন।",
        "টাকা কি নগদে তোলা যায়?",
        "ভাই স্ট্র্যাটেজি টা শিখাবেন?",
        "আজকে আর ট্রেড করব না।",
    ]
};

const ASSETS_NAMES = ['EUR/USD', 'GBP/USD', 'Gold', 'BTC', 'ETH', 'USD/JPY', 'AUD/CAD', 'Silver', 'NGAS'];
const COUNTRIES_NAMES = ['Brazil', 'India', 'UK', 'Vietnam', 'Dubai', 'Germany', 'France', 'Japan'];

const getRandomMessage = (channel: string) => {
    const templates = CHAT_TEMPLATES[channel] || CHAT_TEMPLATES['general'];
    let text = templates[Math.floor(Math.random() * templates.length)];
    text = text.replace('{Asset}', ASSETS_NAMES[Math.floor(Math.random() * ASSETS_NAMES.length)]);
    text = text.replace('{Amount}', (Math.floor(Math.random() * 50) * 10 + 50).toString());
    text = text.replace('{Time}', (Math.floor(Math.random() * 15) + 5).toString());
    text = text.replace('{Country}', COUNTRIES_NAMES[Math.floor(Math.random() * COUNTRIES_NAMES.length)]);
    text = text.replace('{Number}', (Math.floor(Math.random() * 5) + 1).toString());
    return text;
};

const GlobalChatOverlay: React.FC<Props> = ({ isOpen, onClose }) => {
  const [activeChannel, setActiveChannel] = useState('general');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [onlineCount, setOnlineCount] = useState(1245);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
      if (isOpen) {
          handleChannelSwitch('general');
      }
  }, [isOpen]);

  const handleChannelSwitch = (channel: string) => {
      setIsLoading(true);
      setActiveChannel(channel);
      setMessages([]); // Clear old messages

      // Simulate network connection delay
      setTimeout(() => {
          const initials: Message[] = [
              { id: 1, user: 'System', text: 'Welcome to the global trading floor. Please follow community guidelines.', type: 'SYSTEM', country: 'un', time: 'Now', channel: 'all' },
              { id: 2, user: 'Support_Anna', text: 'Admin support is online. Report suspicious activity immediately.', type: 'ADMIN', country: 'gb', time: 'Now', channel: 'all' }
          ];
          setMessages(initials);
          setIsLoading(false);
      }, 1500);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeChannel, isLoading]);

  useEffect(() => {
    if (!isOpen) return;
    
    const loop = () => {
        const delay = Math.floor(Math.random() * 6000) + 2000; 
        const timer = setTimeout(() => {
            setOnlineCount(prev => prev + Math.floor(Math.random() * 5) - 2);
            if (isLoading) { loop(); return; } // Don't add messages while loading

            let possibleUsers = VIRTUAL_USERS;
            if (activeChannel === 'bangla') {
                possibleUsers = VIRTUAL_USERS.filter(u => u.country === 'bd' || u.country === 'in'); 
            } else if (activeChannel === 'vip') {
                possibleUsers = VIRTUAL_USERS.filter(u => u.type === 'VIP' || Math.random() > 0.8); 
            }

            if (possibleUsers.length > 0) {
                const randomUser = possibleUsers[Math.floor(Math.random() * possibleUsers.length)];
                const randomText = getRandomMessage(activeChannel);
                
                const newMsg: Message = {
                    id: Date.now(),
                    user: randomUser.name,
                    text: randomText,
                    type: randomUser.type as any,
                    country: randomUser.country,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    channel: activeChannel
                };

                setMessages(prev => {
                    const updated = [...prev, newMsg];
                    if (updated.length > 50) return updated.slice(updated.length - 50);
                    return updated;
                });
            }
            loop();
        }, delay);
        return timer;
    };
    const activeTimer = loop();
    return () => clearTimeout(activeTimer);
  }, [isOpen, activeChannel, isLoading]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    
    const newMsg: Message = {
        id: Date.now(),
        user: 'You',
        text: inputText,
        type: 'USER',
        country: 'bd',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        channel: activeChannel
    };

    setMessages(prev => [...prev, newMsg]);
    setInputText('');

    if (inputText.toLowerCase().includes('signal') || inputText.toLowerCase().includes('help')) {
        setTimeout(() => {
            const reply: Message = {
                id: Date.now() + 1,
                user: 'Support_Bot',
                text: activeChannel === 'bangla' ? 'অনুগ্রহ করে অপেক্ষা করুন, আমাদের অ্যাডমিন শীঘ্রই উত্তর দেবেন।' : 'Please wait, our experts are analyzing the market.',
                type: 'ADMIN',
                country: 'un',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                channel: activeChannel
            };
            setMessages(p => [...p, reply]);
        }, 1500);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[500] bg-main flex flex-col animate-in slide-in-from-right duration-300 text-txt font-sans">
      
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-border bg-card sticky top-0 z-20 shadow-lg">
        <div className="flex items-center space-x-3">
          <button onClick={onClose} className="p-2 hover:bg-hover rounded-full transition-colors">
            <ArrowLeft size={22} className="text-muted hover:text-txt" />
          </button>
          <div>
            <h2 className="text-lg font-black text-txt flex items-center space-x-2">
              <span>Traders Room</span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
            </h2>
            <div className="flex items-center text-[10px] font-bold text-muted uppercase tracking-widest">
              <Users size={10} className="mr-1" />
              {onlineCount.toLocaleString()} Online
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
            <button className="p-2 bg-hover rounded-full text-muted hover:text-txt">
                <MoreVertical size={18} />
            </button>
        </div>
      </div>

      {/* Channel Switcher */}
      <div className="bg-card px-4 py-2 border-b border-border flex space-x-2 overflow-x-auto no-scrollbar">
          {CHANNELS.map(ch => (
              <button
                key={ch.id}
                onClick={() => { if(activeChannel !== ch.id) handleChannelSwitch(ch.id); }}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
                    activeChannel === ch.id 
                    ? 'bg-[#315CFD] text-white border-[#315CFD] shadow-lg shadow-blue-900/20' 
                    : 'bg-hover text-muted hover:bg-main border-transparent'
                }`}
              >
                  {ch.icon}
                  <span>{ch.name}</span>
              </button>
          ))}
      </div>

      {/* Pinned Message */}
      <div className="bg-hover/50 border-b border-border px-4 py-2 flex items-center justify-between backdrop-blur-sm">
          <div className="flex items-center space-x-2 overflow-hidden">
              <Pin size={12} className="text-orange-500 shrink-0" fill="currentColor" />
              <p className="text-[10px] font-bold text-muted truncate">
                  <span className="text-orange-500 uppercase mr-1">Alert:</span> 
                  High volatility expected on USD pairs at 14:30 GMT due to NFP News.
              </p>
          </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto bg-main p-4 space-y-4 relative" ref={scrollRef}>
        {isLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-main/90 backdrop-blur-sm animate-in fade-in duration-300">
                <div className="w-16 h-16 relative flex items-center justify-center mb-4">
                    <div className="absolute inset-0 border border-[#315CFD]/30 rounded-full animate-ping"></div>
                    <div className="absolute inset-0 border-t-2 border-[#315CFD] rounded-full animate-spin"></div>
                    <Wifi size={24} className="text-[#315CFD] animate-pulse" />
                </div>
                <div className="flex items-center space-x-2 text-[10px] font-black text-[#315CFD] uppercase tracking-widest">
                    <Lock size={10} />
                    <span>Encrypting Connection...</span>
                </div>
                <p className="text-[9px] text-gray-500 font-mono mt-1">JOINING #{activeChannel.toUpperCase()}</p>
            </div>
        )}

        {messages.map((msg) => {
            const isMe = msg.user === 'You';
            const isAdmin = msg.type === 'ADMIN';
            const isVip = msg.type === 'VIP';
            const isSystem = msg.type === 'SYSTEM';

            if (isSystem) {
                return (
                    <div key={msg.id} className="flex justify-center my-4">
                        <div className="bg-card border border-border px-4 py-1.5 rounded-full text-[10px] font-bold text-muted uppercase tracking-wider">
                            {msg.text}
                        </div>
                    </div>
                );
            }

            return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                    <div className={`max-w-[85%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        
                        {!isMe && (
                            <div className="flex items-center space-x-1.5 mb-1 pl-1">
                                {msg.country !== 'un' && (
                                    <img 
                                        src={`https://flagcdn.com/w20/${msg.country}.png`} 
                                        alt="flag" 
                                        className="w-3 h-3 rounded-full object-cover"
                                    />
                                )}
                                <span className={`text-[10px] font-black ${
                                    isAdmin ? 'text-[#315CFD]' : 
                                    isVip ? 'text-yellow-500' : 'text-muted'
                                }`}>
                                    {msg.user}
                                </span>
                                {isAdmin && <ShieldCheck size={10} className="text-[#315CFD]" />}
                                {isVip && <div className="bg-yellow-500/20 px-1 rounded text-[8px] font-black text-yellow-500 flex items-center"><Crown size={8} className="mr-0.5" /> VIP</div>}
                            </div>
                        )}

                        <div className={`px-4 py-2.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm break-words relative ${
                            isMe 
                            ? 'bg-gradient-to-br from-[#315CFD] to-[#2563EB] text-white rounded-tr-none' 
                            : isAdmin
                                ? 'bg-card border border-[#315CFD]/40 text-blue-500 rounded-tl-none shadow-[0_0_15px_rgba(49,92,253,0.1)]'
                                : isVip
                                    ? 'bg-card border border-yellow-500/20 text-txt rounded-tl-none'
                                    : 'bg-card border border-border text-txt rounded-tl-none'
                        }`}>
                            {msg.text}
                        </div>
                        
                        <span className="text-[9px] text-muted font-bold mt-1 px-1">{msg.time}</span>
                    </div>
                </div>
            );
        })}
      </div>

      {/* Input Area */}
      <div className="p-3 bg-card border-t border-border">
         <div className="flex items-end space-x-2 bg-hover border border-border rounded-2xl p-2 focus-within:border-[#315CFD] transition-all shadow-sm">
            <button className="p-2 text-muted hover:text-yellow-500 transition-colors">
                <Smile size={20} />
            </button>
            <textarea 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                  }
              }}
              placeholder={`Message #${activeChannel}...`}
              className="flex-1 bg-transparent px-1 py-2 text-sm text-txt font-medium outline-none placeholder-muted resize-none max-h-24 no-scrollbar"
              rows={1}
            />
            <button 
               onClick={handleSend}
               disabled={!inputText.trim()}
               className="p-2 bg-[#315CFD] hover:bg-blue-600 text-white rounded-xl transition-all disabled:opacity-50 disabled:bg-border active:scale-95 shadow-lg shadow-blue-500/20"
            >
               <Send size={18} fill="currentColor" />
            </button>
         </div>
      </div>
    </div>
  );
};

export default GlobalChatOverlay;
