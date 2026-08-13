import mongoose from 'mongoose';

const checkpointSchema = new mongoose.Schema(
  {
    shipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shipment',
      required: true,
      index: true,
    },
    sequence: {
      type: Number,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['origin', 'waypoint', 'hub', 'destination'],
      default: 'waypoint',
    },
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
    estimatedArrival: {
      type: Date,
      default: null,
    },
    actualArrival: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'current', 'completed', 'skipped'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

checkpointSchema.index({ location: '2dsphere' });

export const Checkpoint = mongoose.model('Checkpoint', checkpointSchema);
