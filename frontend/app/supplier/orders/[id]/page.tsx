'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import ShipmentTimeline, { CheckpointItem } from '@/components/shipment/ShipmentTimeline';
import DriverAssignModal from '@/components/driver/DriverAssignModal';
import {
  ArrowLeft,
  MapPin,
  Package,
  User,
  Clock,
  AlertTriangle,
  XCircle,
  Loader2,
  Navigation,
} from 'lucide-react';

interface ShipmentDetail {
  _id: string;
  trackingNumber: string;
  status: string;
  parcel: { type: string; weight: number; quantity: number; description?: string };
  origin: {
    name: string;
    address: string;
    city: string;
    location: { coordinates: [number, number] };
  };
  destination: {
    name: string;
    address: string;
    city: string;
    location: { coordinates: [number, number] };
  };
  supplierId?: { name: string; email: string; phone: string };
  driverId?: { name: string; email: string; phone: string; avatar?: string };
  consumerId?: { name: string; email: string; phone: string };
  estimatedDeliveryTime?: string;
  delayRisk: 'low' | 'medium' | 'high';
  predictedDelayMinutes: number;
  checkpoints: CheckpointItem[];
  createdAt: string;
}

export default function SupplierOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [shipment, setShipment] = useState<ShipmentDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [cancelling, setCancelling] = useState<boolean>(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const fetchShipmentDetails = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.get(`/supplier/shipments/${id}`);
      if (res.data.success) {
        setShipment(res.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load shipment details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchShipmentDetails();
  }, [fetchShipmentDetails]);

  const handleCancelShipment = async () => {
    if (!confirm('Are you sure you want to cancel this shipment?')) return;
    setCancelling(true);
    try {
      const res = await api.delete(`/supplier/shipments/${id}`);
      if (res.data.success) {
        fetchShipmentDetails();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel shipment');
    } finally {
      setCancelling(false);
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
      case 'cancelled':
      case 'failed':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/30">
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

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center text-white">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="p-8 text-center max-w-lg mx-auto space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Shipment Not Found</h2>
        <p className="text-sm text-gray-400">
          {error || 'The requested shipment could not be located.'}
        </p>
        <Link
          href="/supplier/orders"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Orders</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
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
              {getStatusBadge(shipment.status)}
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Created on{' '}
              {new Date(shipment.createdAt).toLocaleDateString([], {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>

        {shipment.status !== 'delivered' && shipment.status !== 'cancelled' && (
          <button
            onClick={handleCancelShipment}
            disabled={cancelling}
            className="px-4 py-2 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <XCircle className="w-4 h-4" />
            <span>Cancel Shipment</span>
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Overview & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Route Card */}
          <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-6">
            <h3 className="text-base font-bold text-white border-b border-gray-800 pb-3 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-blue-400" />
              <span>Route Overview</span>
            </h3>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase text-emerald-400 tracking-wider">
                  Origin / Pickup
                </span>
                <p className="text-lg font-bold text-white">{shipment.origin.city}</p>
                <p className="text-xs text-gray-400">{shipment.origin.name}</p>
                <p className="text-xs text-gray-500">{shipment.origin.address}</p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase text-indigo-400 tracking-wider">
                  Destination
                </span>
                <p className="text-lg font-bold text-white">{shipment.destination.city}</p>
                <p className="text-xs text-gray-400">{shipment.destination.name}</p>
                <p className="text-xs text-gray-500">{shipment.destination.address}</p>
              </div>
            </div>
          </div>

          {/* Timeline & Checkpoints Card */}
          <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-6">
            <h3 className="text-base font-bold text-white border-b border-gray-800 pb-3 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-indigo-400" />
              <span>Route Checkpoint Progress</span>
            </h3>

            <ShipmentTimeline checkpoints={shipment.checkpoints} />
          </div>
        </div>

        {/* Right 1 Column: Parcel & Stakeholders Details */}
        <div className="space-y-6">
          {/* ETA & Risk Card */}
          <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
            <h3 className="text-base font-bold text-white border-b border-gray-800 pb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-400" />
              <span>ETA & Prediction</span>
            </h3>

            <div className="space-y-3">
              <div>
                <span className="text-xs text-gray-400 uppercase tracking-wider block">
                  Estimated Delivery
                </span>
                <p className="text-lg font-bold text-white mt-0.5">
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

              <div className="pt-2 border-t border-gray-800 flex items-center justify-between">
                <span className="text-xs text-gray-400">Delay Risk</span>
                {shipment.delayRisk === 'high' ? (
                  <span className="px-2.5 py-1 rounded text-xs font-bold uppercase bg-red-500/20 text-red-400 border border-red-500/30">
                    HIGH (+{shipment.predictedDelayMinutes} min)
                  </span>
                ) : shipment.delayRisk === 'medium' ? (
                  <span className="px-2.5 py-1 rounded text-xs font-bold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    MEDIUM (+{shipment.predictedDelayMinutes} min)
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded text-xs font-bold uppercase bg-emerald-500/10 text-emerald-400">
                    LOW (On Time)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Parcel Specifications */}
          <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
            <h3 className="text-base font-bold text-white border-b border-gray-800 pb-3 flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-400" />
              <span>Parcel Details</span>
            </h3>

            <div className="space-y-2 text-sm text-gray-300">
              <div className="flex justify-between">
                <span className="text-gray-400">Type</span>
                <span className="font-semibold text-white">{shipment.parcel.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Weight</span>
                <span className="font-semibold text-white">{shipment.parcel.weight} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Quantity</span>
                <span className="font-semibold text-white">{shipment.parcel.quantity} unit(s)</span>
              </div>
              {shipment.parcel.description && (
                <div className="pt-2 border-t border-gray-800 text-xs text-gray-400">
                  <span className="block font-semibold text-gray-300 mb-1">Notes:</span>
                  {shipment.parcel.description}
                </div>
              )}
            </div>
          </div>

          {/* Assigned Driver & Consumer */}
          <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
            <h3 className="text-base font-bold text-white border-b border-gray-800 pb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-cyan-400" />
              <span>Assigned Personnel</span>
            </h3>

            <div className="space-y-4 text-xs">
              {/* Driver */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-gray-400 uppercase tracking-wider block">Driver</span>
                  {(!shipment.driverId ||
                    shipment.status === 'driver_requested' ||
                    shipment.status === 'created') && (
                    <button
                      onClick={() => setIsAssignModalOpen(true)}
                      className="text-xs text-blue-400 hover:underline font-semibold"
                    >
                      {shipment.driverId ? 'Reassign Driver' : '+ Assign Driver'}
                    </button>
                  )}
                </div>
                {shipment.driverId ? (
                  <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-white text-sm">{shipment.driverId.name}</p>
                      {shipment.status === 'driver_requested' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400">
                          PENDING ACCEPTANCE
                        </span>
                      )}
                    </div>
                    <p className="text-gray-400">{shipment.driverId.phone}</p>
                    <p className="text-gray-500">{shipment.driverId.email}</p>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
                    <p className="text-amber-400 font-medium">No driver assigned yet.</p>
                    <button
                      onClick={() => setIsAssignModalOpen(true)}
                      className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                    >
                      Assign
                    </button>
                  </div>
                )}
              </div>

              {/* Consumer */}
              <div>
                <span className="text-gray-400 uppercase tracking-wider block mb-1">
                  Consumer / Recipient
                </span>
                {shipment.consumerId ? (
                  <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 space-y-0.5">
                    <p className="font-bold text-white text-sm">{shipment.consumerId.name}</p>
                    <p className="text-gray-400">{shipment.consumerId.phone}</p>
                    <p className="text-gray-500">{shipment.consumerId.email}</p>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">Unlinked recipient</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Driver Assignment Modal */}
      <DriverAssignModal
        shipmentId={shipment._id}
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        onAssigned={() => fetchShipmentDetails()}
      />
    </div>
  );
}
