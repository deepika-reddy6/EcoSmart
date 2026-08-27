import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Custom SVG pin marker generator for Leaflet
const createBinIcon = (status, fillLevel) => {
  let color = '#10b981'; // Green (empty/low)
  if (status === 'overflowing' || fillLevel > 90) color = '#ef4444'; // Red
  else if (status === 'full' || fillLevel > 70) color = '#f59e0b'; // Amber
  else if (status === 'partial' || fillLevel > 30) color = '#3b82f6'; // Blue

  const svgHtml = `
    <div style="
      background-color: ${color};
      width: 32px;
      height: 32px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid #ffffff;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <span style="
        transform: rotate(45deg);
        color: #ffffff;
        font-weight: 800;
        font-size: 11px;
        font-family: sans-serif;
      ">${fillLevel}%</span>
    </div>
  `;

  return L.divIcon({
    html: svgHtml,
    className: 'custom-leaflet-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

/**
 * Reusable MapView Component using OpenStreetMap + Leaflet
 * 
 * @param {Object} props
 * @param {Array} props.bins - List of bins to render as markers
 * @param {Array} [props.routeSequence] - Array of lat/lng pairs for route polyline
 * @param {Array} [props.center] - Initial map center coordinates [lat, lng]
 * @param {number} [props.zoom] - Initial zoom level
 * @param {string} [props.height] - Map container height CSS
 */
const MapView = ({
  bins = [],
  routeSequence = [],
  center = [28.6139, 77.209],
  zoom = 13,
  height = '400px',
}) => {
  // If bins exist, default center to first bin location
  const mapCenter =
    bins.length > 0 && bins[0].location?.latitude && bins[0].location?.longitude
      ? [bins[0].location.latitude, bins[0].location.longitude]
      : center;

  return (
    <div style={{ height }} className="w-full rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-md relative z-0">
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Draw Bin Markers */}
        {bins.map((bin) => {
          if (!bin.location?.latitude || !bin.location?.longitude) return null;
          const lat = bin.location.latitude;
          const lng = bin.location.longitude;

          return (
            <Marker
              key={bin._id || bin.binId}
              position={[lat, lng]}
              icon={createBinIcon(bin.status, bin.currentFillLevel)}
            >
              <Popup>
                <div className="p-1 space-y-1 font-sans">
                  <div className="font-extrabold text-sm text-slate-900">{bin.binId}</div>
                  <div className="text-xs text-slate-600 font-medium">{bin.location?.address}</div>
                  <div className="pt-1 flex items-center justify-between text-xs border-t border-slate-200">
                    <span className="font-bold uppercase" style={{ color: bin.currentFillLevel > 90 ? '#ef4444' : '#10b981' }}>
                      {bin.status} ({bin.currentFillLevel}%)
                    </span>
                    <span className="capitalize text-slate-500 font-semibold">{bin.wasteTypeCategory}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Draw Route Polyline */}
        {routeSequence.length > 1 && (
          <Polyline
            positions={routeSequence}
            pathOptions={{ color: '#0284c7', weight: 4, opacity: 0.8, dashArray: '8, 8' }}
          />
        )}
      </MapContainer>
    </div>
  );
};

export default MapView;
