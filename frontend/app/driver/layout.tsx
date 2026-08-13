'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import {
  Navigation,
  LayoutDashboard,
  Inbox,
  PackageCheck,
  LogOut,
  Loader2,
  Circle,
} from 'lucide-react';

import NotificationBell from '@/components/notifications/NotificationBell';

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [availability, setAvailability] = useState<'available' | 'busy' | 'offline'>('available');
  const [updatingAvailability, setUpdatingAvailability] = useState<boolean>(false);

  useEffect(() => {
    if (!loading && (!user || user.role !== 'driver')) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user && user.role === 'driver') {
      fetchDriverProfile();
    }
  }, [user]);

  const fetchDriverProfile = async () => {
    try {
      const res = await api.get('/driver/profile');
      if (res.data.success) {
        setAvailability(res.data.data.availabilityStatus);
      }
    } catch (err) {
      console.error('Failed to load driver profile:', err);
    }
  };

  const handleToggleAvailability = async (newStatus: 'available' | 'busy' | 'offline') => {
    setUpdatingAvailability(true);
    try {
      const res = await api.patch('/driver/availability', { status: newStatus });
      if (res.data.success) {
        setAvailability(res.data.data.availabilityStatus);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update availability');
    } finally {
      setUpdatingAvailability(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center text-white">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!user || user.role !== 'driver') {
    return null;
  }

  const navItems = [
    {
      href: '/driver/dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    { href: '/driver/requests', label: 'Requests', icon: <Inbox className="w-4 h-4" /> },
    {
      href: '/driver/shipments',
      label: 'My Deliveries',
      icon: <PackageCheck className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0b0f19] text-gray-100 flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-gray-800 bg-gray-900/60 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/driver/dashboard" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/20">
                <Navigation className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg text-white tracking-tight">
                IntelRoute{' '}
                <span className="text-xs font-normal text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
                  Driver
                </span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                        : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {/* Availability Pill Selector */}
            <div className="flex items-center bg-gray-950 p-1 rounded-xl border border-gray-800 text-xs">
              <button
                onClick={() => handleToggleAvailability('available')}
                disabled={updatingAvailability}
                className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  availability === 'available'
                    ? 'bg-emerald-500 text-white shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Circle className="w-2 h-2 fill-current" />
                <span>Available</span>
              </button>
              <button
                onClick={() => handleToggleAvailability('busy')}
                disabled={updatingAvailability}
                className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  availability === 'busy'
                    ? 'bg-amber-500 text-white shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Circle className="w-2 h-2 fill-current" />
                <span>Busy</span>
              </button>
              <button
                onClick={() => handleToggleAvailability('offline')}
                disabled={updatingAvailability}
                className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  availability === 'offline'
                    ? 'bg-gray-700 text-white shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Circle className="w-2 h-2 fill-current" />
                <span>Offline</span>
              </button>
            </div>

            <NotificationBell />

            <div className="hidden sm:flex items-center gap-2 text-sm">
              <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-xs uppercase">
                {user.name.charAt(0)}
              </div>
              <span className="font-medium text-white">{user.name}</span>
            </div>

            <button
              onClick={() => logout()}
              className="p-2 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6">{children}</main>
    </div>
  );
}
