import http from 'http';
import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import { config } from './src/config/env.js';
import { initSocket } from './src/config/socket.js';

// Connect to MongoDB
connectDB();

const PORT = config.port;
const server = http.createServer(app);

// Initialize Socket.IO WebSocket server
initSocket(server);

server.listen(PORT, () => {
  console.log(`Server running in ${config.nodeEnv} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});
