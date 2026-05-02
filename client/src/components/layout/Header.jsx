import { useDispatch, useSelector } from 'react-redux';
import { Bell, Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import { toggleMobileSidebar } from '../../store/slices/uiSlice';
import { markAllNotifsRead, markNotifRead } from '../../store/slices/authSlice';
import { formatRelative } from '../../utils/helpers';
import Avatar from '../shared/Avatar';
import api from '../../utils/api';

const Header = ({ title }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = user?.notifications?.filter(n => !n.read).length || 0;

  const handleMarkAllRead = async () => {
    try {
      await api.put('/users/notifications/read-all');
      dispatch(markAllNotifsRead());
    } catch (_) {}
  };

  const handleMarkRead = async (notifId) => {
    try {
      await api.put(`/users/notifications/${notifId}/read`);
      dispatch(markNotifRead(notifId));
    } catch (_) {}
  };

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-3.5 flex items-center justify-between">
      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          className="md:hidden p-2 rounded-lg hover:bg-slate-100"
          onClick={() => dispatch(toggleMobileSidebar())}
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative">
          <button
            className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
            onClick={() => setNotifOpen(!notifOpen)}
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-20 overflow-hidden animate-fade-in">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                  <span className="text-sm font-semibold text-slate-900">Notifications</span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button onClick={handleMarkAllRead} className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">
                        Mark all read
                      </button>
                    )}
                    <button onClick={() => setNotifOpen(false)} className="text-slate-400 hover:text-slate-600">
                      <X size={16} />
                    </button>
                  </div>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {(!user?.notifications || user.notifications.length === 0) ? (
                    <div className="p-6 text-center text-sm text-slate-400">No notifications</div>
                  ) : (
                    [...(user.notifications || [])].reverse().slice(0, 15).map((notif) => (
                      <div
                        key={notif._id}
                        className={`px-4 py-3 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors ${!notif.read ? 'bg-indigo-50/50' : ''}`}
                        onClick={() => handleMarkRead(notif._id)}
                      >
                        <p className="text-sm text-slate-700">{notif.message}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{formatRelative(notif.createdAt)}</p>
                        {!notif.read && <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1" />}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Avatar */}
        <Avatar user={user} size="sm" />
      </div>
    </header>
  );
};

export default Header;
