import { Shipment } from '../models/Shipment.js';
import { Checkpoint } from '../models/Checkpoint.js';
import { Location } from '../models/Location.js';
import { ErrorResponse } from '../middleware/errorMiddleware.js';

export const getConsumerDashboard = async (consumerId) => {
  const activeCount = await Shipment.countDocuments({
    consumerId,
    status: {
      $in: [
        'created',
        'driver_requested',
        'accepted',
        'picked_up',
        'in_transit',
        'out_for_delivery',
      ],
    },
  });

  const completedCount = await Shipment.countDocuments({
    consumerId,
    status: 'delivered',
  });

  const recentShipments = await Shipment.find({ consumerId })
    .populate('currentCheckpointId')
    .sort({ createdAt: -1 })
    .limit(5);

  return {
    activeCount,
    completedCount,
    recentShipments,
  };
};

export const getConsumerShipments = async (consumerId, queryParams = {}) => {
  const { status, page = 1, limit = 10 } = queryParams;
  const query = { consumerId };

  if (status) {
    query.status = status;
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Shipment.countDocuments(query);

  const shipments = await Shipment.find(query)
    .populate('currentCheckpointId')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  return {
    shipments,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit)),
    },
  };
};

export const getConsumerShipmentTrack = async (shipmentId, _consumerId) => {
  const shipment = await Shipment.findById(shipmentId).populate('currentCheckpointId');
  if (!shipment) {
    throw new ErrorResponse('Shipment not found', 404);
  }

  const checkpoints = await Checkpoint.find({ shipmentId }).sort({ sequence: 1 });
  const latestLocation = await Location.findOne({ shipmentId }).sort({ recordedAt: -1 });

  return {
    shipment,
    checkpoints,
    currentLocation: latestLocation ? latestLocation.location : shipment.origin.location,
    latestGpsLog: latestLocation,
  };
};

export const getPublicTracking = async (trackingNumber) => {
  const shipment = await Shipment.findOne({
    trackingNumber: trackingNumber.trim().toUpperCase(),
  }).populate('currentCheckpointId');

  if (!shipment) {
    throw new ErrorResponse(`No shipment found with tracking number '${trackingNumber}'`, 404);
  }

  const checkpoints = await Checkpoint.find({ shipmentId: shipment._id }).sort({ sequence: 1 });
  const latestLocation = await Location.findOne({ shipmentId: shipment._id }).sort({
    recordedAt: -1,
  });

  // Sanitize public response per Section 33 security rule:
  // Do NOT expose private supplier/driver info or internal IDs
  return {
    trackingNumber: shipment.trackingNumber,
    status: shipment.status,
    origin: {
      city: shipment.origin.city,
      name: shipment.origin.name,
    },
    destination: {
      city: shipment.destination.city,
      name: shipment.destination.name,
    },
    parcel: {
      type: shipment.parcel.type,
      weight: shipment.parcel.weight,
      quantity: shipment.parcel.quantity,
    },
    currentCheckpoint: shipment.currentCheckpointId
      ? { name: shipment.currentCheckpointId.name, status: shipment.currentCheckpointId.status }
      : { name: shipment.origin.city, status: 'current' },
    checkpoints: checkpoints.map((cp) => ({
      sequence: cp.sequence,
      name: cp.name,
      type: cp.type,
      status: cp.status,
      estimatedArrival: cp.estimatedArrival,
      actualArrival: cp.actualArrival,
    })),
    estimatedDeliveryTime: shipment.estimatedDeliveryTime,
    delayRisk: shipment.delayRisk,
    predictedDelayMinutes: shipment.predictedDelayMinutes,
    currentCoordinates: latestLocation
      ? latestLocation.location.coordinates
      : shipment.origin.location.coordinates,
    updatedAt: shipment.updatedAt,
  };
};
