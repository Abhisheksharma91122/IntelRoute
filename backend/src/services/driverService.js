import { DriverProfile } from '../models/DriverProfile.js';
import { Shipment } from '../models/Shipment.js';
import { User } from '../models/User.js';
import { ErrorResponse } from '../middleware/errorMiddleware.js';

export const getOrCreateDriverProfile = async (userId, initialData = {}) => {
  let profile = await DriverProfile.findOne({ userId }).populate(
    'userId',
    'name email phone avatar'
  );
  if (!profile) {
    profile = await DriverProfile.create({
      userId,
      licenseNumber: initialData.licenseNumber || 'MH-15-DL-2024-001',
      vehicleNumber: initialData.vehicleNumber || 'MH-15-AB-1234',
      vehicleType: initialData.vehicleType || 'Truck',
      capacity: initialData.capacity || '5 Ton',
      availabilityStatus: 'available',
      currentLocation: initialData.currentLocation || {
        type: 'Point',
        coordinates: [73.789, 20.005],
      },
    });
    profile = await profile.populate('userId', 'name email phone avatar');
  }
  return profile;
};

export const updateDriverProfile = async (userId, updateData) => {
  const profile = await getOrCreateDriverProfile(userId);
  Object.assign(profile, updateData);
  await profile.save();
  return profile;
};

export const updateAvailability = async (userId, status) => {
  if (!['available', 'busy', 'offline'].includes(status)) {
    throw new ErrorResponse("Invalid status. Must be 'available', 'busy', or 'offline'", 400);
  }
  const profile = await getOrCreateDriverProfile(userId);
  profile.availabilityStatus = status;
  await profile.save();
  return profile;
};

export const getAvailableDrivers = async () => {
  const availableProfiles = await DriverProfile.find({ availabilityStatus: 'available' })
    .populate('userId', 'name email phone avatar')
    .sort({ rating: -1 });

  return availableProfiles;
};

export const assignDriverToShipment = async (shipmentId, driverId, supplierId) => {
  const shipment = await Shipment.findOne({ _id: shipmentId, supplierId });
  if (!shipment) {
    throw new ErrorResponse('Shipment not found or unauthorized', 404);
  }

  if (['delivered', 'cancelled', 'in_transit'].includes(shipment.status)) {
    throw new ErrorResponse(`Cannot assign driver to shipment that is ${shipment.status}`, 400);
  }

  const driverUser = await User.findById(driverId);
  if (!driverUser || driverUser.role !== 'driver') {
    throw new ErrorResponse('Driver not found', 404);
  }

  shipment.driverId = driverId;
  shipment.status = 'driver_requested';
  await shipment.save();

  return await shipment.populate('driverId', 'name email phone avatar');
};

export const autoMatchDriver = async (shipmentId, supplierId) => {
  const shipment = await Shipment.findOne({ _id: shipmentId, supplierId });
  if (!shipment) {
    throw new ErrorResponse('Shipment not found or unauthorized', 404);
  }

  const availableProfiles = await DriverProfile.find({ availabilityStatus: 'available' }).populate(
    'userId',
    'name email phone avatar'
  );

  if (availableProfiles.length === 0) {
    throw new ErrorResponse('No available drivers found at this moment', 404);
  }

  // Scoring algorithm per Section 18:
  // Score = proximityScore + availabilityScore + capacityScore + reliabilityScore
  const scoredDrivers = availableProfiles.map((dp) => {
    let score = 0;

    // Availability score
    if (dp.availabilityStatus === 'available') score += 40;

    // Reliability/Rating score (max 30)
    score += (dp.rating / 5.0) * 30;

    // Capacity matching
    if (dp.vehicleType === 'Truck' || dp.vehicleType === 'Container') score += 20;

    // Total deliveries bonus (max 10)
    score += Math.min(dp.totalDeliveries, 10);

    return { profile: dp, score };
  });

  scoredDrivers.sort((a, b) => b.score - a.score);
  const bestDriver = scoredDrivers[0].profile;

  shipment.driverId = bestDriver.userId._id;
  shipment.status = 'driver_requested';
  await shipment.save();

  return {
    shipment: await shipment.populate('driverId', 'name email phone avatar'),
    matchedDriver: bestDriver,
    matchScore: Math.round(scoredDrivers[0].score),
  };
};

export const getDriverRequests = async (driverId) => {
  const requests = await Shipment.find({ driverId, status: 'driver_requested' })
    .populate('supplierId', 'name email phone')
    .populate('consumerId', 'name email phone')
    .sort({ createdAt: -1 });

  return requests;
};

export const acceptShipment = async (shipmentId, driverId) => {
  const shipment = await Shipment.findOne({ _id: shipmentId, driverId });
  if (!shipment) {
    throw new ErrorResponse('Shipment request not found or unauthorized', 404);
  }

  if (shipment.status !== 'driver_requested') {
    throw new ErrorResponse(`Shipment cannot be accepted from status '${shipment.status}'`, 400);
  }

  shipment.status = 'accepted';
  await shipment.save();

  // Mark driver status as busy
  const profile = await DriverProfile.findOne({ userId: driverId });
  if (profile) {
    profile.availabilityStatus = 'busy';
    await profile.save();
  }

  return shipment;
};

export const rejectShipment = async (shipmentId, driverId) => {
  const shipment = await Shipment.findOne({ _id: shipmentId, driverId });
  if (!shipment) {
    throw new ErrorResponse('Shipment request not found or unauthorized', 404);
  }

  shipment.driverId = null;
  shipment.status = 'created';
  await shipment.save();

  return { message: 'Shipment request rejected' };
};

export const getDriverShipments = async (driverId, queryParams = {}) => {
  const { status, page = 1, limit = 10 } = queryParams;
  const query = { driverId };

  if (status) {
    query.status = status;
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Shipment.countDocuments(query);

  const shipments = await Shipment.find(query)
    .populate('supplierId', 'name email phone')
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

export const getDriverDashboardStats = async (driverId) => {
  const profile = await getOrCreateDriverProfile(driverId);
  const pendingRequestsCount = await Shipment.countDocuments({
    driverId,
    status: 'driver_requested',
  });
  const activeShipment = await Shipment.findOne({
    driverId,
    status: { $in: ['accepted', 'picked_up', 'in_transit', 'out_for_delivery'] },
  })
    .populate('supplierId', 'name email phone')
    .populate('consumerId', 'name email phone')
    .populate('currentCheckpointId');

  const completedCount = await Shipment.countDocuments({ driverId, status: 'delivered' });

  return {
    profile,
    pendingRequestsCount,
    activeShipment,
    completedCount,
  };
};
