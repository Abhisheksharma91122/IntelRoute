'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Package, MapPin, Loader2, AlertCircle, CheckCircle2, UserCheck } from 'lucide-react';

export default function CreateOrderPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // Form State
  const [parcelType, setParcelType] = useState<string>('Electronics');
  const [weight, setWeight] = useState<number>(50);
  const [quantity, setQuantity] = useState<number>(1);
  const [description, setDescription] = useState<string>('');

  const [originName, setOriginName] = useState<string>('Nashik Central Hub');
  const [originAddress, setOriginAddress] = useState<string>('Plot 12, MIDC Ambad');
  const [originCity, setOriginCity] = useState<string>('Nashik');
  const [originLng, setOriginLng] = useState<number>(73.789);
  const [originLat, setOriginLat] = useState<number>(20.005);

  const [destName, setDestName] = useState<string>('Pune Logistics Depot');
  const [destAddress, setDestAddress] = useState<string>('Sector 5, Chakan Industrial Area');
  const [destCity, setDestCity] = useState<string>('Pune');
  const [destLng, setDestLng] = useState<number>(73.856);
  const [destLat, setDestLat] = useState<number>(18.52);

  const [consumerEmail, setConsumerEmail] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        parcel: {
          type: parcelType,
          weight: Number(weight),
          quantity: Number(quantity),
          description,
        },
        origin: {
          name: originName,
          address: originAddress,
          city: originCity,
          location: {
            type: 'Point',
            coordinates: [Number(originLng), Number(originLat)],
          },
        },
        destination: {
          name: destName,
          address: destAddress,
          city: destCity,
          location: {
            type: 'Point',
            coordinates: [Number(destLng), Number(destLat)],
          },
        },
        consumerEmail: consumerEmail || undefined,
        waypoints: [
          {
            name: 'Sinnar Hub',
            city: 'Sinnar',
            location: { type: 'Point', coordinates: [73.99, 19.84] },
          },
          {
            name: 'Sangamner Checkpoint',
            city: 'Sangamner',
            location: { type: 'Point', coordinates: [74.2, 19.57] },
          },
          {
            name: 'Chakan Bypass',
            city: 'Chakan',
            location: { type: 'Point', coordinates: [73.85, 18.75] },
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
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Create New Shipment Order</h1>
        <p className="text-sm text-gray-400 mt-1">
          Enter parcel specs, pickup origin, destination, and route parameters
        </p>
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
                Parcel Type
              </label>
              <input
                type="text"
                required
                value={parcelType}
                onChange={(e) => setParcelType(e.target.value)}
                placeholder="Electronics, Industrial Parts..."
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Weight (kg)
              </label>
              <input
                type="number"
                required
                min="0.1"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Quantity
              </label>
              <input
                type="number"
                required
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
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
              placeholder="Fragile cargo, fragile handling instructions..."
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
                Facility / Hub Name
              </label>
              <input
                type="text"
                required
                value={originName}
                onChange={(e) => setOriginName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Street Address
              </label>
              <input
                type="text"
                required
                value={originAddress}
                onChange={(e) => setOriginAddress(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  City
                </label>
                <input
                  type="text"
                  required
                  value={originCity}
                  onChange={(e) => setOriginCity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={originLng}
                  onChange={(e) => setOriginLng(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={originLat}
                  onChange={(e) => setOriginLat(Number(e.target.value))}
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
                Facility / Depot Name
              </label>
              <input
                type="text"
                required
                value={destName}
                onChange={(e) => setDestName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                Street Address
              </label>
              <input
                type="text"
                required
                value={destAddress}
                onChange={(e) => setDestAddress(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  City
                </label>
                <input
                  type="text"
                  required
                  value={destCity}
                  onChange={(e) => setDestCity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={destLng}
                  onChange={(e) => setDestLng(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider mb-2">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={destLat}
                  onChange={(e) => setDestLat(Number(e.target.value))}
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
              placeholder="consumer@example.com"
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
