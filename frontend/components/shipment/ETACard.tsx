'use client';

import React from 'react';
import { Clock, Zap } from 'lucide-react';

interface ETACardProps {
  estimatedDeliveryTime?: string;
  delayRisk: 'low' | 'medium' | 'high';
  predictedDelayMinutes: number;
  currentSpeed?: number;
}

export default function ETACard({
  estimatedDeliveryTime,
  delayRisk: _delayRisk,
  predictedDelayMinutes,
  currentSpeed = 55,
}: ETACardProps) {
  const formattedETA = estimatedDeliveryTime
    ? new Date(estimatedDeliveryTime).toLocaleString([], {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Calculating...';

  return (
    <div className="glass-card p-5 rounded-2xl border border-gray-800 space-y-4">
      <div className="flex items-center justify-between border-b border-gray-800 pb-3">
        <div className="flex items-center gap-2 text-white font-bold text-sm">
          <Clock className="w-4 h-4 text-amber-400" />
          <span>Estimated Time of Arrival (ETA)</span>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-500/10 text-blue-400 border border-blue-500/20">
          Deterministic Engine
        </span>
      </div>

      <div className="flex items-baseline justify-between">
        <div>
          <span className="text-2xl font-extrabold text-white tracking-tight">{formattedETA}</span>
          <span className="text-xs text-gray-400 block mt-0.5">
            {predictedDelayMinutes > 0
              ? `Includes +${predictedDelayMinutes} min AI delay adjustment`
              : 'Shipment running on target schedule'}
          </span>
        </div>

        <div className="text-right">
          <span className="text-xs font-semibold text-gray-400 block">Avg Speed</span>
          <span className="text-sm font-bold text-gray-200 flex items-center gap-1 justify-end">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            {currentSpeed} km/h
          </span>
        </div>
      </div>
    </div>
  );
}
