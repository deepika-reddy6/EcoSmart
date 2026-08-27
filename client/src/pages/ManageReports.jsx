import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
  FiFileText,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiCpu,
  FiRotateCw,
  FiAlertTriangle,
} from 'react-icons/fi';

const ManageReports = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [analyzingId, setAnalyzingId] = useState(null);

  const fetchReports = async () => {
    try {
      const url = statusFilter ? `/reports?status=${statusFilter}` : '/reports';
      const res = await api.get(url);
      if (res.success && res.data) {
        setReports(res.data);
      }
    } catch (err) {
      console.error('Error fetching admin reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [statusFilter]);

  const handleUpdateStatus = async (reportId, newStatus) => {
    try {
      const res = await api.put(`/reports/${reportId}/status`, { status: newStatus });
      if (res.success) {
        fetchReports();
      }
    } catch (err) {
      setError(err.message || `Error updating status to ${newStatus}`);
    }
  };

  const handleReRunAi = async (reportId) => {
    setAnalyzingId(reportId);
    setError('');

    try {
      const res = await api.post(`/ai/analyze-report/${reportId}`);
      if (res.success) {
        fetchReports();
      }
    } catch (err) {
      setError(err.message || 'Error re-running AI vision analysis.');
    } finally {
      setAnalyzingId(null);
    }
  };

  const isWorker = user?.role === 'worker';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            {isWorker ? 'Field Cleanup Tasks' : 'Review Citizen Waste Reports'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isWorker
              ? 'Inspect citizen-reported waste overflows and mark bin sites cleaned after pickup'
              : 'Verify citizen photo submissions and update report status badges'}
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-2">
          {['', 'pending', 'verified', 'resolved', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
              }`}
            >
              {st === '' ? 'All Reports' : st}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 text-red-800 dark:text-red-300 text-sm flex items-center gap-3">
          <FiAlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading waste reports...</div>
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
              className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">
                    Reported by: <strong className="text-slate-700 dark:text-slate-200">{report.userId?.name || 'Citizen'}</strong>
                  </span>
                  <span className="text-xs text-slate-400">{new Date(report.reportedAt).toLocaleString()}</span>
                </div>

                <div className="flex gap-4">
                  <img
                    src={report.imageUrl.startsWith('http') ? report.imageUrl : `http://localhost:5000${report.imageUrl}`}
                    alt="Citizen report"
                    className="w-28 h-28 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=300&q=80';
                    }}
                  />
                  <div className="space-y-1.5 flex-1">
                    <h3 className="font-bold text-slate-900 dark:text-white line-clamp-1">
                      {report.location?.address}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {report.description || 'No notes provided.'}
                    </p>

                    <div className="pt-2 flex flex-wrap gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-700 font-semibold text-slate-700 dark:text-slate-300 capitalize flex items-center gap-1">
                        <FiCpu className="w-3 h-3 text-blue-500" /> {report.aiDetectedWasteType}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-semibold">
                        Fill: {report.aiDetectedFillLevel}%
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold capitalize">
                        {report.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2">
                <div></div>

                <div className="flex items-center gap-2">
                  {!isWorker && report.status !== 'verified' && (
                    <button
                      onClick={() => handleUpdateStatus(report._id, 'verified')}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center gap-1"
                    >
                      <FiCheckCircle className="w-3.5 h-3.5" /> Approve
                    </button>
                  )}

                  {!isWorker && report.status !== 'rejected' && (
                    <button
                      onClick={() => handleUpdateStatus(report._id, 'rejected')}
                      className="px-3 py-1.5 rounded-xl bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 hover:bg-red-200 text-xs font-bold transition-colors flex items-center gap-1"
                    >
                      <FiXCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  )}

                  {report.status !== 'resolved' ? (
                    <button
                      onClick={() => handleUpdateStatus(report._id, 'resolved')}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-sm"
                    >
                      <FiCheckCircle className="w-3.5 h-3.5" /> {isWorker ? 'Mark Cleaned & Resolved' : 'Mark Resolved'}
                    </button>
                  ) : (
                    <span className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-1">
                      <FiCheckCircle className="w-3.5 h-3.5" /> Completed
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageReports;
