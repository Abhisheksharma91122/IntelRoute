'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Truck, CheckCircle, MapPin, ArrowRight, Eye, RefreshCw, Search } from 'lucide-react';

interface Shipment {
  _id: string;
  trackingNumber: string;
  status: string;
  parcel: { type: string; weight: number; quantity: number };
  origin: { city: string; name: string };
  destination: { city: string; name: string };
  currentCheckpointId?: { name: string };
  estimatedDeliveryTime?: string;
  delayRisk: 'low' | 'medium' | 'high';
  createdAt: string;
}

export default function ConsumerDashboardPage() {
  const [activeCount, setActiveCount] = useState<number>(0);
  const [completedCount, setCompletedCount] = useState<number>(0);
  const [recentShipments, setRecentShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTracking, setSearchTracking] = useState<string>('');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/consumer/dashboard');
      if (res.data.success) {
        setActiveCount(res.data.data.activeCount);
        setCompletedCount(res.data.data.completedCount);
        setRecentShipments(res.data.data.recentShipments);
      }
    } catch (err) {
      console.error('Failed to fetch consumer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getStatusBadge = (status: string) => {
    const formatted = status.replace(/_/g, ' ').toUpperCase();
    switch (status) {
      case 'delivered':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            {formatted}
          </span>
        );
      case 'in_transit':
      case 'out_for_delivery':
      case 'picked_up':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            {formatted}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 border border-amber-500/30 text-amber-400">
            {formatted}
          </span>
        );
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My Package Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">
            Track incoming deliveries, live checkpoint status, and estimated arrival times
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="p-2.5 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
          title="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Track by Number Quick Input */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-3">
        <span className="text-xs font-semibold uppercase text-cyan-400 tracking-wider">
          Quick Track Any Package
        </span>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Enter Tracking ID (e.g. INT-2026-0001)..."
              value={searchTracking}
              onChange={(e) => setSearchTracking(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm text-white"
            />
          </div>
          {searchTracking.trim() ? (
            <Link
              href={`/track/${encodeURIComponent(searchTracking.trim())}`}
              className="px-5 py-2.5 rounded-xl glow-btn text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <span>Track Package</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <button
              disabled
              className="px-5 py-2.5 rounded-xl bg-gray-800 text-gray-500 text-xs font-semibold cursor-not-allowed"
            >
              Track Package
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="glass-card p-5 rounded-2xl border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              Active Packages
            </span>
            <p className="text-3xl font-extrabold text-cyan-400 mt-1">{activeCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
            <Truck className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              Delivered History
            </span>
            <p className="text-3xl font-extrabold text-emerald-400 mt-1">{completedCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Recent Deliveries List */}
      <div className="glass-card rounded-2xl border border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Incoming & Recent Orders</h3>
            <p className="text-xs text-gray-400">Live checkpoint status and package tracking</p>
          </div>
          <Link
            href="/consumer/orders"
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-900/60 text-xs uppercase text-gray-400 tracking-wider">
              <tr>
                <th className="px-6 py-4">Tracking ID</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Current Checkpoint</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Estimated ETA</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-cyan-500" />
                    <span>Loading your packages...</span>
                  </td>
                </tr>
              ) : recentShipments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No orders linked to your profile yet.
                  </td>
                </tr>
              ) : (
                recentShipments.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-sm font-semibold text-cyan-400">
                      {s.trackingNumber}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-white font-medium">
                        <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>{s.origin.city}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-gray-500" />
                        <span>{s.destination.city}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-gray-300">
                      {s.currentCheckpointId?.name || s.origin.city}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(s.status)}</td>
                    <td className="px-6 py-4 text-xs text-gray-400">
                      {s.estimatedDeliveryTime
                        ? new Date(s.estimatedDeliveryTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/consumer/orders/${s._id}/track`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-xs font-medium text-cyan-400 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Live Track</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
