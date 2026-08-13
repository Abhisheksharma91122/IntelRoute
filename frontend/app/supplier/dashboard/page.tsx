'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import {
  Package,
  Truck,
  CheckCircle,
  AlertTriangle,
  PlusCircle,
  ArrowRight,
  Eye,
  RefreshCw,
  MapPin,
} from 'lucide-react';

interface DashboardStats {
  total: number;
  active: number;
  delivered: number;
  delayed: number;
}

interface Shipment {
  _id: string;
  trackingNumber: string;
  status: string;
  parcel: { type: string; weight: number; quantity: number };
  origin: { city: string; name: string };
  destination: { city: string; name: string };
  estimatedDeliveryTime?: string;
  delayRisk: 'low' | 'medium' | 'high';
  createdAt: string;
}

export default function SupplierDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    active: 0,
    delivered: 0,
    delayed: 0,
  });
  const [recentShipments, setRecentShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, shipmentsRes] = await Promise.all([
        api.get('/supplier/dashboard'),
        api.get('/supplier/shipments?limit=5'),
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }
      if (shipmentsRes.data.success) {
        setRecentShipments(shipmentsRes.data.shipments);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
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
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-500/30 text-blue-400">
            {formatted}
          </span>
        );
      case 'cancelled':
      case 'failed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/10 border border-red-500/30 text-red-400">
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
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Supplier Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">
            Overview of your current shipment operations & tracking status
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            className="p-2.5 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            href="/supplier/orders/create"
            className="px-4 py-2.5 rounded-xl glow-btn text-white text-sm font-semibold flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Shipment</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-card p-5 rounded-2xl border border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Total Orders
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white">{stats.total}</p>
          <span className="text-xs text-gray-500 mt-1 block">Lifetime created shipments</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Active Shipments
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Truck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white">{stats.active}</p>
          <span className="text-xs text-gray-500 mt-1 block">In transit & pending delivery</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Delivered
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-emerald-400">{stats.delivered}</p>
          <span className="text-xs text-gray-500 mt-1 block">Successfully completed</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Delayed / Risk
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-amber-400">{stats.delayed}</p>
          <span className="text-xs text-gray-500 mt-1 block">Medium to high delay risk</span>
        </div>
      </div>

      {/* Recent Shipments Section */}
      <div className="glass-card rounded-2xl border border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Recent Shipments</h3>
            <p className="text-xs text-gray-400">Latest active and created orders</p>
          </div>
          <Link
            href="/supplier/orders"
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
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
                <th className="px-6 py-4">Route (Origin → Destination)</th>
                <th className="px-6 py-4">Parcel Specs</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">ETA</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {recentShipments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No shipments found. Click{' '}
                    <strong className="text-blue-400">Create New Shipment</strong> to get started!
                  </td>
                </tr>
              ) : (
                recentShipments.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-sm font-semibold text-blue-400">
                      {s.trackingNumber}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-white font-medium">
                        <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                        <span>{s.origin.city}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-gray-500" />
                        <span>{s.destination.city}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-400">
                      {s.parcel.type} ({s.parcel.weight} kg)
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(s.status)}</td>
                    <td className="px-6 py-4 text-xs text-gray-400">
                      {s.estimatedDeliveryTime
                        ? new Date(s.estimatedDeliveryTime).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/supplier/orders/${s._id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-700 hover:border-gray-600 text-xs font-medium text-gray-300 hover:text-white transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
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
