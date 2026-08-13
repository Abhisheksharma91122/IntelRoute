'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Search, PlusCircle, ArrowRight, Eye, MapPin, RefreshCw } from 'lucide-react';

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

export default function SupplierOrdersPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('all');

  const fetchShipments = useCallback(async () => {
    setLoading(true);
    try {
      let url = '/supplier/shipments?limit=50';
      if (activeTab !== 'all') {
        url += `&status=${activeTab}`;
      }
      if (search) {
        url += `&search=${encodeURIComponent(search)}`;
      }
      const res = await api.get(url);
      if (res.data.success) {
        setShipments(res.data.shipments);
      }
    } catch (err) {
      console.error('Failed to fetch shipments:', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);

  const tabs = [
    { id: 'all', label: 'All Orders' },
    { id: 'created', label: 'Created' },
    { id: 'in_transit', label: 'In Transit' },
    { id: 'delivered', label: 'Delivered' },
    { id: 'cancelled', label: 'Cancelled' },
  ];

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Shipment Orders</h1>
          <p className="text-sm text-gray-400 mt-1">
            Manage and track all logistics orders created by your team
          </p>
        </div>

        <Link
          href="/supplier/orders/create"
          className="px-4 py-2.5 rounded-xl glow-btn text-white text-sm font-semibold flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create Shipment</span>
        </Link>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="glass-card p-4 rounded-2xl border border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search tracking ID or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl glass-input text-xs text-white placeholder-gray-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="glass-card rounded-2xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-900/60 text-xs uppercase text-gray-400 tracking-wider">
              <tr>
                <th className="px-6 py-4">Tracking ID</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Parcel Specs</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Risk</th>
                <th className="px-6 py-4">ETA</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-blue-500" />
                    <span>Loading shipments...</span>
                  </td>
                </tr>
              ) : shipments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No matching shipments found.
                  </td>
                </tr>
              ) : (
                shipments.map((s) => (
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
                    <td className="px-6 py-4 text-xs">
                      {s.delayRisk === 'high' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-500/20 text-red-400 border border-red-500/30">
                          HIGH RISK
                        </span>
                      ) : s.delayRisk === 'medium' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          MEDIUM RISK
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400">
                          LOW RISK
                        </span>
                      )}
                    </td>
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
                        <span>View</span>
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
