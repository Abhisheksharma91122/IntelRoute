import mongoose from 'mongoose';

const shipmentSchema = new mongoose.Schema(
  {
    trackingNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    consumerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    parcel: {
      type: { type: String, required: true, trim: true },
      weight: { type: Number, required: true }, // in kg
      quantity: { type: Number, default: 1 },
      description: { type: String, default: '' },
    },
    origin: {
      name: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      location: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          required: true,
        },
      },
    },
    destination: {
      name: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      location: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          required: true,
        },
      },
    },
    status: {
      type: String,
      enum: [
        'created',
        'driver_requested',
        'accepted',
        'picked_up',
        'in_transit',
        'out_for_delivery',
        'delivered',
        'cancelled',
        'failed',
      ],
      default: 'created',
      index: true,
    },
    currentCheckpointId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Checkpoint',
      default: null,
    },
    estimatedDeliveryTime: {
      type: Date,
      default: null,
    },
    predictedDelayMinutes: {
      type: Number,
      default: 0,
    },
    delayRisk: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
    actualDeliveryTime: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const Shipment = mongoose.model('Shipment', shipmentSchema);
