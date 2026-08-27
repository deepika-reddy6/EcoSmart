import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
  FiLayers,
  FiFileText,
  FiTruck,
  FiUsers,
  FiBarChart2,
  FiAlertTriangle,
  FiCheckCircle,
  FiArrowRight,
} from 'react-icons/fi';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await api.get('/admin/analytics/overview');
        if (res.success && res.data) {
          setStats(res.data);
        }
      } catch (err) {
        console.error('Error fetching admin analytics overview:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl border border-slate-800">
        <h1 className="text-3xl font-extrabold">Admin Control Center ⚡</h1>
        <p className="mt-2 text-slate-300 text-sm max-w-xl">
          System-wide oversight for bin management, report verification, route optimization, and AI analytics metrics.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/admin/analytics"
            className="px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
          >
            <FiBarChart2 className="w-4 h-4" />
            View Aggregated Analytics
          </Link>
          <Link
            to="/admin/routes"
            className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
          >
            <FiTruck className="w-4 h-4" />
            Manage Collection Routes
          </Link>
        </div>
      </div>

      {/* Analytics KPI Overview */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading system metrics...</div>
      ) : stats ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Bins</span>
              <FiLayers className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{stats.bins?.total || 0}</div>
            <div className="text-xs text-red-500 font-semibold mt-1 flex items-center gap-1">
              <FiAlertTriangle className="w-3.5 h-3.5" /> {stats.bins?.overflowing || 0} Overflowing
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Reports Today</span>
              <FiFileText className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{stats.reports?.today || 0}</div>
            <div className="text-xs text-amber-500 font-semibold mt-1">
              {stats.reports?.pending || 0} Pending Review
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Users</span>
              <FiUsers className="w-5 h-5 text-purple-500" />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{stats.users?.total || 0}</div>
            <div className="text-xs text-slate-400 font-semibold mt-1">
              {stats.users?.citizens || 0} Citizens Registered
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Resolved Reports</span>
              <FiCheckCircle className="w-5 h-5 text-teal-500" />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{stats.reports?.resolved || 0}</div>
            <div className="text-xs text-emerald-500 font-semibold mt-1">
              {stats.reports?.verified || 0} Verified Active
            </div>
          </div>
        </div>
      ) : null}

      {/* Admin Modules Navigation */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link to="/admin/bins" className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:border-emerald-500 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <FiLayers className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center justify-between">
            Manage Bins <FiArrowRight className="w-4 h-4 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Create, update fill levels, & delete smart bins</p>
        </Link>

        <Link to="/admin/reports" className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:border-blue-500 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <FiFileText className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center justify-between">
            Review Reports <FiArrowRight className="w-4 h-4 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Approve, reject, or re-trigger AI vision analysis</p>
        </Link>

        <Link to="/admin/routes" className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:border-purple-500 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <FiTruck className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center justify-between">
            Manage Routes <FiArrowRight className="w-4 h-4 text-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Nearest neighbor TSP route optimizer</p>
        </Link>

        <Link to="/admin/users" className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:border-amber-500 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <FiUsers className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center justify-between">
            User Accounts <FiArrowRight className="w-4 h-4 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">View registered citizens & admins</p>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
