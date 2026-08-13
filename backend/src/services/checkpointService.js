import { Checkpoint } from '../models/Checkpoint.js';
import { Shipment } from '../models/Shipment.js';
import { ErrorResponse } from '../middleware/errorMiddleware.js';
import { predictShipmentDelay } from './geminiService.js';

export const getShipmentCheckpoints = async (shipmentId) => {
  const checkpoints = await Checkpoint.find({ shipmentId }).sort({ sequence: 1 });
  return checkpoints;
};

export const arriveCheckpoint = async (checkpointId, driverId) => {
  const checkpoint = await Checkpoint.findById(checkpointId);
  if (!checkpoint) {
    throw new ErrorResponse('Checkpoint not found', 404);
  }

  const shipment = await Shipment.findOne({ _id: checkpoint.shipmentId, driverId });
  if (!shipment) {
    throw new ErrorResponse('Shipment not found or driver unauthorized', 404);
  }

  // Set previous current checkpoint to completed
  await Checkpoint.updateMany(
    { shipmentId: shipment._id, status: 'current' },
    { status: 'completed' }
  );

  checkpoint.status = 'current';
  checkpoint.actualArrival = new Date();
  await checkpoint.save();

  shipment.currentCheckpointId = checkpoint._id;
  await shipment.save();

  // Trigger Gemini AI delay prediction on checkpoint arrival
  await predictShipmentDelay(shipment._id, { checkpointDelayMinutes: 10 });

  return checkpoint;
};

export const completeCheckpoint = async (checkpointId, driverId) => {
  const checkpoint = await Checkpoint.findById(checkpointId);
  if (!checkpoint) {
    throw new ErrorResponse('Checkpoint not found', 404);
  }

  const shipment = await Shipment.findOne({ _id: checkpoint.shipmentId, driverId });
  if (!shipment) {
    throw new ErrorResponse('Shipment not found or driver unauthorized', 404);
  }

  checkpoint.status = 'completed';
  if (!checkpoint.actualArrival) {
    checkpoint.actualArrival = new Date();
  }
  await checkpoint.save();

  // If this was destination checkpoint, mark shipment as delivered!
  if (checkpoint.type === 'destination') {
    shipment.status = 'delivered';
    shipment.actualDeliveryTime = new Date();
    await shipment.save();
  }

  return checkpoint;
};
