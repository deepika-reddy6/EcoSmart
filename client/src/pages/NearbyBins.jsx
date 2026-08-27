import React, { useState, useEffect } from 'react';
import api from '../services/api';
import MapView from '../components/MapView';
import { FiMapPin, FiLayers, FiNavigation, FiRefreshCw } from 'react-icons/fi';

const calculateDistance = (from, to) => {
  const earthRadiusKm = 6371;
  const latitudeDifference = ((to.latitude - from.latitude) * Math.PI) / 180;
  const longitudeDifference = ((to.longitude - from.longitude) * Math.PI) / 180;
  const latitude1 = (from.latitude * Math.PI) / 180;
  const latitude2 = (to.latitude * Math.PI) / 180;

  const value =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.sin(longitudeDifference / 2) ** 2 * Math.cos(latitude1) * Math.cos(latitude2);

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
};

const NearbyBins = () => {
  const [bins, setBins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [locationMessage, setLocationMessage] = useState('');

  const fetchBins = async () => {
    try {
      const url = categoryFilter ? `/bins?wasteTypeCategory=${categoryFilter}` : '/bins';
      const res = await api.get(url);
      if (res.success && res.data) {
        setBins(res.data);
      }
    } catch (err) {
      console.error('Error fetching nearby bins:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBins();
  }, [categoryFilter]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage('Location services are not available in this browser.');
      return;
    }

    setLocationMessage('Detecting your location...');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setUserLocation({ latitude: coords.latitude, longitude: coords.longitude });
        setLocationMessage('Bins are now sorted by distance from you.');
      },
      () => setLocationMessage('Location permission was denied. You can still browse all bins.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const sortedBins = [...bins]
    .map((bin) => ({
      ...bin,
      distance: userLocation && bin.location
        ? calculateDistance(userLocation, bin.location)
        : null,
    }))
    .sort((firstBin, secondBin) => {
      if (firstBin.distance === null || secondBin.distance === null) return 0;
      return firstBin.distance - secondBin.distance;
    });

  const openDirections = (bin) => {
    const destination = `${bin.location.latitude},${bin.location.longitude}`;
    const origin = userLocation ? `${userLocation.latitude},${userLocation.longitude}` : '';
    window.open(
      `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'overflowing':
        return 'bg-red-500 text-white';
      case 'full':
        return 'bg-amber-500 text-white';
      case 'partial':
        return 'bg-blue-500 text-white';
      default:
        return 'bg-emerald-500 text-white';
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Smart Waste Bins Locator</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time fill level monitoring and GIS map locations across your city
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2"
          >
            <FiNavigation className="w-4 h-4" /> Use My Location
          </button>
          <button
            type="button"
            onClick={fetchBins}
            className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            title="Refresh bins"
            aria-label="Refresh bins"
          >
            <FiRefreshCw className="w-4 h-4" />
          </button>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <option value="">All Material Categories</option>
            <option value="plastic">Plastic</option>
            <option value="paper">Paper</option>
            <option value="metal">Metal</option>
            <option value="organic">Organic</option>
            <option value="glass">Glass</option>
            <option value="e-waste">E-Waste</option>
            <option value="mixed">Mixed</option>
          </select>
        </div>
      </div>

      {locationMessage && (
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
          {locationMessage}
        </div>
      )}

      {/* GIS Leaflet Map View */}
      {!loading && sortedBins.length > 0 && (
        <MapView bins={sortedBins} center={userLocation ? [userLocation.latitude, userLocation.longitude] : undefined} height="360px" zoom={12} />
      )}

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading smart bins...</div>
      ) : sortedBins.length === 0 ? (
        <div className="p-12 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 text-center text-slate-500 dark:text-slate-400">
          <FiLayers className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          No smart bins found matching current category filter.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedBins.map((bin) => (
            <div
              key={bin._id}
              className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-lg text-slate-900 dark:text-white">{bin.binId}</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${getStatusColor(bin.status)}`}>
                    {bin.status} ({bin.currentFillLevel}%)
                  </span>
                </div>

                {/* Fill Level Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-500 font-semibold">
                    <span>Fill Level</span>
                    <span>{bin.currentFillLevel}% / 100%</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        bin.currentFillLevel > 90
                          ? 'bg-red-500'
                          : bin.currentFillLevel > 70
                          ? 'bg-amber-500'
                          : bin.currentFillLevel > 30
                          ? 'bg-blue-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${bin.currentFillLevel}%` }}
                    ></div>
                  </div>
                </div>

                <div className="pt-2 space-y-2 text-xs">
                  <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                    <FiMapPin className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>
                      {bin.location?.address}
                      {bin.distance !== null && (
                        <span className="block mt-1 font-semibold text-emerald-600 dark:text-emerald-400">
                          {bin.distance < 1 ? `${Math.round(bin.distance * 1000)} m away` : `${bin.distance.toFixed(1)} km away`}
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span>Category: <strong className="capitalize text-slate-800 dark:text-slate-200">{bin.wasteTypeCategory}</strong></span>
                    <span>Capacity: <strong className="text-slate-800 dark:text-slate-200">{bin.capacity} L</strong></span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openDirections(bin)}
                    className="w-full mt-3 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center justify-center gap-2"
                  >
                    <FiNavigation className="w-3.5 h-3.5" /> Get Directions
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NearbyBins;
