import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import {
  FiCamera,
  FiFileText,
  FiMapPin,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiArrowRight,
} from 'react-icons/fi';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCitizenReports = async () => {
      try {
        const res = await api.get('/reports');
        if (res.success && res.data) {
          setReports(res.data);
        }
      } catch (err) {
        console.error('Error fetching citizen reports:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCitizenReports();
  }, []);

  const totalReports = reports.length;
  const pendingCount = reports.filter((r) => r.status === 'pending').length;
  const verifiedCount = reports.filter((r) => r.status === 'verified').length;
  const resolvedCount = reports.filter((r) => r.status === 'resolved').length;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'resolved':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1 w-max">
            <FiCheckCircle className="w-3.5 h-3.5" /> Resolved
          </span>
        );
      case 'verified':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 flex items-center gap-1 w-max">
            <FiCheckCircle className="w-3.5 h-3.5" /> Verified
          </span>
        );
      case 'rejected':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 flex items-center gap-1 w-max">
            Rejected
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1 w-max">
            <FiClock className="w-3.5 h-3.5" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-xl">
        <h1 className="text-3xl font-extrabold">Welcome back, {user?.name}! 👋</h1>
        <p className="mt-2 text-emerald-100 text-sm max-w-xl">
          Report overflowing waste bins in your neighborhood to help keep your city clean and sustainable.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/citizen/report"
            className="px-5 py-2.5 rounded-2xl bg-white text-emerald-800 font-bold text-sm hover:bg-emerald-50 shadow-md transition-all flex items-center gap-2"
          >
            <FiCamera className="w-4 h-4" />
            Report Waste Now
          </Link>
          <Link
            to="/citizen/nearby-bins"
            className="px-5 py-2.5 rounded-2xl bg-emerald-700/50 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors flex items-center gap-2 border border-emerald-500/30"
          >
            <FiMapPin className="w-4 h-4" />
            Find Nearby Bins
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <FiFileText className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{totalReports}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Submitted</div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <FiClock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{pendingCount}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Pending Review</div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
            <FiCheckCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{verifiedCount}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Verified by Admin</div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center shrink-0">
            <FiCheckCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{resolvedCount}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Resolved & Cleared</div>
          </div>
        </div>
      </div>

      {/* Recent Submissions Table */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recent Waste Reports</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Your submitted photos and AI vision analysis</p>
          </div>
          <Link
            to="/citizen/my-reports"
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            View All Reports <FiArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading your reports...</div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
            <FiAlertTriangle className="w-10 h-10 mx-auto text-amber-500 mb-3" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">No reports submitted yet.</p>
            <p className="text-xs text-slate-400 mt-1">Found an overflowing bin? Take a photo and report it now!</p>
            <Link
              to="/citizen/report"
              className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              <FiCamera className="w-4 h-4" /> Report Waste
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">Photo & Location</th>
                  <th className="py-3 px-4">AI Category</th>
                  <th className="py-3 px-4">AI Fill Estimate</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Reported On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 text-sm">
                {reports.slice(0, 5).map((report) => (
                  <tr key={report._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="py-3 px-4 flex items-center gap-3">
                      <img
                        src={report.imageUrl.startsWith('http') ? report.imageUrl : `http://localhost:5000${report.imageUrl}`}
                        alt="Waste sample"
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=150&q=80';
                        }}
                      />
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white line-clamp-1">{report.location?.address}</div>
                        <div className="text-xs text-slate-400">{report.description || 'No description provided'}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 capitalize">
                        {report.aiDetectedWasteType}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                      {report.aiDetectedFillLevel}%
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(report.status)}</td>
                    <td className="py-3 px-4 text-xs text-slate-400">
                      {new Date(report.reportedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CitizenDashboard;
