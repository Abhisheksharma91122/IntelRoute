'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Truck, Sparkles, Star, X, Loader2, CheckCircle2 } from 'lucide-react';

interface DriverItem {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
  };
  vehicleType: string;
  vehicleNumber: string;
  capacity: string;
  rating: number;
  availabilityStatus: string;
}

interface DriverAssignModalProps {
  shipmentId: string;
  isOpen: boolean;
  onClose: () => void;
  onAssigned: () => void;
}

export default function DriverAssignModal({
  shipmentId,
  isOpen,
  onClose,
  onAssigned,
}: DriverAssignModalProps) {
  const [drivers, setDrivers] = useState<DriverItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [autoMatching, setAutoMatching] = useState<boolean>(false);
  const [matchResult, setMatchResult] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchAvailableDrivers();
    }
  }, [isOpen]);

  const fetchAvailableDrivers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/supplier/drivers/available');
      if (res.data.success) {
        setDrivers(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch available drivers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleManualAssign = async (driverId: string) => {
    setAssigningId(driverId);
    try {
      const res = await api.post(`/shipments/${shipmentId}/assign-driver`, { driverId });
      if (res.data.success) {
        onAssigned();
        onClose();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to assign driver');
    } finally {
      setAssigningId(null);
    }
  };

  const handleAutoMatch = async () => {
    setAutoMatching(true);
    setMatchResult(null);
    try {
      const res = await api.post(`/shipments/${shipmentId}/auto-match-driver`);
      if (res.data.success) {
        setMatchResult(
          `AI matched with Driver: ${res.data.matchedDriver.userId.name} (Score: ${res.data.matchScore}%)`
        );
        setTimeout(() => {
          onAssigned();
          onClose();
        }, 1500);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Auto match failed');
    } finally {
      setAutoMatching(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-xl glass-card rounded-2xl border border-gray-800 p-6 space-y-6 shadow-2xl relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-lg">
            <Truck className="w-5 h-5" />
            <span>Select Driver for Shipment</span>
          </div>
          <p className="text-xs text-gray-400">
            Choose an available driver or run AI auto-matching
          </p>
        </div>

        {/* AI Auto Match Banner Button */}
        <button
          onClick={handleAutoMatch}
          disabled={autoMatching}
          className="w-full p-4 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition-all cursor-pointer disabled:opacity-50"
        >
          {autoMatching ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Analyzing Driver Proximity & Workload...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span>AI Auto-Match Best Available Driver</span>
            </>
          )}
        </button>

        {matchResult && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{matchResult}</span>
          </div>
        )}

        <div className="relative border-t border-gray-800 pt-4">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#0b0f19] px-3 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
            OR MANUALLY SELECT DRIVER
          </span>
        </div>

        {/* Available Drivers List */}
        <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
          {loading ? (
            <div className="py-8 text-center text-gray-400 text-xs flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
              <span>Fetching active drivers...</span>
            </div>
          ) : drivers.length === 0 ? (
            <div className="py-8 text-center text-gray-500 text-xs">
              No available drivers nearby right now.
            </div>
          ) : (
            drivers.map((d) => (
              <div
                key={d._id}
                className="p-4 rounded-xl border border-gray-800 bg-gray-900/40 hover:bg-gray-800/50 flex items-center justify-between transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{d.userId.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {d.vehicleType}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span>{d.vehicleNumber}</span>
                    <span>•</span>
                    <span>Cap: {d.capacity}</span>
                    <span>•</span>
                    <span className="flex items-center gap-0.5 text-amber-400">
                      <Star className="w-3 h-3 fill-amber-400" />
                      {d.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleManualAssign(d.userId._id)}
                  disabled={assigningId === d.userId._id}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {assigningId === d.userId._id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>Request Job</span>
                  )}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
