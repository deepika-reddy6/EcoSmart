import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  FiUploadCloud,
  FiMapPin,
  FiLayers,
  FiFileText,
  FiCpu,
  FiCheckCircle,
  FiAlertCircle,
  FiArrowRight,
} from 'react-icons/fi';

const ReportBin = () => {
  const navigate = useNavigate();

  // Form State
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState(28.6139);
  const [longitude, setLongitude] = useState(77.209);
  const [description, setDescription] = useState('');

  // Image & AI Analysis State
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Auto-detect browser GPS location
  const handleDetectLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(Number(position.coords.latitude.toFixed(6)));
          setLongitude(Number(position.coords.longitude.toFixed(6)));
          if (!address) {
            setAddress(`GPS Location (${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)})`);
          }
        },
        (err) => {
          console.warn('Geolocation access denied or unavailable:', err.message);
        }
      );
    }
  };

  // Handle Image Selection and Trigger Upload + AI Vision Analysis
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    const fileExtension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (!allowedExtensions.includes(fileExtension) || !allowedMimeTypes.includes(file.type)) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setUploadedImageUrl('');
      setAiAnalysis(null);
      setError('Unsupported file format. Please upload a JPEG, JPG, PNG, or WEBP image.');
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError('');
    setAiAnalyzing(true);
    setAiAnalysis(null);

    try {
      // 1. Upload File to Backend (/api/upload)
      const formData = new FormData();
      formData.append('image', file);

      const uploadRes = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (uploadRes.success && uploadRes.data?.imageUrl) {
        const imgUrl = uploadRes.data.imageUrl;
        setUploadedImageUrl(imgUrl);

        // 2. Trigger AI Vision Analysis (/api/ai/classify-waste & detect-fill-level)
        const [classifyRes, fillRes] = await Promise.all([
          api.post('/ai/classify-waste', { imageUrl: imgUrl }),
          api.post('/ai/detect-fill-level', { imageUrl: imgUrl }),
        ]);

        if (classifyRes.success && fillRes.success) {
          setAiAnalysis({
            wasteType: classifyRes.data.wasteType,
            wasteConfidence: classifyRes.data.confidence,
            fillLevel: fillRes.data.fillLevel,
            fillConfidence: fillRes.data.confidence,
            status: fillRes.data.status,
            isMockData: classifyRes.data.isMockData,
            provider: classifyRes.data.provider,
          });
        }
      }
    } catch (err) {
      console.error('Image processing or AI analysis error:', err);
      setError(err.message || 'Unable to upload or analyze the image. Please try again.');
    } finally {
      setAiAnalyzing(false);
    }
  };

  // Handle Form Submission (/api/reports)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!uploadedImageUrl && !previewUrl) {
      setError('Please upload a waste report image photo.');
      return;
    }

    if (!address) {
      setError('Please enter a location address.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        binId: null,
        imageUrl: uploadedImageUrl || previewUrl || 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b',
        location: {
          latitude: Number(latitude),
          longitude: Number(longitude),
          address: address.trim(),
        },
        description: description.trim(),
        aiDetectedWasteType: aiAnalysis?.wasteType || 'mixed',
        aiWasteConfidence: aiAnalysis?.wasteConfidence || 0.85,
        aiDetectedFillLevel: aiAnalysis?.fillLevel || 75,
        aiFillConfidence: aiAnalysis?.fillConfidence || 0.85,
      };

      const res = await api.post('/reports', payload);

      if (res.success) {
        setSuccessMsg('Waste report submitted successfully with AI inspection data!');
        setTimeout(() => {
          navigate('/citizen/my-reports');
        }, 1500);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit waste report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Report Overflowing Waste</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Upload a photo of an overflowing or unsegregated bin. Our AI vision service will inspect material category and fill level.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-300 text-sm flex items-center gap-3">
          <FiAlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300 text-sm flex items-center gap-3">
          <FiCheckCircle className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
        {/* Left Column: Image Upload & AI Inspection */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Waste Photo Upload
            </label>

            <div className="relative border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-emerald-500 rounded-2xl p-6 text-center transition-colors bg-slate-50/50 dark:bg-slate-900/50">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />

              {previewUrl ? (
                <div className="space-y-3">
                  <img
                    src={previewUrl}
                    alt="Uploaded Preview"
                    className="w-full h-48 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shadow-sm"
                  />
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                    Click or drag to replace photo
                  </p>
                </div>
              ) : (
                <div className="space-y-2 py-4">
                  <FiUploadCloud className="w-10 h-10 mx-auto text-slate-400" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Drop your image here or <span className="text-emerald-600 dark:text-emerald-400">browse</span>
                  </p>
                  <p className="text-xs text-slate-400">Supports JPG, PNG, WEBP (Max 5MB)</p>
                </div>
              )}
            </div>

            {/* AI Vision Preview Card */}
            {aiAnalyzing && (
              <div className="mt-4 p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/50 flex items-center gap-3 text-blue-700 dark:text-blue-300 text-xs">
                <FiCpu className="w-5 h-5 animate-spin" />
                <span>Running AI Vision Analysis on uploaded image...</span>
              </div>
            )}

            {aiAnalysis && (
              <div className="mt-4 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-emerald-800 dark:text-emerald-300">
                  <span className="flex items-center gap-1.5">
                    <FiCpu className="w-4 h-4" /> AI Inspection Result
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-100 dark:border-slate-700">
                    <span className="text-slate-400 block text-[10px]">Detected Material</span>
                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200 capitalize">
                      {aiAnalysis.wasteType}
                    </span>
                    <span className="text-[10px] text-emerald-600 block mt-0.5">
                      {(aiAnalysis.wasteConfidence * 100).toFixed(0)}% confidence
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-100 dark:border-slate-700">
                    <span className="text-slate-400 block text-[10px]">Fill Level Estimate</span>
                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                      {aiAnalysis.fillLevel}% ({aiAnalysis.status})
                    </span>
                    <span className="text-[10px] text-emerald-600 block mt-0.5">
                      {(aiAnalysis.fillConfidence * 100).toFixed(0)}% confidence
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Location & Details Form */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Location Address
                </label>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <FiMapPin className="w-3.5 h-3.5" /> Use My Location
                </button>
              </div>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Connaught Place, Block C, Central Delhi"
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-slate-900 dark:text-white"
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
                  value={latitude}
                  onChange={(e) => setLatitude(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(e) => setLongitude(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Description / Notes
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe waste spillover, smells, or access instructions..."
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || aiAnalyzing}
              className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all hover:shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Submitting Report...</span>
                </>
              ) : (
                <>
                  <span>Submit Waste Report</span>
                  <FiArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ReportBin;
