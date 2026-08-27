import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { FiFileText, FiClock, FiCheckCircle, FiPlus, FiCpu } from 'react-icons/fi';

const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchMyReports = async () => {
    try {
      const url = statusFilter ? `/reports?status=${statusFilter}` : '/reports';
      const res = await api.get(url);
      if (res.success && res.data) {
        setReports(res.data);
      }
    } catch (err) {
      console.error('Error loading my reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReports();
  }, [statusFilter]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'resolved':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
            <FiCheckCircle className="w-3.5 h-3.5" /> Resolved
          </span>
        );
      case 'verified':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 flex items-center gap-1">
            <FiCheckCircle className="w-3.5 h-3.5" /> Verified
          </span>
        );
      case 'rejected':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
            Rejected
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1">
            <FiClock className="w-3.5 h-3.5" /> Pending Review
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Submitted Reports</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track status updates and AI vision inspection details for your reports
          </p>
        </div>

        <Link
          to="/citizen/report"
          className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
        >
          <FiPlus className="w-4 h-4" />
          Submit New Report
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-3 overflow-x-auto">
        {['', 'pending', 'verified', 'resolved', 'rejected'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-colors ${
              statusFilter === st
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            }`}
          >
            {st === '' ? 'All Reports' : st}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading your reports...</div>
      ) : reports.length === 0 ? (
        <div className="p-12 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 text-center text-slate-500 dark:text-slate-400">
          <FiFileText className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          No waste reports found for the selected filter.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {reports.map((report) => (
            <div
              key={report._id}
              className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  {getStatusBadge(report.status)}
                  <span className="text-xs text-slate-400">{new Date(report.reportedAt).toLocaleDateString()}</span>
                </div>

                <div className="flex gap-4">
                  <img
                    src={report.imageUrl.startsWith('http') ? report.imageUrl : `http://localhost:5000${report.imageUrl}`}
                    alt="Waste report"
                    className="w-24 h-24 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=300&q=80';
                    }}
                  />
                  <div className="space-y-1.5 flex-1">
                    <h3 className="font-bold text-slate-900 dark:text-white line-clamp-1">
                      {report.location?.address}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {report.description || 'No description provided.'}
                    </p>

                    <div className="pt-2 flex flex-wrap gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-700/60 font-semibold text-slate-700 dark:text-slate-300 capitalize flex items-center gap-1">
                        <FiCpu className="w-3 h-3 text-emerald-500" /> {report.aiDetectedWasteType}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold">
                        Fill: {report.aiDetectedFillLevel}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReports;
