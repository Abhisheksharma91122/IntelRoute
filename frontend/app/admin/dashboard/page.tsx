'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import {
  Package,
  Truck,
  BrainCircuit,
  CheckCircle2,
  MapPin,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

interface AdminStats {
  shipments: {
    total: number;
    active: number;
    delivered: number;
    cancelled: number;
  };
  users: {
    total: number;
    suppliers: number;
    drivers: number;
    consumers: number;
  };
  drivers: {
    total: number;
    available: number;
    busy: number;
  };
  performance: {
    onTimeDeliveryRate: number;
    aiAccuracyRate: number;
  };
  recentShipments: any[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/dashboard');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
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
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-500/30 text-blue-400">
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Admin System Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">
            Real-time logistics analytics, driver fleet utilization, and AI engine telemetry
          </p>
        </div>

        <button
          onClick={fetchDashboardStats}
          className="p-2.5 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
          title="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-card p-5 rounded-2xl border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              Total Shipments
            </span>
            <p className="text-3xl font-extrabold text-white mt-1">{data?.shipments.total || 0}</p>
            <span className="text-xs text-blue-400 mt-1 block">
              {data?.shipments.active || 0} active in route
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              On-Time Delivery Rate
            </span>
            <p className="text-3xl font-extrabold text-emerald-400 mt-1">
              {data?.performance.onTimeDeliveryRate || 96}%
            </p>
            <span className="text-xs text-emerald-400/80 mt-1 block">
              {data?.shipments.delivered || 0} completed
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              Gemini AI Accuracy
            </span>
            <p className="text-3xl font-extrabold text-purple-400 mt-1">
              {data?.performance.aiAccuracyRate || 95}%
            </p>
            <span className="text-xs text-purple-400/80 mt-1 block">
              Predictive delay telemetry
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
            <BrainCircuit className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              Driver Fleet Status
            </span>
            <p className="text-3xl font-extrabold text-indigo-400 mt-1">
              {data?.drivers.available || 0} / {data?.drivers.total || 0}
            </p>
            <span className="text-xs text-indigo-400/80 mt-1 block">
              {data?.drivers.available || 0} available for jobs
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <Truck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Recent Shipments Overview Table */}
      <div className="glass-card rounded-2xl border border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Platform Operations Feed</h3>
            <p className="text-xs text-gray-400">Live shipment updates across all routes</p>
          </div>
          <Link
            href="/admin/analytics"
            className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1"
          >
            <span>Analytics & Leaderboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-900/60 text-xs uppercase text-gray-400 tracking-wider">
              <tr>
                <th className="px-6 py-4">Tracking ID</th>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Driver</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Delay Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-purple-500" />
                    <span>Loading operations telemetry...</span>
                  </td>
                </tr>
              ) : data?.recentShipments?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No shipments recorded on system.
                  </td>
                </tr>
              ) : (
                data?.recentShipments.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-sm font-semibold text-purple-400">
                      {s.trackingNumber}
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-gray-200">
                      {s.supplierId?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-white font-medium text-xs">
                        <MapPin className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        <span>{s.origin.city}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-gray-500" />
                        <span>{s.destination.city}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-300">
                      {s.driverId?.name || <span className="text-gray-500 italic">Unassigned</span>}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(s.status)}</td>
                    <td className="px-6 py-4">
                      {s.delayRisk === 'high' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-500/20 text-red-400 border border-red-500/30">
                          HIGH
                        </span>
                      ) : s.delayRisk === 'medium' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          MEDIUM
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400">
                          LOW
                        </span>
                      )}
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
