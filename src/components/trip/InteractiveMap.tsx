import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Activity } from '../../types';

interface InteractiveMapProps {
  activities: Activity[];
  destination?: string;
  selectedActivityId?: string;
  onSelectActivity?: (activity: Activity) => void;
  className?: string;
}

// Marker Pin Colors by Category
const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Food & Dining':
      return '#f97316'; // Orange
    case 'Sightseeing':
      return '#8b5cf6'; // Violet
    case 'Culture & History':
      return '#ef4444'; // Red
    case 'Adventure':
      return '#10b981'; // Emerald
    case 'Relaxation':
      return '#06b6d4'; // Cyan
    case 'Hotel / Stay':
      return '#3b82f6'; // Blue
    case 'Shopping':
      return '#ec4899'; // Pink
    case 'Nightlife':
      return '#a855f7'; // Purple
    default:
      return '#64748b'; // Slate
  }
};

const createCustomPinIcon = (number: number, category: string, isSelected: boolean = false) => {
  const color = getCategoryColor(category);
  const size = isSelected ? 36 : 28;

  const svgHtml = `
    <div style="position: relative; width: ${size}px; height: ${size}px; display: flex; align-items: center; justify-content: center;">
      <div style="
        background-color: ${color};
        width: 100%;
        height: 100%;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        border: 2px solid #ffffff;
        position: absolute;
      "></div>
      <span style="
        position: relative;
        z-index: 2;
        color: #ffffff;
        font-weight: 800;
        font-size: ${isSelected ? 13 : 11}px;
        font-family: sans-serif;
        margin-top: -2px;
      ">${number}</span>
    </div>
  `;

  return L.divIcon({
    className: 'custom-leaflet-pin',
    html: svgHtml,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  activities,
  destination,
  selectedActivityId,
  onSelectActivity,
  className = 'h-[420px]',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const polylineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map if not yet initialized
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: false,
      }).setView([20.5937, 78.9629], 5);

      // OpenStreetMap clean tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear existing markers & polyline
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    const validActivities = activities.filter(
      (a) => typeof a.latitude === 'number' && typeof a.longitude === 'number' && !isNaN(a.latitude) && !isNaN(a.longitude)
    );

    if (validActivities.length > 0) {
      const latLngs: L.LatLngTuple[] = [];

      validActivities.forEach((act, idx) => {
        const isSelected = act.id === selectedActivityId;
        const icon = createCustomPinIcon(idx + 1, act.category, isSelected);

        const marker = L.marker([act.latitude, act.longitude], { icon }).addTo(map);

        const popupContent = `
          <div style="font-family: system-ui, -apple-system, sans-serif; min-width: 180px; padding: 2px;">
            <span style="display: inline-block; font-size: 10px; font-weight: 700; text-transform: uppercase; background: ${getCategoryColor(act.category)}20; color: ${getCategoryColor(act.category)}; padding: 2px 6px; border-radius: 4px; margin-bottom: 4px;">
              ${act.category}
            </span>
            <h4 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; color: #0f172a; line-height: 1.2;">
              ${idx + 1}. ${act.name}
            </h4>
            <div style="display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: #64748b; margin-bottom: 4px;">
              <span>⏰ ${act.start_time || 'Flexible'}</span>
              <span style="font-weight: 700; color: #ea580c;">₹${act.estimated_cost}</span>
            </div>
            <p style="font-size: 11px; color: #334155; margin: 0; line-height: 1.3;">
              📍 ${act.location || destination || ''}
            </p>
          </div>
        `;

        marker.bindPopup(popupContent);

        marker.on('click', () => {
          if (onSelectActivity) {
            onSelectActivity(act);
          }
        });

        markersRef.current.push(marker);
        latLngs.push([act.latitude, act.longitude]);
      });

      // Draw chronological connecting path
      if (latLngs.length > 1) {
        polylineRef.current = L.polyline(latLngs, {
          color: '#ea580c',
          weight: 3.5,
          opacity: 0.8,
          dashArray: '6, 8',
        }).addTo(map);
      }

      // Auto-fit bounds
      const bounds = L.latLngBounds(latLngs);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    } else {
      // Default view if no coords
      map.setView([15.2993, 74.124], 10);
    }
  }, [activities, selectedActivityId, destination, onSelectActivity]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
      <div ref={mapContainerRef} className={`w-full ${className} z-10`} />

      {/* Map Legend Floating Overlay */}
      <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-md rounded-xl p-2.5 shadow-md border border-slate-200/80 text-[11px] font-semibold text-slate-700 hidden sm:flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-violet-500" /> Sights
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Dining
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Stay
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Adventure
        </span>
      </div>
    </div>
  );
};
