import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FiBell, FiCheckCircle, FiCheck } from 'react-icons/fi';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.success && res.data) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error('Error loading notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error('Error marking notifications as read:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notifications</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">In-app alerts, report updates & route dispatches</p>
        </div>

        <button
          onClick={handleMarkAllRead}
          className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-300 hover:text-emerald-600 text-sm font-semibold transition-colors flex items-center gap-2"
        >
          <FiCheck className="w-4 h-4" />
          Mark All Read
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="p-12 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 text-center text-slate-500 dark:text-slate-400">
          <FiBell className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          No notifications found.
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div
              key={item._id}
              className={`p-4 rounded-2xl border transition-all flex items-start gap-4 ${
                item.isRead
                  ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700/60 opacity-75'
                  : 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-500/30 shadow-sm'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                <FiBell className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">{item.message}</p>
                <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="capitalize font-semibold text-emerald-600 dark:text-emerald-400">{item.type.replace('_', ' ')}</span>
                  <span>•</span>
                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
