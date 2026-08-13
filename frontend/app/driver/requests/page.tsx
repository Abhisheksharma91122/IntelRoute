'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  Package,
  MapPin,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Loader2,
  Building2,
  RefreshCw,
} from 'lucide-react';

interface RequestItem {
  _id: string;
  trackingNumber: string;
  parcel: { type: string; weight: number; quantity: number; description?: string };
  origin: { name: string; address: string; city: string };
  destination: { name: string; address: string; city: string };
  supplierId?: { name: string; email: string; phone: string };
  estimatedDeliveryTime?: string;
  createdAt: string;
}

export default function DriverRequestsPage() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actioningId, setActioningId] = useState<string | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/driver/requests');
      if (res.data.success) {
        setRequests(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAccept = async (id: string) => {
    setActioningId(id);
    try {
      const res = await api.post(`/driver/shipments/${id}/accept`);
      if (res.data.success) {
        fetchRequests();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to accept job');
    } finally {
      setActioningId(null);
    }
  };

  const handleReject = async (id: string) => {
    setActioningId(id);
    try {
      const res = await api.post(`/driver/shipments/${id}/reject`);
      if (res.data.success) {
        fetchRequests();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to reject job');
    } finally {
      setActioningId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Delivery Job Requests</h1>
          <p className="text-sm text-gray-400 mt-1">
            Review incoming shipment requests assigned to your profile
          </p>
        </div>

        <button
          onClick={fetchRequests}
          className="p-2.5 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
          title="Refresh Requests"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="py-16 text-center text-gray-400">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-indigo-500" />
          <p className="text-sm">Fetching incoming delivery requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="glass-card p-12 rounded-3xl border border-gray-800 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-gray-800/60 text-gray-400 flex items-center justify-center mx-auto">
            <Package className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No Pending Delivery Requests</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            When suppliers assign you a job or AI matches your profile, delivery requests will
            appear here for your review.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {requests.map((req) => (
            <div
              key={req._id}
              className="glass-card p-6 rounded-2xl border border-gray-800 space-y-5 hover:border-indigo-500/30 transition-all shadow-xl"
            >
              {/* Header Badge */}
              <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                <span className="font-mono text-sm font-bold text-indigo-400">
                  {req.trackingNumber}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/10 border border-amber-500/30 text-amber-400">
                  NEW REQUEST
                </span>
              </div>

              {/* Route Summary */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-lg font-bold text-white">
                  <MapPin className="w-5 h-5 text-indigo-400 shrink-0" />
                  <span>{req.origin.city}</span>
                  <ArrowRight className="w-4 h-4 text-gray-500 shrink-0" />
                  <span>{req.destination.city}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 pt-1">
                  <div>
                    <span className="text-gray-500 block">Pickup Location</span>
                    <span className="font-medium text-gray-300">{req.origin.name}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Destination Depot</span>
                    <span className="font-medium text-gray-300">{req.destination.name}</span>
                  </div>
                </div>
              </div>

              {/* Parcel Specs */}
              <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 text-xs space-y-1">
                <div className="flex items-center justify-between text-gray-300">
                  <span className="font-semibold">{req.parcel.type}</span>
                  <span className="text-gray-400">
                    {req.parcel.weight} kg • {req.parcel.quantity} qty
                  </span>
                </div>
                {req.parcel.description && (
                  <p className="text-gray-500 italic text-[11px]">{req.parcel.description}</p>
                )}
              </div>

              {/* Supplier Info */}
              {req.supplierId && (
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Building2 className="w-4 h-4 text-gray-500" />
                  <span>
                    Supplier: <strong className="text-gray-200">{req.supplierId.name}</strong> (
                    {req.supplierId.phone})
                  </span>
                </div>
              )}

              {/* Action Buttons: ACCEPT / REJECT */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => handleReject(req._id)}
                  disabled={actioningId === req._id}
                  className="py-2.5 px-4 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" />
                  <span>REJECT</span>
                </button>

                <button
                  onClick={() => handleAccept(req._id)}
                  disabled={actioningId === req._id}
                  className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                >
                  {actioningId === req._id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>ACCEPT JOB</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
