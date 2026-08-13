import { getIO } from '../config/socket.js';

export const emitLocationUpdate = (shipmentId, locationData) => {
  const io = getIO();
  if (io) {
    io.to(`shipment:${shipmentId}`).emit('driver:location-updated', locationData);
  }
};

export const emitCheckpointReached = (shipmentId, checkpointData) => {
  const io = getIO();
  if (io) {
    io.to(`shipment:${shipmentId}`).emit('checkpoint:reached', checkpointData);
  }
};

export const emitETAUpdate = (shipmentId, etaData) => {
  const io = getIO();
  if (io) {
    io.to(`shipment:${shipmentId}`).emit('shipment:eta-updated', etaData);
  }
};

export const emitDelayPredicted = (shipmentId, predictionData) => {
  const io = getIO();
  if (io) {
    io.to(`shipment:${shipmentId}`).emit('shipment:delay-predicted', predictionData);
  }
};

export const emitStatusUpdate = (shipmentId, statusData) => {
  const io = getIO();
  if (io) {
    io.to(`shipment:${shipmentId}`).emit('shipment:status-updated', statusData);
  }
};
