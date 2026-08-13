'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { Navigation, Send, Loader2, Play, CheckCircle2 } from 'lucide-react';

interface CheckpointData {
  _id: string;
  name: string;
  sequence: number;
  status: string;
  location: {
    coordinates: [number, number]; // [lng, lat]
  };
}

interface GPSLocationBroadcasterProps {
  shipmentId?: string;
  onLocationUpdated?: () => void;
}

export default function GPSLocationBroadcaster({
  shipmentId,
  onLocationUpdated,
}: GPSLocationBroadcasterProps) {
  const [checkpoints, setCheckpoints] = useState<CheckpointData[]>([]);
  const [lat, setLat] = useState<number>(19.84);
  const [lng, setLng] = useState<number>(73.99);
  const [speed, setSpeed] = useState<number>(55);
  const [broadcasting, setBroadcasting] = useState<boolean>(false);
  const [lastStatus, setLastStatus] = useState<string | null>(null);

  // Fetch actual shipment checkpoints dynamically from DB
  const fetchCheckpoints = useCallback(async () => {
    if (!shipmentId) return;
    try {
      const res = await api.get(`/shipments/${shipmentId}/checkpoints`);
      if (res.data.success && res.data.data.length > 0) {
        setCheckpoints(res.data.data);
        // Find current or first pending checkpoint to initialize default lat/lng
        const currentCp =
          res.data.data.find((c: CheckpointData) => c.status === 'current') || res.data.data[0];
        if (currentCp) {
          setLat(currentCp.location.coordinates[1]);
          setLng(currentCp.location.coordinates[0]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch shipment checkpoints for GPS broadcaster:', err);
    }
  }, [shipmentId]);

  useEffect(() => {
    fetchCheckpoints();
  }, [fetchCheckpoints]);

  // Default fallback waypoints if no active shipment ID
  const waypointsPreset =
    checkpoints.length > 0
      ? checkpoints.map((cp, idx) => ({
          name: `${idx + 1}. ${cp.name}`,
          lat: cp.location.coordinates[1],
          lng: cp.location.coordinates[0],
          status: cp.status,
        }))
      : [
          { name: '1. Origin Pickup', lat: 19.076, lng: 72.877, status: 'completed' },
          { name: '2. En-Route Geofence', lat: 19.21, lng: 72.97, status: 'current' },
          { name: '3. Destination Depot', lat: 18.52, lng: 73.856, status: 'pending' },
        ];

  const handleBroadcastGPS = async (overrideLat?: number, overrideLng?: number) => {
    setBroadcasting(true);
    setLastStatus(null);
    try {
      const targetLat = overrideLat !== undefined ? overrideLat : lat;
      const targetLng = overrideLng !== undefined ? overrideLng : lng;

      const res = await api.post('/locations', {
        shipmentId,
        latitude: targetLat,
        longitude: targetLng,
        speed,
        heading: 120,
        accuracy: 5,
      });

      if (res.data.success) {
        setLastStatus(`GPS updated: [${targetLng}, ${targetLat}] at ${speed} km/h`);
        fetchCheckpoints(); // Refresh checkpoint status after GPS trigger
        if (onLocationUpdated) {
          onLocationUpdated();
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update GPS location');
    } finally {
      setBroadcasting(false);
    }
  };

  return (
    <div className="glass-card p-5 rounded-2xl border border-indigo-500/30 space-y-4">
      <div className="flex items-center justify-between border-b border-gray-800 pb-3">
        <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
          <Navigation className="w-4 h-4 animate-pulse" />
          <span>Driver Live GPS Location Broadcaster</span>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          GPS ACTIVE
        </span>
      </div>

      {/* Dynamic Route Checkpoint Simulation Buttons */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
          Simulate Movement to Active Route Checkpoints
        </span>
        <div className="flex flex-wrap gap-2">
          {waypointsPreset.map((wp, idx) => (
            <button
              key={idx}
              type="button"
              disabled={broadcasting}
              onClick={() => {
                setLat(wp.lat);
                setLng(wp.lng);
                handleBroadcastGPS(wp.lat, wp.lng);
              }}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50 ${
                wp.status === 'current'
                  ? 'bg-indigo-600/30 border-indigo-500 text-white font-bold shadow'
                  : wp.status === 'completed'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-gray-900 border-gray-800 text-gray-300 hover:border-indigo-500/50 hover:text-white'
              }`}
            >
              <Play className="w-3 h-3 text-indigo-400" />
              <span>{wp.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Coordinate Form */}
      <div className="grid grid-cols-3 gap-3 pt-2">
        <div>
          <label className="block text-[10px] font-semibold uppercase text-gray-400 mb-1">
            Latitude
          </label>
          <input
            type="number"
            step="any"
            value={lat}
            onChange={(e) => setLat(Number(e.target.value))}
            className="w-full px-3 py-1.5 rounded-lg glass-input text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-[10px] font-semibold uppercase text-gray-400 mb-1">
            Longitude
          </label>
          <input
            type="number"
            step="any"
            value={lng}
            onChange={(e) => setLng(Number(e.target.value))}
            className="w-full px-3 py-1.5 rounded-lg glass-input text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-[10px] font-semibold uppercase text-gray-400 mb-1">
            Speed (km/h)
          </label>
          <input
            type="number"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-full px-3 py-1.5 rounded-lg glass-input text-xs text-white"
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        {lastStatus ? (
          <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {lastStatus}
          </span>
        ) : (
          <span className="text-[11px] text-gray-500">
            Broadcasting updates geofences in real time
          </span>
        )}

        <button
          type="button"
          disabled={broadcasting}
          onClick={() => handleBroadcastGPS()}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-indigo-500/20 disabled:opacity-50"
        >
          {broadcasting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>Broadcast GPS Update</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
