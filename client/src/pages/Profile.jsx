import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { FiUser, FiMail, FiShield, FiCalendar } from 'react-icons/fi';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-emerald-500 text-white flex items-center justify-center text-3xl font-extrabold shadow-lg shadow-emerald-500/30 uppercase">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{user?.name}</h1>
            <div className="inline-block mt-1 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold text-xs capitalize">
              {user?.role} Account
            </div>
          </div>
        </div>

        <div className="mt-8 grid sm:grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-700/50 pt-6">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <FiMail className="w-5 h-5 text-emerald-500" />
            <div>
              <div className="text-xs text-slate-400">Email Address</div>
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user?.email}</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <FiShield className="w-5 h-5 text-emerald-500" />
            <div>
              <div className="text-xs text-slate-400">Role Authorization</div>
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 capitalize">{user?.role}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
