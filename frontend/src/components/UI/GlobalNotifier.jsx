import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { Bell, X } from 'lucide-react';

export default function GlobalNotifier() {
  const [notifications, setNotifications] = useState([]);
  const [showPanel, setShowPanel] = useState(false);

  useEffect(() => {
    // Connect to the backend
    const socket = io(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000');
    
    // Automatically extract User object to retrieve precise UUID
    let activeUserId = null;
    try {
      const ustr = localStorage.getItem('user');
      if (ustr) {
        const parsed = JSON.parse(ustr);
        activeUserId = parsed.id || parsed._id;
      }
    } catch(e) {}
    
    socket.on('connect', () => {
      if (activeUserId) socket.emit('join', activeUserId);
    });

    socket.on('newNotification', (data) => {
      setNotifications(prev => [data, ...prev]);
      // Optional: Play a tiny ping sound natively
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.volume = 0.5;
      audio.play().catch(() => {}); // silent catch if browser blocks autoplay
    });

    return () => socket.disconnect();
  }, []);

  const removeNotification = (index) => {
    setNotifications(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <>
      <div className="fixed top-4 right-4 z-50">
        <button 
          onClick={() => setShowPanel(!showPanel)}
          className="relative p-3 bg-white rounded-full shadow-md hover:bg-surface-50 border border-surface-200 transition-colors focus:outline-none"
        >
          <Bell className="w-6 h-6 text-surface-600" />
          {notifications.length > 0 && (
            <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs font-bold flex items-center justify-center rounded-full border-2 border-white ring-2 ring-red-500 ring-opacity-50 animate-pulse">
              {notifications.length}
            </span>
          )}
        </button>

        {showPanel && (
          <div className="absolute top-14 right-0 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-surface-200 overflow-hidden transform origin-top-right transition-all">
            <div className="bg-surface-50 p-4 border-b border-surface-200 flex justify-between items-center">
               <h3 className="font-bold text-surface-900 flex items-center gap-2"><Bell className="w-4 h-4"/> Notifications</h3>
               <button onClick={() => setNotifications([])} className="text-xs text-primary-600 hover:text-primary-800 font-medium bg-primary-50 px-2 py-1 rounded">Mark All Read</button>
            </div>
            <div className="max-h-96 overflow-y-auto no-scrollbar">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-10 text-center text-surface-400">
                  <Bell className="w-10 h-10 mb-3 opacity-20" />
                  <p className="text-sm">You have no new alerts.</p>
                </div>
              ) : (
                notifications.map((notif, idx) => (
                  <div key={idx} className="p-4 border-b border-surface-100 hover:bg-surface-50 transition-colors relative group">
                     <button onClick={() => removeNotification(idx)} className="absolute top-4 right-4 p-1 text-surface-400 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all rounded-md hover:bg-red-50">
                        <X className="w-4 h-4" />
                     </button>
                     <p className="font-bold text-sm text-surface-900 mb-1 flex items-center gap-2">
                       <span className={`w-2 h-2 rounded-full inline-block ${notif.type === 'food_alert' ? 'bg-primary-500' : 'bg-blue-500'}`}></span>
                       {notif.title}
                     </p>
                     <p className="text-sm text-surface-600 leading-relaxed pl-4 pr-6">{notif.message}</p>
                     <p className="text-[10px] text-surface-400 pl-4 mt-2 font-medium uppercase tracking-wider">Just now</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 pointer-events-none">
         {notifications.slice(0, 3).map((notif, idx) => (
            <div key={idx} className="bg-surface-900 text-white p-4 rounded-xl shadow-2xl pointer-events-auto flex items-start gap-4 min-w-[320px] max-w-[400px] border border-surface-700 animate-in slide-in-from-right-8 fade-in duration-300">
               <div className="bg-primary-500 rounded-full p-2.5 mt-0.5 shadow-inner">
                  <Bell className="w-4 h-4 text-white" />
               </div>
               <div className="flex-1">
                  <h4 className="font-bold text-sm tracking-wide text-white">{notif.title}</h4>
                  <p className="text-sm text-surface-300 mt-1 leading-snug">{notif.message}</p>
               </div>
               <button onClick={() => removeNotification(idx)} className="text-surface-500 hover:text-white transition-colors bg-surface-800 p-1 rounded-full hover:bg-surface-700">
                  <X className="w-4 h-4" />
               </button>
            </div>
         ))}
      </div>
    </>
  );
}
