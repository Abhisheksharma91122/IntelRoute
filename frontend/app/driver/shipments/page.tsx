'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { Package, MapPin, ArrowRight, Clock, RefreshCw } from 'lucide-react';

interface Shipment {
  _id: string;
  trackingNumber: string;
  status: string;
  parcel: { type: string; weight: number; quantity: number };
  origin: { city: string; name: string };
  destination: { city: string; name: string };
  supplierId?: { name: string; phone: string };
  consumerId?: { name: string; phone: string };
  estimatedDeliveryTime?: string;
  createdAt: string;
}

export default function DriverShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('active');

  const fetchShipments = useCallback(async () => {
    setLoading(true);
    try {
      let url = '/driver/shipments?limit=50';
      if (activeTab === 'active') {
        url += '&status=accepted';
      } else if (activeTab === 'delivered') {
        url += '&status=delivered';
      }
      const res = await api.get(url);
      if (res.data.success) {
        setShipments(res.data.shipments);
      }
    } catch (err) {
      console.error('Failed to fetch driver shipments:', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);

  const tabs = [
    { id: 'active', label: 'Active Jobs' },
    { id: 'delivered', label: 'Delivered History' },
    { id: 'all', label: 'All Jobs' },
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
      case 'accepted':
      case 'in_transit':
      case 'picked_up':
      case 'out_for_delivery':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            {formatted}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-500/10 border border-gray-500/30 text-gray-400">
            {formatted}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My Deliveries</h1>
          <p className="text-sm text-gray-400 mt-1">
            Overview of accepted active trips and completed delivery history
          </p>
        </div>

        <button
          onClick={fetchShipments}
          className="p-2.5 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-800 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === t.id
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Shipments Grid */}
      {loading ? (
        <div className="py-16 text-center text-gray-400">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-indigo-500" />
          <p className="text-sm">Loading shipments...</p>
        </div>
      ) : shipments.length === 0 ? (
        <div className="glass-card p-12 rounded-3xl border border-gray-800 text-center space-y-3">
          <Package className="w-8 h-8 text-gray-500 mx-auto" />
          <h3 className="text-base font-bold text-white">No Deliveries Found</h3>
          <p className="text-xs text-gray-500">
            There are no shipments matching the selected filter.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {shipments.map((s) => (
            <div
              key={s._id}
              className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                <span className="font-mono text-sm font-bold text-indigo-400">
                  {s.trackingNumber}
                </span>
                {getStatusBadge(s.status)}
              </div>

              <div className="flex items-center gap-2 text-base font-bold text-white">
                <MapPin className="w-5 h-5 text-indigo-400 shrink-0" />
                <span>{s.origin.city}</span>
                <ArrowRight className="w-4 h-4 text-gray-500 shrink-0" />
                <span>{s.destination.city}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                <div>
                  <span className="text-gray-500 block">Pickup</span>
                  <span className="font-medium text-gray-300">{s.origin.name}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Destination</span>
                  <span className="font-medium text-gray-300">{s.destination.name}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-800">
                <span>
                  Parcel: {s.parcel.type} ({s.parcel.weight} kg)
                </span>
                {s.estimatedDeliveryTime && (
                  <span className="flex items-center gap-1 text-gray-300">
                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    {new Date(s.estimatedDeliveryTime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
