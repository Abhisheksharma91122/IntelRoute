import { Location } from '../models/Location.js';
import { DriverProfile } from '../models/DriverProfile.js';
import { Shipment } from '../models/Shipment.js';
import { Checkpoint } from '../models/Checkpoint.js';
import { ErrorResponse } from '../middleware/errorMiddleware.js';
import { predictShipmentDelay } from './geminiService.js';
import { calculateDeterministicETA } from './etaService.js';

// Haversine distance formula in kilometers
export const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const processLocation = async (driverId, locationData) => {
  const { shipmentId, latitude, longitude, speed = 0, heading = 0, accuracy = 5 } = locationData;

  if (latitude === undefined || longitude === undefined) {
    throw new ErrorResponse('Latitude and longitude are required', 400);
  }

  const coords = [Number(longitude), Number(latitude)];

  // Update Driver Profile location
  const profile = await DriverProfile.findOne({ userId: driverId });
  if (profile) {
    profile.currentLocation = { type: 'Point', coordinates: coords };
    profile.lastLocationUpdate = new Date();
    await profile.save();
  }

  // Find active shipment for driver if not specified
  let shipment = null;
  if (shipmentId) {
    shipment = await Shipment.findOne({ _id: shipmentId, driverId });
  } else {
    shipment = await Shipment.findOne({
      driverId,
      status: { $in: ['accepted', 'picked_up', 'in_transit', 'out_for_delivery'] },
    });
  }

  let locationLog = null;
  if (shipment) {
    // Record location entry
    locationLog = await Location.create({
      shipmentId: shipment._id,
      driverId,
      location: { type: 'Point', coordinates: coords },
      speed: Number(speed),
      heading: Number(heading),
      accuracy: Number(accuracy),
    });

    // Auto-advance shipment status from accepted to in_transit
    if (shipment.status === 'accepted') {
      shipment.status = 'in_transit';
      await shipment.save();
    }

    // Geofencing Checkpoint Detection (Section 21)
    const checkpoints = await Checkpoint.find({ shipmentId: shipment._id }).sort({ sequence: 1 });
    const geofenceRadiusKm = 2.0; // 2km radius detection

    for (let i = 0; i < checkpoints.length; i++) {
      const cp = checkpoints[i];
      const [cpLng, cpLat] = cp.location.coordinates;
      const dist = calculateDistanceKm(Number(latitude), Number(longitude), cpLat, cpLng);

      if (dist <= geofenceRadiusKm) {
        if (cp.status === 'pending') {
          // Mark previous current checkpoint as completed
          const currentCp = checkpoints.find((c) => c.status === 'current');
          if (currentCp) {
            currentCp.status = 'completed';
            await currentCp.save();
          }

          cp.status = 'current';
          cp.actualArrival = new Date();
          await cp.save();

          shipment.currentCheckpointId = cp._id;
          await shipment.save();
        }
      }
    }

    // Trigger Deterministic ETA Engine & Gemini AI Delay Prediction (Section 27)
    const [destLng, destLat] = shipment.destination.location.coordinates;
    const remainingDistanceKm = calculateDistanceKm(
      Number(latitude),
      Number(longitude),
      destLat,
      destLng
    );
    await calculateDeterministicETA(shipment._id, coords, Number(speed));
    await predictShipmentDelay(shipment._id, {
      remainingDistanceKm: Math.round(remainingDistanceKm),
      currentSpeedKmph: Number(speed),
      normalSpeedKmph: 55,
    });
  }

  return {
    location: locationLog || { coordinates: coords, speed, recordedAt: new Date() },
    shipment,
  };
};

export const getShipmentLocation = async (shipmentId) => {
  const latestLocation = await Location.findOne({ shipmentId }).sort({ recordedAt: -1 });

  if (!latestLocation) {
    const shipment = await Shipment.findById(shipmentId);
    if (shipment) {
      return {
        location: shipment.origin.location,
        speed: 0,
        recordedAt: shipment.updatedAt,
      };
    }
  }

  return latestLocation;
};

export const getLocationHistory = async (shipmentId) => {
  const history = await Location.find({ shipmentId }).sort({ recordedAt: 1 }).limit(200);
  return history;
};
