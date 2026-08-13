'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import {
  Navigation,
  MapPin,
  Clock,
  ArrowRight,
  Inbox,
  CheckCircle,
  Star,
  Truck,
  RefreshCw,
} from 'lucide-react';

interface DriverStats {
  profile: {
    vehicleType: string;
    vehicleNumber: string;
    capacity: string;
    rating: number;
    availabilityStatus: string;
  };
  pendingRequestsCount: number;
  completedCount: number;
  activeShipment?: {
    _id: string;
    trackingNumber: string;
    status: string;
    origin: { city: string; name: string };
    destination: { city: string; name: string };
    currentCheckpointId?: { name: string };
    estimatedDeliveryTime?: string;
    parcel: { type: string; weight: number };
  };
}

import GPSLocationBroadcaster from '@/components/driver/GPSLocationBroadcaster';
import DeliveryProofModal from '@/components/delivery/DeliveryProofModal';
import { CheckCircle2 } from 'lucide-react';

export default function DriverDashboardPage() {
  const [data, setData] = useState<DriverStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showProofModal, setShowProofModal] = useState<boolean>(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/driver/dashboard');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch driver dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="py-16 text-center text-gray-400">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-indigo-500" />
        <p className="text-sm">Loading driver dashboard...</p>
      </div>
    );
  }

  const active = data?.activeShipment;

  return (
    <div className="space-y-8">
      {/* Top Welcome */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Driver Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">
            Manage active route trips, navigation, and incoming shipment requests
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl bg-gray-900 border border-gray-800 flex items-center gap-2 text-xs font-semibold text-gray-300">
            <Truck className="w-4 h-4 text-indigo-400" />
            <span>
              {data?.profile.vehicleNumber} ({data?.profile.vehicleType})
            </span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-1 text-xs font-bold text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span>{data?.profile.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Primary Active Delivery Card (Section 42 Spec) */}
      {active ? (
        <div className="glass-card p-6 rounded-3xl border border-indigo-500/40 bg-gradient-to-br from-indigo-950/40 via-gray-900/60 to-gray-900/40 space-y-6 shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 uppercase tracking-wider">
                Active Job • {active.status.replace(/_/g, ' ')}
              </span>
              <span className="text-xs font-mono text-gray-400">{active.trackingNumber}</span>
            </div>

            <div className="flex items-center gap-1 text-xs text-indigo-400 font-semibold">
              <Clock className="w-4 h-4" />
              <span>
                ETA:{' '}
                {active.estimatedDeliveryTime
                  ? new Date(active.estimatedDeliveryTime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'N/A'}
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase text-gray-400 tracking-wider">
                Current Route
              </span>
              <div className="flex items-center gap-2 text-xl font-bold text-white">
                <MapPin className="w-5 h-5 text-indigo-400" />
                <span>{active.origin.city}</span>
                <ArrowRight className="w-4 h-4 text-gray-500" />
                <span>{active.destination.city}</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Cargo: {active.parcel.type} ({active.parcel.weight} kg)
              </p>
            </div>

            <div className="space-y-1 sm:text-right">
              <span className="text-xs font-semibold uppercase text-gray-400 tracking-wider">
                Next Checkpoint
              </span>
              <p className="text-lg font-bold text-white">
                {active.currentCheckpointId?.name || 'In Route'}
              </p>
              <span className="text-xs text-emerald-400 font-medium block mt-1">
                GPS Location Broadcasting Active
              </span>
            </div>
          </div>

          {/* Live GPS Broadcaster Widget */}
          <div className="pt-2">
            <GPSLocationBroadcaster
              shipmentId={active._id}
              onLocationUpdated={() => fetchDashboardData()}
            />
          </div>

          <div className="pt-4 border-t border-gray-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Assigned vehicle: {data?.profile.vehicleType}</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setShowProofModal(true)}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-emerald-500/20"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete Delivery</span>
              </button>

              <Link
                href={`/driver/shipments`}
                className="w-full sm:w-auto px-5 py-3 rounded-xl glow-btn text-white font-semibold text-xs flex items-center justify-center gap-2"
              >
                <Navigation className="w-4 h-4" />
                <span>Navigation Controls</span>
              </Link>
            </div>
          </div>

          <DeliveryProofModal
            shipmentId={active._id}
            isOpen={showProofModal}
            onClose={() => setShowProofModal(false)}
            onDelivered={() => fetchDashboardData()}
          />
        </div>
      ) : (
        <div className="glass-card p-8 rounded-3xl border border-gray-800 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
            <Truck className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-white">No Active Delivery in Progress</h3>
          <p className="text-sm text-gray-400 max-w-md mx-auto">
            You currently have no active trip underway. Check your pending requests tab to accept
            new incoming shipment requests.
          </p>
          <Link
            href="/driver/requests"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            <Inbox className="w-4 h-4" />
            <span>View Pending Requests ({data?.pendingRequestsCount || 0})</span>
          </Link>
        </div>
      )}

      {/* Stats Summary Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="glass-card p-5 rounded-2xl border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              Pending Job Requests
            </span>
            <p className="text-2xl font-extrabold text-white mt-1">
              {data?.pendingRequestsCount || 0}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
            <Inbox className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              Completed Deliveries
            </span>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">
              {data?.completedCount || 0}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
              Driver Rating
            </span>
            <p className="text-2xl font-extrabold text-amber-400 mt-1">
              {data?.profile.rating.toFixed(1)} / 5.0
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
            <Star className="w-5 h-5 fill-purple-400" />
          </div>
        </div>
      </div>
    </div>
  );
}
