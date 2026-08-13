'use client';

import React from 'react';
import { BrainCircuit, CheckCircle2 } from 'lucide-react';

interface DelayAlertProps {
  delayRisk: 'low' | 'medium' | 'high';
  predictedDelayMinutes: number;
  reasons?: string[];
}

export default function DelayAlert({
  delayRisk,
  predictedDelayMinutes,
  reasons = [],
}: DelayAlertProps) {
  const isHigh = delayRisk === 'high';
  const isMedium = delayRisk === 'medium';

  return (
    <div
      className={`p-5 rounded-2xl border transition-all ${
        isHigh
          ? 'bg-red-500/10 border-red-500/30 text-red-300'
          : isMedium
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2 font-bold text-sm">
          <BrainCircuit className="w-5 h-5 text-purple-400" />
          <span>Gemini AI Delay Prediction</span>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            isHigh
              ? 'bg-red-500 text-white'
              : isMedium
                ? 'bg-amber-500 text-white'
                : 'bg-emerald-500 text-white'
          }`}
        >
          {delayRisk} Risk {predictedDelayMinutes > 0 ? `(+${predictedDelayMinutes} min)` : ''}
        </span>
      </div>

      {reasons.length > 0 ? (
        <ul className="space-y-1.5 text-xs text-gray-300">
          {reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-purple-400 font-bold">•</span>
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-gray-300 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>No delays predicted. Route conditions are optimal.</span>
        </p>
      )}
    </div>
  );
}
