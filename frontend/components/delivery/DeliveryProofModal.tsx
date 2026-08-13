'use client';

import React, { useState } from 'react';
import { api } from '@/lib/api';
import { CheckCircle2, X, Camera, FileCheck, Loader2 } from 'lucide-react';

interface DeliveryProofModalProps {
  shipmentId: string;
  isOpen: boolean;
  onClose: () => void;
  onDelivered: () => void;
}

export default function DeliveryProofModal({
  shipmentId,
  isOpen,
  onClose,
  onDelivered,
}: DeliveryProofModalProps) {
  const [receiverName, setReceiverName] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [signatureUrl, setSignatureUrl] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiverName.trim()) {
      setError('Please enter the receiver name.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await api.post(`/driver/shipments/${shipmentId}/delivery-proof`, {
        receiverName: receiverName.trim(),
        imageUrl: imageUrl.trim() || undefined,
        signatureUrl: signatureUrl.trim() || undefined,
      });

      if (res.data.success) {
        onDelivered();
        onClose();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit delivery proof');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg glass-card rounded-2xl border border-gray-800 p-6 space-y-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg">
            <CheckCircle2 className="w-5 h-5" />
            <span>Complete Parcel Delivery</span>
          </div>
          <p className="text-xs text-gray-400">
            Enter receiver confirmation details to complete shipment
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Receiver Full Name *
            </label>
            <input
              type="text"
              required
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Delivery Photo URL (Optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Camera className="w-4 h-4" />
              </div>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... (or leave blank for auto demo photo)"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Digital Signature URL (Optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <FileCheck className="w-4 h-4" />
              </div>
              <input
                type="url"
                value={signatureUrl}
                onChange={(e) => setSignatureUrl(e.target.value)}
                placeholder="https://... (or leave blank for auto demo signature)"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs text-white"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-gray-800 hover:bg-gray-800 text-gray-300 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit & Mark Delivered</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
