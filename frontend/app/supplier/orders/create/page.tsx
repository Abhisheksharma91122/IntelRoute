'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
  Package,
  MapPin,
  Loader2,
  AlertCircle,
  CheckCircle2,
  UserCheck,
  Sparkles,
} from 'lucide-react';

export default function CreateOrderPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // Form State (No hardcoded values)
  const [parcelType, setParcelType] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('1');
  const [description, setDescription] = useState<string>('');

  const [originName, setOriginName] = useState<string>('');
  const [originAddress, setOriginAddress] = useState<string>('');
  const [originCity, setOriginCity] = useState<string>('');
  const [originLng, setOriginLng] = useState<string>('');
  const [originLat, setOriginLat] = useState<string>('');

  const [destName, setDestName] = useState<string>('');
  const [destAddress, setDestAddress] = useState<string>('');
  const [destCity, setDestCity] = useState<string>('');
  const [destLng, setDestLng] = useState<string>('');
  const [destLat, setDestLat] = useState<string>('');

  const [consumerEmail, setConsumerEmail] = useState<string>('');

  // Helper function to auto-fill sample Nashik -> Pune demo route data for quick testing
  const handleFillDemoRoute = () => {
    setParcelType('Electronics');
    setWeight('50');
    setQuantity('1');
    setDescription('Fragile cargo handling instructions');

    setOriginName('Nashik Central Hub');
    setOriginAddress('Plot 12, MIDC Ambad');
    setOriginCity('Nashik');
    setOriginLng('73.789');
    setOriginLat('20.005');

    setDestName('Pune Logistics Depot');
    setDestAddress('Sector 5, Chakan Industrial Area');
    setDestCity('Pune');
    setDestLng('73.856');
    setDestLat('18.52');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    if (
      !parcelType ||
      !weight ||
      !originName ||
      !originCity ||
      !originLng ||
      !originLat ||
      !destName ||
      !destCity ||
      !destLng ||
      !destLat
    ) {
      setError('Please fill in all required origin, destination, and parcel specification fields.');
      setSubmitting(false);
      return;
    }

    try {
      // Calculate dynamic intermediate waypoints if custom coordinates provided
      const oLng = Number(originLng);
      const oLat = Number(originLat);
      const dLng = Number(destLng);
      const dLat = Number(destLat);

      const midLng1 = oLng + (dLng - oLng) * 0.33;
      const midLat1 = oLat + (dLat - oLat) * 0.33;
      const midLng2 = oLng + (dLng - oLng) * 0.66;
      const midLat2 = oLat + (dLat - oLat) * 0.66;

      const payload = {
        parcel: {
          type: parcelType,
          weight: Number(weight),
          quantity: Number(quantity) || 1,
          description,
        },
        origin: {
          name: originName,
          address: originAddress || originCity,
          city: originCity,
          location: {
            type: 'Point',
            coordinates: [oLng, oLat],
          },
        },
        destination: {
          name: destName,
          address: destAddress || destCity,
          city: destCity,
          location: {
            type: 'Point',
            coordinates: [dLng, dLat],
          },
        },
        consumerEmail: consumerEmail.trim() || undefined,
        waypoints: [
          {
            name: `${originCity} Waypoint`,
            city: originCity,
            location: { type: 'Point', coordinates: [midLng1, midLat1] },
          },
          {
            name: `${destCity} Waypoint`,
            city: destCity,
            location: { type: 'Point', coordinates: [midLng2, midLat2] },
          },
        ],
      };

      const res = await api.post('/supplier/shipments', payload);
      if (res.data.success) {
        router.push(`/supplier/orders/${res.data.data._id}`);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to create shipment order';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Create New Shipment Order
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Enter parcel specs, pickup origin, destination, and route parameters
          </p>
        </div>

        <button
          type="button"
          onClick={handleFillDemoRoute}
          className="px-4 py-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-md"
        >
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>Quick Fill Demo Route (Nashik → Pune)</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-red-400 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Parcel Details Section */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <div className="flex items-center gap-2 text-blue-400 font-semibold text-base border-b border-gray-800 pb-3">
            <Package className="w-5 h-5" />
            <span>Parcel Specifications</span>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Parcel Type *
              </label>
              <input
                type="text"
                required
                value={parcelType}
                onChange={(e) => setParcelType(e.target.value)}
                placeholder="e.g. Electronics, Industrial Parts"
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Weight (kg) *
              </label>
              <input
                type="number"
                required
                min="0.1"
                step="any"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g. 50"
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Quantity *
              </label>
              <input
                type="number"
                required
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 1"
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
              Parcel Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Fragile cargo, specialized temperature handling instructions..."
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white resize-none"
            />
          </div>
        </div>

        {/* Origin & Destination Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Origin Section */}
          <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-base border-b border-gray-800 pb-3">
              <MapPin className="w-5 h-5" />
              <span>Source / Origin Pickup</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Facility / Hub Name *
              </label>
              <input
                type="text"
                required
                value={originName}
                onChange={(e) => setOriginName(e.target.value)}
                placeholder="e.g. Nashik Central Hub"
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Street Address
              </label>
              <input
                type="text"
                value={originAddress}
                onChange={(e) => setOriginAddress(e.target.value)}
                placeholder="e.g. Plot 12, MIDC Ambad"
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={originCity}
                  onChange={(e) => setOriginCity(e.target.value)}
                  placeholder="e.g. Nashik"
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  Longitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={originLng}
                  onChange={(e) => setOriginLng(e.target.value)}
                  placeholder="e.g. 73.789"
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  Latitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={originLat}
                  onChange={(e) => setOriginLat(e.target.value)}
                  placeholder="e.g. 20.005"
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Destination Section */}
          <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
            <div className="flex items-center gap-2 text-indigo-400 font-semibold text-base border-b border-gray-800 pb-3">
              <MapPin className="w-5 h-5" />
              <span>Destination Delivery</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Facility / Depot Name *
              </label>
              <input
                type="text"
                required
                value={destName}
                onChange={(e) => setDestName(e.target.value)}
                placeholder="e.g. Pune Logistics Depot"
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Street Address
              </label>
              <input
                type="text"
                value={destAddress}
                onChange={(e) => setDestAddress(e.target.value)}
                placeholder="e.g. Sector 5, Chakan Industrial Area"
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={destCity}
                  onChange={(e) => setDestCity(e.target.value)}
                  placeholder="e.g. Pune"
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  Longitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={destLng}
                  onChange={(e) => setDestLng(e.target.value)}
                  placeholder="e.g. 73.856"
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  Latitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={destLat}
                  onChange={(e) => setDestLat(e.target.value)}
                  placeholder="e.g. 18.52"
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Consumer Link Section */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-base border-b border-gray-800 pb-3">
            <UserCheck className="w-5 h-5" />
            <span>Consumer / Recipient Account (Optional)</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
              Consumer Email
            </label>
            <input
              type="email"
              value={consumerEmail}
              onChange={(e) => setConsumerEmail(e.target.value)}
              placeholder="e.g. consumer@example.com"
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
            />
            <span className="text-xs text-gray-500 mt-1.5 block">
              If registered, the consumer will automatically receive live shipment updates on their
              dashboard.
            </span>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-3 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-300 text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 rounded-xl glow-btn text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Creating Shipment...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Create & Generate Route</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
