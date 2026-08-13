import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/env.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import shipmentRoutes from './routes/shipmentRoutes.js';
import driverRoutes from './routes/driverRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import checkpointRoutes from './routes/checkpointRoutes.js';
import consumerRoutes from './routes/consumerRoutes.js';

import notificationRoutes from './routes/notificationRoutes.js';
import deliveryRoutes from './routes/deliveryRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();

// CORS configuration
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Base Route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'IntelRoute API is running' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/supplier', shipmentRoutes);
app.use('/api', driverRoutes);
app.use('/api', locationRoutes);
app.use('/api', checkpointRoutes);
app.use('/api', consumerRoutes);
app.use('/api', notificationRoutes);
app.use('/api', deliveryRoutes);
app.use('/api', adminRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

export default app;
