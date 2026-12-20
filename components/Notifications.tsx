
import React, { useState, useEffect, useMemo } from 'react';
import { X, Bell, Zap, ShieldCheck, Gift, Clock, CheckCheck, Trash2, BellOff } from 'lucide-react';
import { db } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface NotificationItem {
  id: string;
  type: 'SIGNAL' | 'SECURITY' | 'PROMO' | 'SYSTEM';
  title: string;
  message: string;
  time: string;
  timestamp: number;
  isRead: boolean;
}

const Notifications: React.FC<Props> = ({ isOpen, onClose }) => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [readIds, setReadIds] = useState<string[]>(() => {
      try {
          const saved = localStorage.getItem('readNotificationIds');
          return saved ? JSON.parse(saved) : [];
      } catch { return []; }
  });

  // Keep Firestore Listener independent of local read state
  useEffect(() => {
      const q = query(collection(db, "system_notifications"), orderBy("timestamp", "desc"), limit(20));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
          const fetched = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
          })) as any[];
          
          setItems(fetched.map(data => ({
            id: data.id,
            type: data.type || 'SYSTEM',
            title: data.title || 'Notification',
            message: data.message || '',
            time: new Date(data.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }),
            timestamp: data.timestamp,
            isRead: false 
          })));
      }, (err) => {
          console.warn("System notifications listener restricted.", err.message);
      });

      return () => unsubscribe();
  }, []); 

  const processedItems = useMemo(() => {
      return items.map(item => ({
          ...item,
          isRead: readIds.includes(item.id)
      }));
  }, [items, readIds]);

  if (!isOpen) return null;

  const markAllRead = () => {
    const allIds = items.map(i => i.id);
    const uniqueIds = Array.from(new Set([...readIds, ...allIds]));
    setReadIds(uniqueIds);
    localStorage.setItem('readNotificationIds', JSON.stringify(uniqueIds));
  };

  const markAsRead = (id: string) => {
      if (readIds.includes(id)) return;
      const newReadIds = [...readIds, id];
      setReadIds(newReadIds);
      localStorage.setItem('readNotificationIds', JSON.stringify(newReadIds));
  };

  const clearAll = () => {
    markAllRead();
    setItems([]); 
  };

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'SIGNAL': return <Zap size={18} fill="currentColor" className="text-blue-500" />;
      case 'SECURITY': return <ShieldCheck size={18} className="text-green-500" />;
      case 'PROMO': return <Gift size={18} className="text-orange-500" />;
      case 'SYSTEM': return <Bell size={18} className="text-muted" />;
      default: return <Bell size={18} className="text-muted" />;
    }
  };

  const getBgColor = (type: NotificationItem['type']) => {
    switch (type) {
      case 'SIGNAL': return 'bg-blue-500/10';
      case 'SECURITY': return 'bg-green-500/10';
      case 'PROMO': return 'bg-orange-500/10';
      case 'SYSTEM': return 'bg-hover';
      default: return 'bg-hover';
    }
  };

  return (
    <div className="absolute inset-0 top-0 bg-main z-[70] flex flex-col animate-in slide-in-from-right duration-300 text-txt">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-card sticky top-0 z-10 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Bell size={22} className="text-[#315CFD]" />
            {processedItems.some(i => !i.isRead) && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 border-2 border-card rounded-full"></span>
            )}
          </div>
          <h2 className="text-lg font-black text-txt uppercase tracking-tight">Notifications</h2>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-hover rounded-full transition-colors"><X size={24} className="text-muted hover:text-txt" /></button>
      </div>

      {processedItems.length > 0 && (
        <div className="px-5 py-2 bg-card border-b border-border flex justify-between items-center">
           <button onClick={markAllRead} className="text-[10px] font-black text-[#315CFD] uppercase tracking-widest flex items-center space-x-1 hover:text-blue-400"><CheckCheck size={12} /><span>Mark all as read</span></button>
           <button onClick={clearAll} className="text-[10px] font-black text-red-400 uppercase tracking-widest flex items-center space-x-1 hover:text-red-300"><Trash2 size={12} /><span>Clear</span></button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto no-scrollbar bg-main">
        {processedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-10 text-center animate-in fade-in duration-500">
             <div className="w-24 h-24 bg-card rounded-[2.5rem] flex items-center justify-center text-muted shadow-sm mb-6 border border-border"><BellOff size={48} /></div>
             <h3 className="text-xl font-black text-txt tracking-tight">All caught up!</h3>
             <p className="text-sm text-muted mt-2 leading-relaxed">You don't have any new notifications right now.</p>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            {processedItems.map((item) => (
              <div key={item.id} onClick={() => markAsRead(item.id)} className={`p-5 rounded-[2rem] border transition-all hover:border-[#315CFD]/30 cursor-pointer relative overflow-hidden group ${item.isRead ? 'bg-card border-border' : 'bg-hover border-[#315CFD]/40 ring-1 ring-[#315CFD]/10'}`}>
                {!item.isRead && (<div className="absolute top-0 right-0 bg-[#315CFD] text-white px-3 py-1 rounded-bl-2xl text-[8px] font-black uppercase tracking-widest shadow-sm">New</div>)}
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-2xl shrink-0 transition-transform group-hover:scale-110 duration-300 ${getBgColor(item.type)}`}>{getIcon(item.type)}</div>
                  <div className="flex-1">
                    <h3 className={`font-bold text-sm ${item.isRead ? 'text-txt/80' : 'text-txt'}`}>{item.title}</h3>
                    <p className="text-xs text-muted leading-relaxed mb-4">{item.message}</p>
                    <div className="flex items-center justify-between pt-3 border-t border-border">
                       <div className="flex items-center text-[10px] text-muted font-bold uppercase tracking-widest"><Clock size={10} className="mr-1" />{item.time}</div>
                       {item.isRead ? (<CheckCheck size={14} className="text-blue-500" />) : (<div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="p-6 bg-card border-t border-border text-center"><p className="text-[10px] text-muted font-bold uppercase tracking-widest">Stay updated with Hamproo</p></div>
    </div>
  );
};

export default Notifications;
