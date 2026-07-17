import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Bell, Check, Clock, Globe } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Button from '../../../components/UI/Button';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initial HTTP Fetch routine to mount permanent structure
  const fetchHistoricalNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to sync notifications');
      }

      setNotifications(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoricalNotifications();

    // Spawn identical Web Socket watcher strictly for dynamic appending
    const socket = io(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000');
    
    let activeUserId = null;
    try {
      const ustr = localStorage.getItem('user');
      if (ustr) {
        const parsed = JSON.parse(ustr);
        activeUserId = parsed.id || parsed._id;
      }
    } catch(e) {}

    socket.on('connect', () => {
      if(activeUserId) socket.emit('join', activeUserId);
    });

    socket.on('newNotification', (data) => {
      // Data from socket might lack MongoDB structural fields natively like _id/createdAt immediately.
      // Unshift it to the top with injected fields until server-refresh syncs natively
      setNotifications(prev => [{
        _id: 'temp_' + Date.now(),
        title: data.title,
        message: data.message,
        type: data.type || 'system',
        read: false,
        createdAt: new Date().toISOString()
      }, ...prev]);
    });

    return () => socket.disconnect();
  }, []);

  const markAllRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch('/api/notifications/read-all', {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
       console.error("Mark All Read Error", err);
    }
  };

  const markSingleRead = async (id) => {
    // If it's a temporary socket ID, just flag visually (Cannot PUT temporary strings safely)
    if (id.startsWith('temp_')) {
      return setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    }

    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error("Mark Read Error", err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-surface-500 font-medium">
        <Bell className="w-8 h-8 animate-pulse mb-3 text-primary-500" />
        Synchronizing system notifications...
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-surface-900">
            <Globe className="w-6 h-6 text-primary-600" /> Inbox Center
          </h1>
          <p className="text-surface-500 text-sm mt-1 flex items-center gap-1.5 font-medium">
             You currently have <span className={unreadCount > 0 ? 'text-red-500 font-bold' : 'text-surface-500'}>{unreadCount} unread</span> alerts locally.
          </p>
        </div>
        
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllRead} className="bg-white hover:bg-surface-50 h-9 text-sm shadow-sm font-semibold">
            <Check className="w-4 h-4 mr-2" /> Mark All As Read
          </Button>
        )}
      </div>

      {error ? (
        <Card className="bg-red-50 text-red-600 border border-red-200">
           {error}
        </Card>
      ) : notifications.length === 0 ? (
        <Card className="text-center p-16 flex flex-col items-center justify-center border-dashed">
          <Bell className="w-12 h-12 text-surface-300 mb-4" />
          <h3 className="text-lg font-bold text-surface-900">You are completely caught up!</h3>
          <p className="text-surface-500 max-w-sm mt-2 text-sm">System updates, logistical matches, and ecosystem statistics will surface right here.</p>
        </Card>
      ) : (
        <div className="flex flex-col rounded-2xl border border-surface-200 shadow-sm bg-white overflow-hidden relative">
          {notifications.map((notif, idx) => (
            <div 
              key={notif._id || idx} 
              className={`flex flex-col sm:flex-row gap-4 sm:gap-6 p-5 sm:p-6 transition-colors border-b last:border-0 border-surface-100 relative group ${!notif.read ? 'bg-primary-50/30' : 'bg-white hover:bg-surface-50'}`}
            >
               {/* Unread dot indicator */}
               {!notif.read && (
                 <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-500"></div>
               )}

               <div className="flex-1 space-y-2">
                 <div className="flex items-start justify-between">
                    <h3 className={`text-[15px] font-bold ${!notif.read ? 'text-surface-900' : 'text-surface-700'}`}>
                      {notif.title}
                    </h3>
                    {!notif.read && (
                       <button onClick={() => markSingleRead(notif._id)} className="opacity-0 group-hover:opacity-100 text-xs font-bold text-primary-600 hover:text-primary-800 transition-opacity bg-primary-100 px-2 py-1 rounded">
                         Mark Read
                       </button>
                    )}
                 </div>
                 <p className={`text-sm leading-relaxed ${!notif.read ? 'text-surface-700 font-medium' : 'text-surface-500'}`}>
                   {notif.message}
                 </p>
                 <div className="flex items-center gap-1.5 pt-1 text-xs font-semibold text-surface-400">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(notif.createdAt).toLocaleString(undefined, {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                 </div>
               </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}