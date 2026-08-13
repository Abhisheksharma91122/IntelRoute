'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, UserRole } from '@/context/AuthContext';
import {
  Truck,
  Lock,
  Mail,
  User,
  Phone,
  ArrowRight,
  AlertCircle,
  Loader2,
  Building2,
  Navigation,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('supplier');
  const [localError, setLocalError] = useState('');

  const { register, user, loading, error, clearError } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      if (user.role === 'supplier') {
        router.push('/supplier/dashboard');
      } else if (user.role === 'driver') {
        router.push('/driver/dashboard');
      } else if (user.role === 'consumer') {
        router.push('/consumer/dashboard');
      } else if (user.role === 'admin') {
        router.push('/admin/dashboard');
      }
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    clearError();

    if (!name || !email || !phone || !password) {
      setLocalError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters long.');
      return;
    }

    try {
      await register({ name, email, phone, password, role });
    } catch (_err) {
      // Error handled by AuthContext
    }
  };

  const roleOptions: { id: UserRole; title: string; desc: string; icon: React.ReactNode }[] = [
    {
      id: 'supplier',
      title: 'Supplier',
      desc: 'Create & manage shipments',
      icon: <Building2 className="w-5 h-5 text-blue-400" />,
    },
    {
      id: 'driver',
      title: 'Driver',
      desc: 'Accept trips & share GPS',
      icon: <Navigation className="w-5 h-5 text-indigo-400" />,
    },
    {
      id: 'consumer',
      title: 'Consumer',
      desc: 'Track live orders',
      icon: <UserCheck className="w-5 h-5 text-cyan-400" />,
    },
    {
      id: 'admin',
      title: 'Admin',
      desc: 'System analytics',
      icon: <ShieldCheck className="w-5 h-5 text-purple-400" />,
    },
  ];

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#0b0f19] via-[#111827] to-[#0f172a]">
      <div className="w-full max-w-lg">
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-lg shadow-blue-500/20 mb-4">
            <Truck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Join IntelRoute</h1>
          <p className="text-sm text-gray-400 mt-1">Select your role and get started in seconds</p>
        </div>

        {/* Register Form Card */}
        <div className="glass-card rounded-2xl p-8 shadow-2xl backdrop-blur-xl border border-gray-800">
          {(error || localError) && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-red-400 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{localError || error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role Selection */}
            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Select Account Role
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {roleOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRole(opt.id)}
                    className={`p-3 rounded-xl border flex flex-col items-center text-center transition-all cursor-pointer ${
                      role === opt.id
                        ? 'border-blue-500 bg-blue-500/10 text-white shadow-lg shadow-blue-500/10'
                        : 'border-gray-800 bg-gray-900/40 text-gray-400 hover:border-gray-700'
                    }`}
                  >
                    <div className="mb-1.5">{opt.icon}</div>
                    <span className="text-xs font-semibold block">{opt.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2"
              >
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User className="w-5 h-5" />
                </div>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rahul Sharma"
                  className="w-full pl-11 pr-4 py-3 rounded-xl glass-input text-sm text-white placeholder-gray-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-11 pr-4 py-3 rounded-xl glass-input text-sm text-white placeholder-gray-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="reg-phone"
                className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2"
              >
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Phone className="w-5 h-5" />
                </div>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-11 pr-4 py-3 rounded-xl glass-input text-sm text-white placeholder-gray-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="reg-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-11 pr-4 py-3 rounded-xl glass-input text-sm text-white placeholder-gray-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              id="register-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl glow-btn text-white font-medium text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create {role.charAt(0).toUpperCase() + role.slice(1)} Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer Link */}
          <div className="mt-8 pt-6 border-t border-gray-800 text-center text-sm text-gray-400">
            Already have an account?{' '}
            <Link
              href="/login"
              className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              Sign in instead
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
