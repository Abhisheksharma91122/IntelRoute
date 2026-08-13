import { Server } from 'socket.io';
import { config } from './env.js';

let io = null;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: config.clientUrl,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`Socket client connected: ${socket.id}`);

    // Join room for specific shipment real-time updates (Section 29)
    socket.on('join:shipment', (shipmentId) => {
      if (shipmentId) {
        socket.join(`shipment:${shipmentId}`);
        console.log(`Socket ${socket.id} joined room: shipment:${shipmentId}`);
      }
    });

    socket.on('leave:shipment', (shipmentId) => {
      if (shipmentId) {
        socket.leave(`shipment:${shipmentId}`);
        console.log(`Socket ${socket.id} left room: shipment:${shipmentId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    console.warn('Socket.io has not been initialized');
    return null;
  }
  return io;
};
