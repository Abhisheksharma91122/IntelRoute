'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Trophy, Star, RefreshCw } from 'lucide-react';

interface DriverLeaderboardItem {
  _id: string;
  userId: {
    name: string;
    email: string;
    phone: string;
  };
  vehicleType: string;
  vehicleNumber: string;
  capacity: string;
  rating: number;
  totalDeliveries: number;
  availabilityStatus: string;
}

interface AnalyticsPayload {
  driverLeaderboard: DriverLeaderboardItem[];
  delayRiskBreakdown: {
    low: number;
    medium: number;
    high: number;
  };
  recentPredictions: any[];
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/analytics');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Analytics & Operational Performance
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Driver rankings, Gemini AI delay accuracy telemetry, and route risk distribution
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="p-2.5 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
          title="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Delay Risk Breakdown Grid */}
      <div className="grid sm:grid-cols-3 gap-5">
        <div className="glass-card p-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5">
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider block">
            Low Risk (On Schedule)
          </span>
          <p className="text-3xl font-extrabold text-white mt-1">
            {data?.delayRiskBreakdown.low || 0}
          </p>
          <span className="text-xs text-gray-400 block mt-1">Optimal transit flow</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-amber-500/30 bg-amber-500/5">
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block">
            Medium Delay Risk
          </span>
          <p className="text-3xl font-extrabold text-white mt-1">
            {data?.delayRiskBreakdown.medium || 0}
          </p>
          <span className="text-xs text-gray-400 block mt-1">+15 to +30 min ETA variance</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-red-500/30 bg-red-500/5">
          <span className="text-xs font-semibold text-red-400 uppercase tracking-wider block">
            High Delay Warning
          </span>
          <p className="text-3xl font-extrabold text-white mt-1">
            {data?.delayRiskBreakdown.high || 0}
          </p>
          <span className="text-xs text-gray-400 block mt-1">&gt; 30 min traffic bottleneck</span>
        </div>
      </div>

      {/* Driver Performance Leaderboard Table */}
      <div className="glass-card rounded-2xl border border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-800/80 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h3 className="text-lg font-bold text-white">Driver Performance Leaderboard</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-900/60 text-xs uppercase text-gray-400 tracking-wider">
              <tr>
                <th className="px-6 py-4">Rank</th>
                <th className="px-6 py-4">Driver Name</th>
                <th className="px-6 py-4">Vehicle Specs</th>
                <th className="px-6 py-4">Completed Deliveries</th>
                <th className="px-6 py-4">Rating</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-purple-500" />
                    <span>Loading driver rankings...</span>
                  </td>
                </tr>
              ) : data?.driverLeaderboard?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No active drivers registered yet.
                  </td>
                </tr>
              ) : (
                data?.driverLeaderboard.map((d, index) => (
                  <tr key={d._id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-sm text-purple-400">#{index + 1}</td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">{d.userId?.name}</div>
                      <div className="text-xs text-gray-400">{d.userId?.email}</div>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-300">
                      {d.vehicleNumber} ({d.vehicleType})
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-white">
                      {d.totalDeliveries || 0}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 font-bold text-amber-400 text-xs">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{d.rating.toFixed(1)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          d.availabilityStatus === 'available'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : d.availabilityStatus === 'busy'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-gray-800 text-gray-400'
                        }`}
                      >
                        {d.availabilityStatus}
                      </span>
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
