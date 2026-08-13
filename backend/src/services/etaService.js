import { Shipment } from '../models/Shipment.js';
import { calculateDistanceKm } from './gpsService.js';
import { emitETAUpdate } from './socketService.js';

export const calculateDeterministicETA = async (shipmentId, currentCoords, currentSpeed = 0) => {
  const shipment = await Shipment.findById(shipmentId);
  if (!shipment) return null;

  const [destLng, destLat] = shipment.destination.location.coordinates;
  const [currLng, currLat] = currentCoords;

  const remainingDistanceKm = calculateDistanceKm(currLat, currLng, destLat, destLng);

  // Use current speed if moving reasonably (> 15 km/h), else fallback to average route speed 55 km/h
  const speedToUse = currentSpeed > 15 ? currentSpeed : 55;
  const remainingHours = remainingDistanceKm / speedToUse;
  const remainingMinutes = Math.round(remainingHours * 60);

  const calculatedETA = new Date(Date.now() + remainingMinutes * 60 * 1000);

  // Broadcast ETA update via Socket.IO
  emitETAUpdate(shipment._id, {
    shipmentId: shipment._id,
    remainingDistanceKm: Math.round(remainingDistanceKm * 10) / 10,
    currentSpeedKmph: currentSpeed,
    calculatedETA,
    remainingMinutes,
  });

  return {
    remainingDistanceKm: Math.round(remainingDistanceKm * 10) / 10,
    currentSpeedKmph: currentSpeed,
    calculatedETA,
    remainingMinutes,
  };
};
