import { Shipment } from '../models/Shipment.js';
import { Checkpoint } from '../models/Checkpoint.js';
import { User } from '../models/User.js';
import { ErrorResponse } from '../middleware/errorMiddleware.js';

export const generateTrackingNumber = async () => {
  const year = new Date().getFullYear();
  const count = await Shipment.countDocuments();
  const sequence = String(count + 1).padStart(4, '0');
  return `INT-${year}-${sequence}`;
};

export const createShipment = async (supplierId, shipmentData) => {
  const {
    parcel,
    origin,
    destination,
    consumerEmail,
    consumerPhone,
    driverId,
    estimatedDeliveryTime,
    waypoints,
  } = shipmentData;

  if (!parcel || !origin || !destination) {
    throw new ErrorResponse('Parcel, origin, and destination details are required', 400);
  }

  let consumerId = null;
  if (consumerEmail || consumerPhone) {
    const consumer = await User.findOne({
      $or: [
        ...(consumerEmail ? [{ email: consumerEmail.toLowerCase() }] : []),
        ...(consumerPhone ? [{ phone: consumerPhone }] : []),
      ],
    });
    if (consumer) {
      consumerId = consumer._id;
    }
  }

  const trackingNumber = await generateTrackingNumber();

  // Set default estimated delivery time (24h from now if not specified)
  const eta = estimatedDeliveryTime
    ? new Date(estimatedDeliveryTime)
    : new Date(Date.now() + 24 * 60 * 60 * 1000);

  const shipment = await Shipment.create({
    trackingNumber,
    supplierId,
    driverId: driverId || null,
    consumerId,
    parcel,
    origin,
    destination,
    status: driverId ? 'driver_requested' : 'created',
    estimatedDeliveryTime: eta,
  });

  // Create initial checkpoints
  const checkpointsToCreate = [
    {
      shipmentId: shipment._id,
      sequence: 1,
      name: origin.city || origin.name,
      type: 'origin',
      location: origin.location,
      status: 'current',
      estimatedArrival: new Date(),
    },
  ];

  // Add intermediate waypoints if provided
  let seq = 2;
  if (Array.isArray(waypoints) && waypoints.length > 0) {
    waypoints.forEach((wp) => {
      checkpointsToCreate.push({
        shipmentId: shipment._id,
        sequence: seq++,
        name: wp.name || wp.city,
        type: wp.type || 'waypoint',
        location: wp.location || { type: 'Point', coordinates: [73.8, 19.8] },
        status: 'pending',
      });
    });
  }

  // Add destination checkpoint
  checkpointsToCreate.push({
    shipmentId: shipment._id,
    sequence: seq,
    name: destination.city || destination.name,
    type: 'destination',
    location: destination.location,
    status: 'pending',
    estimatedArrival: eta,
  });

  const createdCheckpoints = await Checkpoint.insertMany(checkpointsToCreate);

  // Link current checkpoint to origin
  shipment.currentCheckpointId = createdCheckpoints[0]._id;
  await shipment.save();

  return await getShipmentById(shipment._id, supplierId);
};

export const getSupplierShipments = async (supplierId, queryParams = {}) => {
  const { status, search, page = 1, limit = 10 } = queryParams;
  const query = { supplierId };

  if (status) {
    query.status = status;
  }

  if (search) {
    query.$or = [
      { trackingNumber: { $regex: search, $options: 'i' } },
      { 'origin.city': { $regex: search, $options: 'i' } },
      { 'destination.city': { $regex: search, $options: 'i' } },
      { 'parcel.type': { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Shipment.countDocuments(query);

  const shipments = await Shipment.find(query)
    .populate('driverId', 'name email phone avatar')
    .populate('consumerId', 'name email phone')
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

export const getShipmentById = async (shipmentId, _userId) => {
  const shipment = await Shipment.findById(shipmentId)
    .populate('supplierId', 'name email phone')
    .populate('driverId', 'name email phone avatar')
    .populate('consumerId', 'name email phone')
    .populate('currentCheckpointId');

  if (!shipment) {
    throw new ErrorResponse('Shipment not found', 404);
  }

  const checkpoints = await Checkpoint.find({ shipmentId }).sort({ sequence: 1 });

  return {
    ...shipment.toObject(),
    checkpoints,
  };
};

export const updateShipment = async (shipmentId, supplierId, updateData) => {
  const shipment = await Shipment.findOne({ _id: shipmentId, supplierId });
  if (!shipment) {
    throw new ErrorResponse('Shipment not found or unauthorized', 404);
  }

  if (['delivered', 'cancelled', 'failed'].includes(shipment.status)) {
    throw new ErrorResponse(`Cannot edit a shipment that is already ${shipment.status}`, 400);
  }

  Object.assign(shipment, updateData);
  await shipment.save();

  return await getShipmentById(shipment._id, supplierId);
};

export const cancelShipment = async (shipmentId, supplierId) => {
  const shipment = await Shipment.findOne({ _id: shipmentId, supplierId });
  if (!shipment) {
    throw new ErrorResponse('Shipment not found or unauthorized', 404);
  }

  if (['delivered', 'cancelled'].includes(shipment.status)) {
    throw new ErrorResponse(`Shipment is already ${shipment.status}`, 400);
  }

  shipment.status = 'cancelled';
  await shipment.save();

  return shipment;
};

export const getSupplierStats = async (supplierId) => {
  const total = await Shipment.countDocuments({ supplierId });
  const active = await Shipment.countDocuments({
    supplierId,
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
  const delivered = await Shipment.countDocuments({ supplierId, status: 'delivered' });
  const delayed = await Shipment.countDocuments({
    supplierId,
    delayRisk: { $in: ['medium', 'high'] },
    status: { $nin: ['delivered', 'cancelled'] },
  });

  return {
    total,
    active,
    delivered,
    delayed,
  };
};
