import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  FiTruck,
  FiUserCheck,
  FiLayers,
  FiCheckCircle,
  FiAlertTriangle,
  FiPlay,
  FiCpu,
  FiUser,
} from 'react-icons/fi';

const ManageRoutes = () => {
  const [bins, setBins] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dispatch Form State
  const [selectedBinIds, setSelectedBinIds] = useState([]);
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [optimizing, setOptimizing] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchData = async () => {
    try {
      const [binsRes, routesRes, usersRes] = await Promise.all([
        api.get('/bins'),
        api.get('/routes'),
        api.get('/admin/users'),
      ]);
      if (binsRes.success && binsRes.data) {
        setBins(binsRes.data);
      }
      if (routesRes.success && routesRes.data) {
        setRoutes(routesRes.data);
      }
      if (usersRes.success && usersRes.data) {
        const workerUsers = usersRes.data.filter((u) => u.role === 'worker');
        setWorkers(workerUsers);
      }
    } catch (err) {
      console.error('Error loading route optimization data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleBin = (binDbId) => {
    if (selectedBinIds.includes(binDbId)) {
      setSelectedBinIds(selectedBinIds.filter((id) => id !== binDbId));
    } else {
      setSelectedBinIds([...selectedBinIds, binDbId]);
    }
  };

  const handleSelectAllFullBins = () => {
    const fullOrOverflowing = bins
      .filter((b) => b.currentFillLevel >= 70 || b.status === 'full' || b.status === 'overflowing')
      .map((b) => b._id);
    setSelectedBinIds(fullOrOverflowing);
  };

  const handleOptimizeAndDispatch = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (selectedBinIds.length === 0) {
      setError('Please select at least one smart bin for pickup.');
      return;
    }

    setOptimizing(true);

    try {
      const res = await api.post('/routes', {
        binIds: selectedBinIds,
        assignedTo: selectedWorkerId || undefined,
      });

      if (res.success) {
        const assignedName = workers.find((w) => w._id === selectedWorkerId)?.name || 'Driver';
        setSuccessMsg(
          `Collection route #${res.data._id.slice(-6).toUpperCase()} optimized & assigned to ${assignedName}!`
        );
        setSelectedBinIds([]);
        setSelectedWorkerId('');
        fetchData();
      }
    } catch (err) {
      setError(err.message || 'Error generating optimized collection route.');
    } finally {
      setOptimizing(false);
    }
  };

  const handleAssignWorkerToRoute = async (routeId, workerId) => {
    try {
      const res = await api.put(`/routes/${routeId}/assign`, { workerId });
      if (res.success) {
        setSuccessMsg('Worker assigned to collection route successfully!');
        fetchData();
      }
    } catch (err) {
      setError(err.message || 'Error assigning worker to route.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Route Optimization & Dispatch</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          TSP nearest-neighbor heuristic sequencing & field worker assignment
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 text-red-800 dark:text-red-300 text-sm flex items-center gap-3">
          <FiAlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300 text-sm flex items-center gap-3">
          <FiCheckCircle className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Dispatch Generator Form */}
      <form onSubmit={handleOptimizeAndDispatch} className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-4">
          <div className="flex items-center gap-2">
            <FiCpu className="w-5 h-5 text-purple-500" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Generate TSP Collection Route</h2>
          </div>

          <button
            type="button"
            onClick={handleSelectAllFullBins}
            className="px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-100 transition-colors"
          >
            Auto Select Full / Overflowing Bins (≥70%)
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Worker Assignment Dropdown */}
          <div className="md:col-span-3 space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <FiUserCheck className="w-4 h-4 text-purple-500" /> Assign Bins / Route to Sanitation Worker (Driver)
            </label>
            <select
              value={selectedWorkerId}
              onChange={(e) => setSelectedWorkerId(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">-- Unassigned (Available for Any Worker) --</option>
              {workers.map((w) => (
                <option key={w._id} value={w._id}>
                  🚚 {w.name} ({w.email})
                </option>
              ))}
            </select>
          </div>

          {/* Bin Checklist */}
          <div className="md:col-span-3 space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Select Bins for Pickup ({selectedBinIds.length} Selected)
            </label>

            <div className="max-h-48 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-2xl p-3 bg-slate-50/50 dark:bg-slate-900/50 space-y-2">
              {bins.map((bin) => {
                const isSelected = selectedBinIds.includes(bin._id);
                return (
                  <div
                    key={bin._id}
                    onClick={() => handleToggleBin(bin._id)}
                    className={`p-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between text-xs ${
                      isSelected
                        ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-500 font-semibold'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="rounded accent-purple-600"
                      />
                      <span className="font-bold text-slate-800 dark:text-slate-200">{bin.binId}</span>
                      <span className="text-slate-400">({bin.location?.address})</span>
                    </div>

                    <span className="font-bold text-purple-600 dark:text-purple-400">
                      {bin.currentFillLevel}% ({bin.status})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={optimizing}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-purple-600/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {optimizing ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Optimizing Haversine Nearest-Neighbor TSP...</span>
            </>
          ) : (
            <>
              <FiPlay className="w-4 h-4" />
              <span>Optimize Sequence & Dispatch Route to Worker</span>
            </>
          )}
        </button>
      </form>

      {/* Dispatched Routes Log Table */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Dispatched Route Logs</h2>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading route dispatches...</div>
        ) : routes.length === 0 ? (
          <div className="p-12 text-center text-slate-400">No route dispatches generated yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">Route ID</th>
                  <th className="py-3 px-4">Assigned Worker (Driver)</th>
                  <th className="py-3 px-4">Bins Included</th>
                  <th className="py-3 px-4">Est. Distance</th>
                  <th className="py-3 px-4">Est. Time</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 text-sm">
                {routes.map((r) => {
                  const assignedWorkerId = r.assignedTo?._id || r.assignedTo || '';
                  return (
                    <tr key={r._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                        #{r._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={assignedWorkerId}
                          onChange={(e) => handleAssignWorkerToRoute(r._id, e.target.value)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
                        >
                          <option value="">Unassigned</option>
                          {workers.map((w) => (
                            <option key={w._id} value={w._id}>
                              🚚 {w.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{r.bins?.length || 0} Bins</td>
                      <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                        {r.estimatedDistance} km
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                        {r.estimatedTime} mins
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold capitalize bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageRoutes;
