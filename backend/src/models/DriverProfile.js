import mongoose from 'mongoose';

const driverProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    licenseNumber: {
      type: String,
      default: '',
      trim: true,
    },
    vehicleNumber: {
      type: String,
      default: '',
      trim: true,
    },
    vehicleType: {
      type: String,
      default: 'Truck',
      enum: ['Truck', 'Van', 'Pickup', 'Container', 'Trailer', 'Two-Wheeler'],
    },
    capacity: {
      type: String,
      default: '5 Ton',
    },
    availabilityStatus: {
      type: String,
      enum: ['available', 'busy', 'offline'],
      default: 'available',
      index: true,
    },
    currentLocation: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [73.789, 20.005], // Default coordinates (e.g., Nashik)
      },
    },
    rating: {
      type: Number,
      default: 5.0,
      min: 1.0,
      max: 5.0,
    },
    totalDeliveries: {
      type: Number,
      default: 0,
    },
    lastLocationUpdate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

driverProfileSchema.index({ currentLocation: '2dsphere' });

export const DriverProfile = mongoose.model('DriverProfile', driverProfileSchema);
