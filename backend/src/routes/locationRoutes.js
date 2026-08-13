import express from 'express';
import {
  updateLocation,
  getShipmentLocation,
  getLocationHistory,
} from '../controllers/locationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/locations', protect, authorize('driver'), updateLocation);
router.post('/driver/location', protect, authorize('driver'), updateLocation);

router.get('/shipments/:id/location', protect, getShipmentLocation);
router.get('/shipments/:id/location-history', protect, getLocationHistory);

export default router;
