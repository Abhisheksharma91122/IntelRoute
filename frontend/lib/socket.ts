import { io, Socket } from 'socket.io-client';

const SOCKET_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace('/api', '');

export const socket: Socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
});

export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};

export const joinShipmentRoom = (shipmentId: string) => {
  connectSocket();
  socket.emit('join:shipment', shipmentId);
};

export const leaveShipmentRoom = (shipmentId: string) => {
  if (socket.connected) {
    socket.emit('leave:shipment', shipmentId);
  }
};
