import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    shipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shipment',
      required: true,
      index: true,
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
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
    speed: {
      type: Number, // in km/h
      default: 0,
    },
    heading: {
      type: Number, // in degrees 0-360
      default: 0,
    },
    accuracy: {
      type: Number, // in meters
      default: 5,
    },
    recordedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

locationSchema.index({ location: '2dsphere' });

export const Location = mongoose.model('Location', locationSchema);
