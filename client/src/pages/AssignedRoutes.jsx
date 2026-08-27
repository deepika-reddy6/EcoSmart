import React, { useState, useEffect } from 'react';
import api from '../services/api';
import MapView from '../components/MapView';
import {
  FiTruck,
  FiCheckCircle,
  FiPlay,
  FiCheckSquare,
} from 'react-icons/fi';

const AssignedRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchRoutes = async () => {
    try {
      const res = await api.get('/routes');
      if (res.success && res.data) {
        setRoutes(res.data);
      }
    } catch (err) {
      console.error('Error fetching assigned routes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const handleUpdateStatus = async (routeId, newStatus) => {
    try {
      const res = await api.put(`/routes/${routeId}/status`, { status: newStatus });
      if (res.success) {
        fetchRoutes();
      }
    } catch (err) {
      console.error(`Error updating route ${routeId}:`, err);
    }
  };

  const filteredRoutes = statusFilter
    ? routes.filter((r) => r.status === statusFilter)
    : routes;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Assigned Collection Routes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Step-by-step route sequences optimized for minimal distance and time
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-2">
          {['', 'assigned', 'in-progress', 'completed'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {st === '' ? 'All Routes' : st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading collection routes...</div>
      ) : filteredRoutes.length === 0 ? (
        <div className="p-12 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 text-center text-slate-500 dark:text-slate-400">
          <FiTruck className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          No assigned routes found matching filter.
        </div>
      ) : (
        <div className="space-y-6">
          {filteredRoutes.map((route) => {
            // Extract route sequence lat/lng coordinates for Leaflet Polyline
            const routeBins = route.optimizedSequence?.map((step) => step.binId).filter(Boolean) || [];
            const routeCoords = routeBins
              .filter((b) => b.location?.latitude && b.location?.longitude)
              .map((b) => [b.location.latitude, b.location.longitude]);

            return (
              <div
                key={route._id}
                className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700/60 pb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                        Route #{route._id.slice(-6).toUpperCase()}
                      </h2>
                      <span className="px-3 py-1 rounded-full text-xs font-bold capitalize bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300">
                        {route.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Scheduled: {new Date(route.scheduledDate).toLocaleString()} • Distance: <strong>{route.estimatedDistance} km</strong> • Time: <strong>{route.estimatedTime} mins</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {route.status === 'assigned' && (
                      <button
                        onClick={() => handleUpdateStatus(route._id, 'in-progress')}
                        className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                      >
                        <FiPlay className="w-4 h-4" /> Start Route
                      </button>
                    )}

                    {route.status === 'in-progress' && (
                      <button
                        onClick={() => handleUpdateStatus(route._id, 'completed')}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                      >
                        <FiCheckSquare className="w-4 h-4" /> Mark Completed (Reset Bins)
                      </button>
                    )}

                    {route.status === 'completed' && (
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1">
                        <FiCheckCircle className="w-4 h-4" /> Route Completed
                      </span>
                    )}
                  </div>
                </div>

                {/* Leaflet GIS Map View with Route Polyline */}
                {routeBins.length > 0 && (
                  <MapView bins={routeBins} routeSequence={routeCoords} height="300px" zoom={13} />
                )}

                {/* Step Sequence Details */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Optimized Pickup Sequence ({route.optimizedSequence?.length || 0} Steps)
                  </h3>

                  <div className="grid gap-2">
                    {route.optimizedSequence?.map((step) => (
                      <div
                        key={step.stepOrder}
                        className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-xl bg-teal-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
                            {step.stepOrder}
                          </span>
                          <div>
                            <div className="font-bold text-slate-800 dark:text-slate-200">
                              Bin ID: {step.binId?.binId || 'Smart Bin'}
                            </div>
                            <div className="text-slate-400">{step.binId?.location?.address || 'Address unavailable'}</div>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            +{step.distanceFromPreviousKm} km
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AssignedRoutes;
