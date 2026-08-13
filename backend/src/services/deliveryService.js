import { DeliveryProof } from '../models/DeliveryProof.js';
import { Shipment } from '../models/Shipment.js';
import { DriverProfile } from '../models/DriverProfile.js';
import { ErrorResponse } from '../middleware/errorMiddleware.js';
import { createNotification } from './notificationService.js';
import { emitStatusUpdate } from './socketService.js';

export const submitDeliveryProof = async (driverId, shipmentId, proofData) => {
  const { receiverName, imageUrl = '', signatureUrl = '' } = proofData;

  if (!receiverName) {
    throw new ErrorResponse('Receiver name is required for delivery proof', 400);
  }

  const shipment = await Shipment.findOne({ _id: shipmentId, driverId });
  if (!shipment) {
    throw new ErrorResponse('Shipment not found or driver unauthorized', 404);
  }

  if (shipment.status === 'delivered') {
    throw new ErrorResponse('Shipment is already delivered', 400);
  }

  const deliveryProof = await DeliveryProof.create({
    shipmentId: shipment._id,
    driverId,
    receiverName,
    imageUrl:
      imageUrl ||
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop',
    signatureUrl:
      signatureUrl ||
      'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&auto=format&fit=crop',
    receiverConfirmation: true,
    deliveredAt: new Date(),
  });

  // Mark shipment as DELIVERED
  shipment.status = 'delivered';
  shipment.actualDeliveryTime = new Date();
  await shipment.save();

  // Reset driver availability status back to 'available'
  const profile = await DriverProfile.findOne({ userId: driverId });
  if (profile) {
    profile.availabilityStatus = 'available';
    profile.totalDeliveries += 1;
    await profile.save();
  }

  // Broadcast real-time status update
  emitStatusUpdate(shipment._id, {
    shipmentId: shipment._id,
    status: 'delivered',
    deliveredAt: shipment.actualDeliveryTime,
  });

  // Send notifications to Supplier and Consumer
  const notificationTitle = `Delivery Completed: ${shipment.trackingNumber}`;
  const notificationMessage = `Parcel was successfully delivered to ${receiverName}.`;

  if (shipment.supplierId) {
    await createNotification({
      userId: shipment.supplierId,
      type: 'delivered',
      title: notificationTitle,
      message: notificationMessage,
      shipmentId: shipment._id,
    });
  }

  if (shipment.consumerId) {
    await createNotification({
      userId: shipment.consumerId,
      type: 'delivered',
      title: notificationTitle,
      message: notificationMessage,
      shipmentId: shipment._id,
    });
  }

  return {
    shipment,
    deliveryProof,
  };
};

export const getDeliveryProof = async (shipmentId) => {
  const proof = await DeliveryProof.findOne({ shipmentId });
  if (!proof) {
    throw new ErrorResponse('No delivery proof found for this shipment', 404);
  }
  return proof;
};
