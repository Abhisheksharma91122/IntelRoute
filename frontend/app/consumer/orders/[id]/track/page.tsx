'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import ShipmentTimeline, { CheckpointItem } from '@/components/shipment/ShipmentTimeline';
import ETACard from '@/components/shipment/ETACard';
import DelayAlert from '@/components/shipment/DelayAlert';
import { ArrowLeft, MapPin, AlertTriangle, Loader2, RefreshCw } from 'lucide-react';

interface TrackPayload {
  shipment: {
    _id: string;
    trackingNumber: string;
    status: string;
    parcel: { type: string; weight: number; quantity: number };
    origin: { city: string; name: string };
    destination: { city: string; name: string };
    estimatedDeliveryTime?: string;
    delayRisk: 'low' | 'medium' | 'high';
    predictedDelayMinutes: number;
  };
  checkpoints: CheckpointItem[];
  currentLocation: {
    coordinates: [number, number];
  };
  latestGpsLog?: {
    speed: number;
    recordedAt: string;
  };
}

export default function ConsumerTrackPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<TrackPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const fetchTracking = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.get(`/consumer/shipments/${id}/track`);
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch shipment tracking details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTracking();
  }, [fetchTracking]);

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center text-white">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center max-w-lg mx-auto space-y-4">
        <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Tracking Not Available</h2>
        <p className="text-sm text-gray-400">{error || 'Could not load tracking information.'}</p>
        <Link
          href="/consumer/orders"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Orders</span>
        </Link>
      </div>
    );
  }

  const { shipment, checkpoints, latestGpsLog } = data;
  const currentCp = checkpoints.find((c) => c.status === 'current') || checkpoints[0];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2.5 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-white font-mono">
                {shipment.trackingNumber}
              </h1>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 uppercase">
                {shipment.status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Live tracking & route checkpoint monitoring
            </p>
          </div>
        </div>

        <button
          onClick={fetchTracking}
          className="p-2.5 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
          title="Refresh Live Data"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Main Section 22 Spec Card */}
      <div className="glass-card p-8 rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-cyan-950/30 via-gray-900/60 to-gray-900/40 space-y-8 shadow-2xl">
        {/* Milestone Bar */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm font-bold text-white">
            <span>{shipment.origin.city}</span>
            <span className="text-xs font-mono text-cyan-400">
              Current Position: {currentCp?.name || 'In Route'}
            </span>
            <span>{shipment.destination.city}</span>
          </div>

          {/* Progress Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {checkpoints.map((cp) => (
              <div
                key={cp._id}
                className={`flex-1 min-w-[100px] p-3 rounded-xl border text-center transition-all ${
                  cp.status === 'current'
                    ? 'bg-cyan-500/20 border-cyan-500/60 text-white shadow-lg shadow-cyan-500/10'
                    : cp.status === 'completed'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : 'bg-gray-900/40 border-gray-800 text-gray-500'
                }`}
              >
                <div className="text-[10px] font-bold uppercase block mb-1">
                  {cp.status === 'completed'
                    ? '✓ Completed'
                    : cp.status === 'current'
                      ? '● CURRENT'
                      : '○ Upcoming'}
                </div>
                <span className="text-xs font-bold block truncate">{cp.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Info Grid */}
        <div className="grid md:grid-cols-3 gap-6 pt-4 border-t border-gray-800/80">
          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              Current Location
            </span>
            <p className="text-xl font-bold text-white mt-1">
              {currentCp?.name || shipment.origin.city}
            </p>
            {latestGpsLog && (
              <span className="text-xs text-cyan-400 font-medium block mt-1">
                Moving at {latestGpsLog.speed} km/h
              </span>
            )}
          </div>

          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              Estimated Delivery
            </span>
            <p className="text-xl font-bold text-white mt-1">
              {shipment.estimatedDeliveryTime
                ? new Date(shipment.estimatedDeliveryTime).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'Calculating...'}
            </p>
          </div>

          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              Delay Risk
            </span>
            <div className="mt-1 flex items-center gap-2">
              {shipment.delayRisk === 'high' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-red-500/20 text-red-400 border border-red-500/30">
                  HIGH (+{shipment.predictedDelayMinutes} min)
                </span>
              ) : shipment.delayRisk === 'medium' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  MEDIUM (+{shipment.predictedDelayMinutes} min)
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-500/10 text-emerald-400">
                  LOW RISK (On Schedule)
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Gemini AI Intelligence Delay Prediction Alert Card */}
      <DelayAlert
        delayRisk={shipment.delayRisk}
        predictedDelayMinutes={shipment.predictedDelayMinutes}
        reasons={[
          shipment.delayRisk !== 'low'
            ? 'Reduced vehicle speed on highway segment'
            : 'Route traffic conditions are moving smoothly',
        ]}
      />

      {/* Deterministic ETA Card */}
      <ETACard
        estimatedDeliveryTime={shipment.estimatedDeliveryTime}
        delayRisk={shipment.delayRisk}
        predictedDelayMinutes={shipment.predictedDelayMinutes}
        currentSpeed={latestGpsLog?.speed || 55}
      />

      {/* Detailed Route Checkpoints Timeline */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-6">
        <h3 className="text-base font-bold text-white border-b border-gray-800 pb-3 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-cyan-400" />
          <span>Full Route Checkpoint Timeline</span>
        </h3>

        <ShipmentTimeline checkpoints={checkpoints} />
      </div>
    </div>
  );
}
