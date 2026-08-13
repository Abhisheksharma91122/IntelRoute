'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import ShipmentTimeline, { CheckpointItem } from '@/components/shipment/ShipmentTimeline';
import { Truck, Search, MapPin, ArrowRight, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';

interface PublicTrackPayload {
  trackingNumber: string;
  status: string;
  origin: { city: string; name: string };
  destination: { city: string; name: string };
  parcel: { type: string; weight: number; quantity: number };
  currentCheckpoint: { name: string; status: string };
  checkpoints: CheckpointItem[];
  estimatedDeliveryTime?: string;
  delayRisk: 'low' | 'medium' | 'high';
  predictedDelayMinutes: number;
  updatedAt: string;
}

export default function PublicTrackPage() {
  const params = useParams();
  const router = useRouter();
  const trackingNumberParam = params.trackingNumber as string;

  const [searchInput, setSearchInput] = useState<string>(trackingNumberParam || '');
  const [data, setData] = useState<PublicTrackPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const fetchPublicTracking = useCallback(async (tn: string) => {
    if (!tn) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/public/track/${encodeURIComponent(tn)}`);
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'No shipment found with this tracking number');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (trackingNumberParam) {
      fetchPublicTracking(trackingNumberParam);
    }
  }, [trackingNumberParam, fetchPublicTracking]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      router.push(`/track/${encodeURIComponent(searchInput.trim().toUpperCase())}`);
    }
  };

  const getStatusBadge = (status: string) => {
    const formatted = status.replace(/_/g, ' ').toUpperCase();
    switch (status) {
      case 'delivered':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            {formatted}
          </span>
        );
      case 'in_transit':
      case 'out_for_delivery':
      case 'picked_up':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
            {formatted}
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
            {formatted}
          </span>
        );
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0b0f19] via-[#111827] to-[#0f172a] text-white">
      {/* Top Header */}
      <nav className="border-b border-gray-800 bg-gray-900/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Truck className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">IntelRoute</span>
          </Link>

          <div className="flex items-center gap-3 text-xs text-gray-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Public Shipment Portal</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        {/* Search Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-extrabold tracking-tight">Track Your Package</h1>
          <p className="text-sm text-gray-400 max-w-md mx-auto">
            Enter your tracking ID below to check live shipment status, checkpoints, and estimated
            delivery.
          </p>

          <form onSubmit={handleSearchSubmit} className="max-w-md mx-auto flex gap-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                placeholder="e.g. INT-2026-0001"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm text-white font-mono placeholder-gray-500"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl glow-btn text-white text-sm font-semibold flex items-center gap-1"
            >
              <span>Search</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Tracking Details Results */}
        {loading ? (
          <div className="py-16 text-center text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-500" />
            <p className="text-sm">Fetching tracking status...</p>
          </div>
        ) : error || !data ? (
          <div className="glass-card p-12 rounded-3xl border border-gray-800 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
            <h3 className="text-lg font-bold text-white">No Shipment Found</h3>
            <p className="text-sm text-gray-400">
              {error || 'Please check your tracking number and try again.'}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Overview Card */}
            <div className="glass-card p-8 rounded-3xl border border-blue-500/30 bg-gradient-to-br from-blue-950/30 via-gray-900/60 to-gray-900/40 space-y-6 shadow-2xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase text-gray-400 tracking-wider">
                    Tracking Number
                  </span>
                  <h2 className="text-2xl font-extrabold font-mono text-blue-400">
                    {data.trackingNumber}
                  </h2>
                </div>
                <div>{getStatusBadge(data.status)}</div>
              </div>

              {/* Route Summary */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <span className="text-xs font-semibold uppercase text-emerald-400 tracking-wider">
                    From
                  </span>
                  <p className="text-xl font-bold text-white">{data.origin.city}</p>
                  <p className="text-xs text-gray-400">{data.origin.name}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-semibold uppercase text-indigo-400 tracking-wider">
                    To
                  </span>
                  <p className="text-xl font-bold text-white">{data.destination.city}</p>
                  <p className="text-xs text-gray-400">{data.destination.name}</p>
                </div>
              </div>

              {/* ETA & Current Checkpoint Grid */}
              <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-gray-800/80 text-xs">
                <div>
                  <span className="text-gray-400 block mb-1">Current Checkpoint</span>
                  <span className="font-bold text-white text-sm">
                    {data.currentCheckpoint.name}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-1">Parcel Cargo</span>
                  <span className="font-bold text-white text-sm">
                    {data.parcel.type} ({data.parcel.weight} kg)
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-1">Estimated Delivery</span>
                  <span className="font-bold text-white text-sm">
                    {data.estimatedDeliveryTime
                      ? new Date(data.estimatedDeliveryTime).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'In Transit'}
                  </span>
                </div>
              </div>
            </div>

            {/* Checkpoint Milestone Timeline */}
            <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-6">
              <h3 className="text-base font-bold text-white border-b border-gray-800 pb-3 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-400" />
                <span>Checkpoint Timeline</span>
              </h3>

              <ShipmentTimeline checkpoints={data.checkpoints} />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
