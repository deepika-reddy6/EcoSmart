import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import MapView from '../components/MapView';
import {
  FiTruck,
  FiMapPin,
  FiFileText,
  FiCheckCircle,
  FiPlay,
  FiCheckSquare,
  FiAlertTriangle,
  FiArrowRight,
  FiCpu,
  FiActivity,
} from 'react-icons/fi';

const WorkerDashboard = () => {
  const [routes, setRoutes] = useState([]);
  const [bins, setBins] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [routesRes, binsRes, reportsRes] = await Promise.all([
        api.get('/routes').catch(() => ({ success: false, data: [] })),
        api.get('/bins').catch(() => ({ success: false, data: [] })),
        api.get('/reports').catch(() => ({ success: false, data: [] })),
      ]);

      if (routesRes.success && routesRes.data) setRoutes(routesRes.data);
      if (binsRes.success && binsRes.data) setBins(binsRes.data);
      if (reportsRes.success && reportsRes.data) setReports(reportsRes.data);
    } catch (err) {
      console.error('Error loading worker dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateRouteStatus = async (routeId, newStatus) => {
    try {
      const res = await api.put(`/routes/${routeId}/status`, { status: newStatus });
      if (res.success) {
        fetchData();
      }
    } catch (err) {
      console.error(`Error updating route ${routeId}:`, err);
    }
  };

  const overflowingBins = bins.filter((b) => b.status === 'overflowing' || b.currentFillLevel >= 90);
  const fullBins = bins.filter((b) => b.status === 'full' || (b.currentFillLevel >= 70 && b.currentFillLevel < 90));
  const activeRoutes = routes.filter((r) => r.status === 'assigned' || r.status === 'in-progress');
  const pendingReports = reports.filter((rep) => rep.status === 'pending' || rep.status === 'verified');

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Field Worker Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <FiTruck className="w-64 h-64 text-teal-400" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/40 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Active On-Duty Shift
            </span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight">Field Sanitation Driver Hub 🚚</h1>
          <p className="mt-2 text-slate-300 text-sm max-w-xl">
            Optimized pickup route navigation, real-time smart bin capacity tracking, and field report cleanup resolution.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/worker/routes"
              className="px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
            >
              <FiTruck className="w-4 h-4" />
              View Collection Routes ({routes.length})
            </Link>
            <Link
              to="/worker/nearby-bins"
              className="px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-all flex items-center gap-2"
            >
              <FiMapPin className="w-4 h-4 text-emerald-400" />
              Smart Bins GIS Map
            </Link>
          </div>
        </div>
      </div>

      {/* Field Worker KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Assigned Routes</span>
            <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center">
              <FiTruck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{activeRoutes.length}</div>
          <div className="text-xs text-teal-600 dark:text-teal-400 font-semibold mt-1 flex items-center gap-1">
            <FiActivity className="w-3.5 h-3.5" /> {routes.filter(r => r.status === 'completed').length} Completed Today
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Priority Overflow Bins</span>
            <div className="w-9 h-9 rounded-xl bg-red-500/10 text-red-600 flex items-center justify-center">
              <FiAlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{overflowingBins.length}</div>
          <div className="text-xs text-red-500 font-semibold mt-1">
            {fullBins.length} Full Bins (&gt;70%)
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Field Reports</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <FiFileText className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{pendingReports.length}</div>
          <div className="text-xs text-amber-500 font-semibold mt-1">
            Requires Physical Inspection
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">AI Worker Assistant</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <FiCpu className="w-5 h-5" />
            </div>
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white">EcoSmart AI</div>
          <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
            Online & Ready to Assist
          </div>
        </div>
      </div>

      {/* Main Content Split Section */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Active Collection Routes */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FiTruck className="text-teal-600 dark:text-teal-400" /> Active Pickup Routes
                </h2>
                <p className="text-xs text-slate-400">Optimized TSP sequences for vehicle dispatches</p>
              </div>

              <Link
                to="/worker/routes"
                className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1"
              >
                View All <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-400">Loading collection routes...</div>
            ) : routes.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-center text-slate-500">
                No collection routes assigned to your shift yet.
              </div>
            ) : (
              <div className="space-y-4">
                {routes.slice(0, 3).map((route) => (
                  <div
                    key={route._id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/80 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            Route #{route._id.slice(-6).toUpperCase()}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
                            {route.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          {route.bins?.length || 0} Bins • {route.estimatedDistance} km • ~{route.estimatedTime} mins
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {route.status === 'assigned' && (
                          <button
                            onClick={() => handleUpdateRouteStatus(route._id, 'in-progress')}
                            className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors flex items-center gap-1"
                          >
                            <FiPlay className="w-3.5 h-3.5" /> Start Route
                          </button>
                        )}

                        {route.status === 'in-progress' && (
                          <button
                            onClick={() => handleUpdateRouteStatus(route._id, 'completed')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center gap-1"
                          >
                            <FiCheckSquare className="w-3.5 h-3.5" /> Mark Completed
                          </button>
                        )}

                        {route.status === 'completed' && (
                          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1">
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

          {/* Interactive Bins Map Preview */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FiMapPin className="text-emerald-600 dark:text-emerald-400" /> Smart Bins Location Map
            </h2>
            <MapView bins={bins} height="320px" zoom={12} />
          </div>
        </div>

        {/* Priority High Fill Bins Sidebar */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FiAlertTriangle className="text-red-500" /> Bins Requiring Pickup
            </h2>

            {overflowingBins.length === 0 && fullBins.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                All city smart bins are currently operating at normal capacity.
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {[...overflowingBins, ...fullBins].map((bin) => (
                  <div
                    key={bin._id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-900 dark:text-white">{bin.binId}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full capitalize text-[10px] ${
                          bin.status === 'overflowing'
                            ? 'bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-300'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {bin.status} ({bin.currentFillLevel}%)
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                      {bin.location?.address || 'Location unavailable'}
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          bin.currentFillLevel >= 90
                            ? 'bg-red-500'
                            : bin.currentFillLevel >= 70
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${bin.currentFillLevel}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard;
