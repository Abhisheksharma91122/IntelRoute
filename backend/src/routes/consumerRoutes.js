import express from 'express';
import {
  getConsumerDashboard,
  getConsumerShipments,
  getConsumerShipmentTrack,
  getPublicTracking,
} from '../controllers/consumerController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Public Tracking (no authentication required)
router.get('/public/track/:trackingNumber', getPublicTracking);

// Consumer Protected Routes
router.get('/consumer/dashboard', protect, authorize('consumer'), getConsumerDashboard);
router.get('/consumer/shipments', protect, authorize('consumer'), getConsumerShipments);
router.get(
  '/consumer/shipments/:id/track',
  protect,
  authorize('consumer'),
  getConsumerShipmentTrack
);

export default router;
