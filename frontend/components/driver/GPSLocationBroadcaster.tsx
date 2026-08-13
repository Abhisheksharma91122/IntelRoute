'use client';

import React, { useState } from 'react';
import { api } from '@/lib/api';
import { Navigation, Send, Loader2, Play, CheckCircle2 } from 'lucide-react';

interface GPSLocationBroadcasterProps {
  shipmentId?: string;
  onLocationUpdated?: () => void;
}

export default function GPSLocationBroadcaster({
  shipmentId,
  onLocationUpdated,
}: GPSLocationBroadcasterProps) {
  const [lat, setLat] = useState<number>(19.84); // Sinnar latitude default
  const [lng, setLng] = useState<number>(73.99); // Sinnar longitude default
  const [speed, setSpeed] = useState<number>(55);
  const [broadcasting, setBroadcasting] = useState<boolean>(false);
  const [lastStatus, setLastStatus] = useState<string | null>(null);

  // Preset waypoint coordinates along Nashik → Pune route
  const waypointsPreset = [
    { name: '1. Nashik Hub', lat: 20.005, lng: 73.789 },
    { name: '2. Sinnar Geofence', lat: 19.84, lng: 73.99 },
    { name: '3. Sangamner Waypoint', lat: 19.57, lng: 74.2 },
    { name: '4. Chakan Hub', lat: 18.75, lng: 73.85 },
    { name: '5. Pune Destination', lat: 18.52, lng: 73.856 },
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

      {/* Preset Waypoint Simulation Buttons */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
          Simulate Movement to Route Checkpoints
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
              className="px-2.5 py-1.5 rounded-lg bg-gray-900 border border-gray-800 hover:border-indigo-500/50 text-gray-300 hover:text-white text-xs font-medium flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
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
