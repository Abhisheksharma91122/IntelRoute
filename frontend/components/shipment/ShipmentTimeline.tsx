'use client';

import React from 'react';
import { CheckCircle2, Clock, MapPin, Circle } from 'lucide-react';

export interface CheckpointItem {
  _id: string;
  sequence: number;
  name: string;
  type: 'origin' | 'waypoint' | 'hub' | 'destination';
  status: 'pending' | 'current' | 'completed' | 'skipped';
  estimatedArrival?: string;
  actualArrival?: string;
}

interface ShipmentTimelineProps {
  checkpoints: CheckpointItem[];
}

export default function ShipmentTimeline({ checkpoints }: ShipmentTimelineProps) {
  if (!checkpoints || checkpoints.length === 0) {
    return (
      <div className="text-gray-400 text-sm py-4 text-center">
        No route checkpoints generated yet.
      </div>
    );
  }

  const sortedCheckpoints = [...checkpoints].sort((a, b) => a.sequence - b.sequence);

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:left-[15px] before:top-3 before:bottom-3 before:w-[2px] before:bg-gray-800">
      {sortedCheckpoints.map((cp) => {
        const isCompleted = cp.status === 'completed';
        const isCurrent = cp.status === 'current';

        return (
          <div key={cp._id} className="relative flex items-start gap-4">
            {/* Timeline icon indicator */}
            <div className="absolute -left-[30px] top-0.5 bg-[#0b0f19] p-0.5 rounded-full">
              {isCompleted ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 bg-emerald-500/10 rounded-full" />
              ) : isCurrent ? (
                <div className="relative flex items-center justify-center">
                  <span className="animate-ping absolute inline-flex h-5 w-5 rounded-full bg-blue-400 opacity-75"></span>
                  <MapPin className="w-6 h-6 text-blue-400 relative z-10" />
                </div>
              ) : (
                <Circle className="w-6 h-6 text-gray-600" />
              )}
            </div>

            {/* Checkpoint info card */}
            <div
              className={`w-full p-4 rounded-xl border transition-all ${
                isCurrent
                  ? 'border-blue-500/50 bg-blue-500/10 shadow-lg shadow-blue-500/10'
                  : isCompleted
                    ? 'border-gray-800 bg-gray-900/40 text-gray-300'
                    : 'border-gray-800/60 bg-gray-950/30 text-gray-500'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Step {cp.sequence} • {cp.type}
                  </span>
                  {isCurrent && (
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-blue-500 text-white">
                      Current Location
                    </span>
                  )}
                  {isCompleted && (
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Passed
                    </span>
                  )}
                </div>

                {(cp.actualArrival || cp.estimatedArrival) && (
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {cp.actualArrival
                        ? `Arrived: ${new Date(cp.actualArrival).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                        : `ETA: ${new Date(cp.estimatedArrival!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                    </span>
                  </div>
                )}
              </div>

              <h4 className="text-base font-bold text-white mt-1">{cp.name}</h4>
            </div>
          </div>
        );
      })}
    </div>
  );
}
