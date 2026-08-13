'use client';

import React from 'react';
import Link from 'next/link';
import {
  Truck,
  Shield,
  Navigation,
  UserCheck,
  ArrowRight,
  Zap,
  MapPin,
  BrainCircuit,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0b0f19] via-[#111827] to-[#0f172a] text-white">
      {/* Navigation */}
      <nav className="border-b border-gray-800/80 bg-gray-900/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Truck className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">IntelRoute</span>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-300">
                  Welcome, <strong className="text-white font-medium">{user.name}</strong> (
                  {user.role})
                </span>
                <Link
                  href={`/${user.role}/dashboard`}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium transition-colors"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => logout()}
                  className="px-4 py-2 rounded-lg border border-gray-700 hover:bg-gray-800 text-sm font-medium text-gray-300 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-lg glow-btn text-sm font-medium text-white flex items-center gap-1.5"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-6">
          <Zap className="w-4 h-4" />
          <span>Next-Gen Logistics Intelligence</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight mb-6">
          Intelligent Real-Time Logistics & <br />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Shipment Visibility Platform
          </span>
        </h1>

        <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10">
          Connecting suppliers, drivers, and consumers through live GPS tracking, automated driver
          matching, checkpoint geofencing, and AI-assisted delay prediction.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-4 rounded-xl glow-btn text-white font-semibold text-base flex items-center justify-center gap-2 shadow-xl shadow-blue-500/20"
          >
            <span>Create Free Account</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-4 rounded-xl border border-gray-800 bg-gray-900/60 hover:bg-gray-800 text-gray-200 font-semibold text-base flex items-center justify-center transition-colors"
          >
            <span>Sign In to Portal</span>
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-gray-800/60">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="glass-card p-6 rounded-2xl border border-gray-800">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-4">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">Supplier Portal</h3>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Create shipments, monitor vehicle status, assign drivers manually or via AI, and track
              entire delivery operations.
            </p>
            <Link
              href="/register"
              className="text-xs font-semibold text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              Join as Supplier <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-gray-800">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-4">
              <Navigation className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">Driver Portal</h3>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Receive delivery requests, accept jobs, broadcast high-precision GPS locations, and
              mark checkpoints effortlessly.
            </p>
            <Link
              href="/register"
              className="text-xs font-semibold text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              Join as Driver <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-gray-800">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-4">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">Consumer Tracking</h3>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              View live route progress, dynamic checkpoint timelines, estimated arrival times, and
              AI delay risk warnings.
            </p>
            <Link
              href="/register"
              className="text-xs font-semibold text-cyan-400 hover:underline inline-flex items-center gap-1"
            >
              Join as Consumer <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* Tech Highlights */}
      <section className="max-w-5xl mx-auto px-6 py-16 text-center">
        <div className="glass-card p-8 rounded-3xl border border-gray-800 grid sm:grid-cols-3 gap-6">
          <div className="flex flex-col items-center">
            <MapPin className="w-8 h-8 text-blue-400 mb-2" />
            <h4 className="font-semibold text-sm text-gray-200">GPS & Geofencing</h4>
            <p className="text-xs text-gray-400 mt-1">
              Automatic checkpoint detection based on live coordinates
            </p>
          </div>
          <div className="flex flex-col items-center">
            <Zap className="w-8 h-8 text-indigo-400 mb-2" />
            <h4 className="font-semibold text-sm text-gray-200">Socket.IO Real-Time</h4>
            <p className="text-xs text-gray-400 mt-1">
              Sub-second live position and status updates
            </p>
          </div>
          <div className="flex flex-col items-center">
            <BrainCircuit className="w-8 h-8 text-purple-400 mb-2" />
            <h4 className="font-semibold text-sm text-gray-200">Gemini Intelligence</h4>
            <p className="text-xs text-gray-400 mt-1">
              Predictive ETA adjustments and risk reasoning
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
