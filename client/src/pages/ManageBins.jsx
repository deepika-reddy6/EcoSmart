import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  FiLayers,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiMapPin,
  FiX,
  FiCheckCircle,
  FiAlertTriangle,
} from 'react-icons/fi';

const ManageBins = () => {
  const [bins, setBins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingBin, setEditingBin] = useState(null);

  // Form State
  const [binId, setBinId] = useState('');
  const [latitude, setLatitude] = useState(28.6139);
  const [longitude, setLongitude] = useState(77.209);
  const [address, setAddress] = useState('');
  const [capacity, setCapacity] = useState(200);
  const [currentFillLevel, setCurrentFillLevel] = useState(0);
  const [wasteTypeCategory, setWasteTypeCategory] = useState('mixed');

  const fetchBins = async () => {
    try {
      const res = await api.get('/bins');
      if (res.success && res.data) {
        setBins(res.data);
      }
    } catch (err) {
      console.error('Error fetching bins:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBins();
  }, []);

  const resetForm = () => {
    setBinId('');
    setLatitude(28.6139);
    setLongitude(77.209);
    setAddress('');
    setCapacity(200);
    setCurrentFillLevel(0);
    setWasteTypeCategory('mixed');
    setEditingBin(null);
    setError('');
  };

  const handleOpenCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEditModal = (bin) => {
    setEditingBin(bin);
    setBinId(bin.binId);
    setLatitude(bin.location?.latitude || 28.6139);
    setLongitude(bin.location?.longitude || 77.209);
    setAddress(bin.location?.address || '');
    setCapacity(bin.capacity || 200);
    setCurrentFillLevel(bin.currentFillLevel || 0);
    setWasteTypeCategory(bin.wasteTypeCategory || 'mixed');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    try {
      if (editingBin) {
        // Update Existing Bin (/api/bins/:id)
        const payload = {
          currentFillLevel: Number(currentFillLevel),
          capacity: Number(capacity),
          wasteTypeCategory,
          location: {
            latitude: Number(latitude),
            longitude: Number(longitude),
            address: address.trim(),
          },
        };
        const res = await api.put(`/bins/${editingBin._id}`, payload);
        if (res.success) {
          setSuccessMsg(`Bin ${binId} updated successfully.`);
          setShowModal(false);
          fetchBins();
        }
      } else {
        // Create New Bin (/api/bins)
        const payload = {
          binId: binId.trim(),
          location: {
            latitude: Number(latitude),
            longitude: Number(longitude),
            address: address.trim(),
          },
          capacity: Number(capacity),
          currentFillLevel: Number(currentFillLevel),
          wasteTypeCategory,
        };
        const res = await api.post('/bins', payload);
        if (res.success) {
          setSuccessMsg(`Bin ${binId} created successfully.`);
          setShowModal(false);
          fetchBins();
        }
      }
    } catch (err) {
      setError(err.message || 'Error saving smart bin.');
    }
  };

  const handleDelete = async (binDbId, binCode) => {
    if (!window.confirm(`Are you sure you want to delete Bin "${binCode}"?`)) return;

    try {
      const res = await api.delete(`/bins/${binDbId}`);
      if (res.success) {
        setSuccessMsg(`Bin ${binCode} deleted.`);
        fetchBins();
      }
    } catch (err) {
      setError(err.message || 'Error deleting bin.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Smart Bins Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create, monitor, update fill levels, and remove smart IoT waste bins
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
        >
          <FiPlus className="w-4 h-4" />
          Add New Smart Bin
        </button>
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

      {/* Bins Table */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading bins list...</div>
        ) : bins.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400">
            <FiLayers className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            No smart bins registered yet. Click "Add New Smart Bin" above!
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700 text-xs font-bold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Bin Code</th>
                <th className="py-3 px-4">Location Address</th>
                <th className="py-3 px-4">Fill Level</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Capacity</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 text-sm">
              {bins.map((bin) => (
                <tr key={bin._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{bin.binId}</td>
                  <td className="py-3 px-4 max-w-xs truncate text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1">
                      <FiMapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      {bin.location?.address}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-2.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            bin.currentFillLevel > 90
                              ? 'bg-red-500'
                              : bin.currentFillLevel > 70
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${bin.currentFillLevel}%` }}
                        ></div>
                      </div>
                      <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                        {bin.currentFillLevel}% ({bin.status})
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 capitalize">
                      {bin.wasteTypeCategory}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">{bin.capacity} L</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEditModal(bin)}
                      className="p-2 rounded-xl text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
                      title="Edit Fill Level & Details"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(bin._id, bin.binId)}
                      className="p-2 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                      title="Delete Bin"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal: Create or Edit Bin */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-700 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {editingBin ? `Edit Bin ${editingBin.binId}` : 'Register New Smart Bin'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Bin Identifier (binId)
                </label>
                <input
                  type="text"
                  required
                  disabled={Boolean(editingBin)}
                  value={binId}
                  onChange={(e) => setBinId(e.target.value)}
                  placeholder="BIN-CP-001"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Location Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Connaught Place, Block C, Delhi"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={latitude}
                    onChange={(e) => setLatitude(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={longitude}
                    onChange={(e) => setLongitude(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Capacity (Liters)
                  </label>
                  <input
                    type="number"
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Waste Category
                  </label>
                  <select
                    value={wasteTypeCategory}
                    onChange={(e) => setWasteTypeCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  >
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

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Current Fill Level: {currentFillLevel}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={currentFillLevel}
                  onChange={(e) => setCurrentFillLevel(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md"
                >
                  {editingBin ? 'Save Changes' : 'Create Bin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBins;
