'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '@/lib/api';
import {
  Navigation,
  Send,
  Loader2,
  Play,
  CheckCircle2,
  Radio,
  ShieldAlert,
} from 'lucide-react';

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
  // Environment Flag for Dev Simulator
  const isSimulatorEnabled = process.env.NEXT_PUBLIC_GPS_SIMULATOR === 'true';

  // Real GPS State
  const [isWatching, setIsWatching] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [currentCoords, setCurrentCoords] = useState<{
    latitude: number;
    longitude: number;
    speed: number;
    heading: number;
    accuracy: number;
  } | null>(null);
  const [lastBroadcastAt, setLastBroadcastAt] = useState<Date | null>(null);

  // Dev Simulator State
  const [checkpoints, setCheckpoints] = useState<CheckpointData[]>([]);
  const [simLat, setSimLat] = useState<number>(19.84);
  const [simLng, setSimLng] = useState<number>(73.99);
  const [simSpeed, setSimSpeed] = useState<number>(55);
  const [broadcastingSim, setBroadcastingSim] = useState<boolean>(false);
  const [simStatus, setSimStatus] = useState<string | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const lastBroadcastTimeRef = useRef<number>(0);

  // Core POST /api/locations caller (Identical payload shape for both modes)
  const sendLocationUpdate = useCallback(
    async (latitude: number, longitude: number, speed = 0, heading = 0, accuracy = 5) => {
      try {
        const payload = {
          shipmentId,
          latitude: Number(latitude),
          longitude: Number(longitude),
          speed: Number(speed),
          heading: Number(heading),
          accuracy: Number(accuracy),
        };

        const res = await api.post('/locations', payload);
        if (res.data.success) {
          setLastBroadcastAt(new Date());
          if (onLocationUpdated) {
            onLocationUpdated();
          }
          return true;
        }
        return false;
      } catch (err: any) {
        console.error('Failed to post GPS location:', err);
        return false;
      }
    },
    [shipmentId, onLocationUpdated]
  );

  // Handler for Real Browser Geolocation API
  const handlePositionSuccess = useCallback(
    (pos: GeolocationPosition) => {
      const { latitude, longitude, speed, heading, accuracy } = pos.coords;
      const speedKmph = speed ? Math.round(speed * 3.6) : 0; // m/s -> km/h

      setCurrentCoords({
        latitude,
        longitude,
        speed: speedKmph,
        heading: heading || 0,
        accuracy: Math.round(accuracy || 5),
      });
      setGpsError(null);

      // Throttling: Broadcast every 15-20 seconds
      const now = Date.now();
      if (now - lastBroadcastTimeRef.current >= 15000) {
        lastBroadcastTimeRef.current = now;
        sendLocationUpdate(latitude, longitude, speedKmph, heading || 0, Math.round(accuracy || 5));
      }
    },
    [sendLocationUpdate]
  );

  const handlePositionError = useCallback((err: GeolocationPositionError) => {
    setIsWatching(false);
    switch (err.code) {
      case err.PERMISSION_DENIED:
        setGpsError(
          'Location permission denied. Please allow location access in your browser settings.'
        );
        break;
      case err.POSITION_UNAVAILABLE:
        setGpsError('GPS signal unavailable. Ensure location services are enabled on your device.');
        break;
      case err.TIMEOUT:
        setGpsError('GPS location request timed out. Retrying...');
        break;
      default:
        setGpsError('An unknown error occurred while retrieving browser GPS position.');
        break;
    }
  }, []);

  const startRealGPS = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGpsError('Browser does not support Geolocation API.');
      return;
    }

    setGpsError(null);
    setIsWatching(true);

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 5000,
    };

    // Trigger immediate single position query
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handlePositionSuccess(pos);
        // Start persistent position watcher
        watchIdRef.current = navigator.geolocation.watchPosition(
          handlePositionSuccess,
          handlePositionError,
          options
        );
      },
      handlePositionError,
      options
    );
  }, [handlePositionSuccess, handlePositionError]);

  const stopRealGPS = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsWatching(false);
  }, []);

  // Auto-start real GPS on component mount
  useEffect(() => {
    startRealGPS();
    return () => {
      stopRealGPS();
    };
  }, [startRealGPS, stopRealGPS]);

  // Fetch Checkpoints for Dev Simulator (if enabled)
  const fetchCheckpoints = useCallback(async () => {
    if (!shipmentId || !isSimulatorEnabled) return;
    try {
      const res = await api.get(`/shipments/${shipmentId}/checkpoints`);
      if (res.data.success && res.data.data.length > 0) {
        setCheckpoints(res.data.data);
        const currentCp =
          res.data.data.find((c: CheckpointData) => c.status === 'current') || res.data.data[0];
        if (currentCp) {
          setSimLat(currentCp.location.coordinates[1]);
          setSimLng(currentCp.location.coordinates[0]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch checkpoints for simulator:', err);
    }
  }, [shipmentId, isSimulatorEnabled]);

  useEffect(() => {
    fetchCheckpoints();
  }, [fetchCheckpoints]);

  // Simulator Broadcast Handler
  const handleSimulateBroadcast = async (overrideLat?: number, overrideLng?: number) => {
    setBroadcastingSim(true);
    setSimStatus(null);
    const targetLat = overrideLat !== undefined ? overrideLat : simLat;
    const targetLng = overrideLng !== undefined ? overrideLng : simLng;

    const ok = await sendLocationUpdate(targetLat, targetLng, simSpeed, 120, 5);
    if (ok) {
      setSimStatus(`Simulated GPS: [${targetLng}, ${targetLat}] at ${simSpeed} km/h`);
      fetchCheckpoints();
    } else {
      setSimStatus('Failed to send simulated location');
    }
    setBroadcastingSim(false);
  };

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

  return (
    <div className="space-y-4">
      {/* 1. Production Real GPS Mode Panel */}
      <div className="glass-card p-5 rounded-2xl border border-emerald-500/30 space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div className="flex items-center gap-2 font-bold text-sm text-emerald-400">
            <Radio className="w-4 h-4 animate-pulse" />
            <span>Driver Real GPS Tracker</span>
          </div>

          <div className="flex items-center gap-2">
            {isWatching ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                LIVE GPS ACTIVE
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-gray-800 text-gray-400 border border-gray-700">
                GPS PAUSED
              </span>
            )}
          </div>
        </div>

        {/* GPS Permission / Signal Error Alert */}
        {gpsError ? (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
              <span>{gpsError}</span>
            </div>
            <button
              onClick={startRealGPS}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-xs shrink-0 transition-colors cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
              <span className="text-gray-400 block text-[10px] uppercase font-semibold">
                Latitude
              </span>
              <span className="font-mono text-white font-bold">
                {currentCoords ? currentCoords.latitude.toFixed(5) : 'Acquiring...'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
              <span className="text-gray-400 block text-[10px] uppercase font-semibold">
                Longitude
              </span>
              <span className="font-mono text-white font-bold">
                {currentCoords ? currentCoords.longitude.toFixed(5) : 'Acquiring...'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
              <span className="text-gray-400 block text-[10px] uppercase font-semibold">
                Speed / Accuracy
              </span>
              <span className="font-mono text-white font-bold">
                {currentCoords
                  ? `${currentCoords.speed} km/h (±${currentCoords.accuracy}m)`
                  : 'N/A'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
              <span className="text-gray-400 block text-[10px] uppercase font-semibold">
                Last Sync
              </span>
              <span className="font-mono text-emerald-400 font-bold">
                {lastBroadcastAt
                  ? lastBroadcastAt.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })
                  : 'Pending...'}
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-1 text-xs">
          <span className="text-gray-400 text-[11px]">
            {isWatching
              ? 'Automatically broadcasting location every 15s to backend geofences'
              : 'Real-time GPS tracking is currently paused'}
          </span>

          {isWatching ? (
            <button
              onClick={stopRealGPS}
              className="px-3.5 py-1.5 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-300 font-medium cursor-pointer transition-colors"
            >
              Pause GPS
            </button>
          ) : (
            <button
              onClick={startRealGPS}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer transition-colors"
            >
              Resume GPS Tracker
            </button>
          )}
        </div>
      </div>

      {/* 2. Dev Simulator Panel (Rendered ONLY when process.env.NEXT_PUBLIC_GPS_SIMULATOR === "true") */}
      {isSimulatorEnabled && (
        <div className="glass-card p-5 rounded-2xl border border-amber-500/40 bg-amber-500/5 space-y-4">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Navigation className="w-4 h-4" />
              <span>Route Location Simulator</span>
            </div>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40 tracking-wider">
              DEV SIMULATOR — not shown in production
            </span>
          </div>

          {/* Preset Route Buttons */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Simulate Movement to Active Route Checkpoints
            </span>
            <div className="flex flex-wrap gap-2">
              {waypointsPreset.map((wp, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={broadcastingSim}
                  onClick={() => {
                    setSimLat(wp.lat);
                    setSimLng(wp.lng);
                    handleSimulateBroadcast(wp.lat, wp.lng);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50 ${
                    wp.status === 'current'
                      ? 'bg-amber-500/30 border-amber-500 text-white font-bold shadow'
                      : wp.status === 'completed'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-gray-900 border-gray-800 text-gray-300 hover:border-amber-500/50 hover:text-white'
                  }`}
                >
                  <Play className="w-3 h-3 text-amber-400" />
                  <span>{wp.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Manual Input Form */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-gray-400 mb-1">
                Simulated Lat
              </label>
              <input
                type="number"
                step="any"
                value={simLat}
                onChange={(e) => setSimLat(Number(e.target.value))}
                className="w-full px-3 py-1.5 rounded-lg glass-input text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-gray-400 mb-1">
                Simulated Lng
              </label>
              <input
                type="number"
                step="any"
                value={simLng}
                onChange={(e) => setSimLng(Number(e.target.value))}
                className="w-full px-3 py-1.5 rounded-lg glass-input text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-gray-400 mb-1">
                Simulated Speed (km/h)
              </label>
              <input
                type="number"
                value={simSpeed}
                onChange={(e) => setSimSpeed(Number(e.target.value))}
                className="w-full px-3 py-1.5 rounded-lg glass-input text-xs text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            {simStatus ? (
              <span className="text-[11px] text-amber-300 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                {simStatus}
              </span>
            ) : (
              <span className="text-[11px] text-gray-500">
                Simulator posts to same POST /api/locations endpoint
              </span>
            )}

            <button
              type="button"
              disabled={broadcastingSim}
              onClick={() => handleSimulateBroadcast()}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              {broadcastingSim ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Broadcast Simulated GPS</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
