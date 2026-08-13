import express from 'express';
import {
  getDriverProfile,
  updateDriverProfile,
  updateAvailability,
  getAvailableDrivers,
  assignDriver,
  autoMatchDriver,
  getDriverDashboard,
  getDriverRequests,
  acceptShipment,
  rejectShipment,
  getDriverShipments,
} from '../controllers/driverController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Driver Protected Routes
router.use(protect);

// Driver endpoints (role: driver)
router.get('/driver/profile', authorize('driver'), getDriverProfile);
router.patch('/driver/profile', authorize('driver'), updateDriverProfile);
router.patch('/driver/availability', authorize('driver'), updateAvailability);
router.get('/driver/dashboard', authorize('driver'), getDriverDashboard);
router.get('/driver/requests', authorize('driver'), getDriverRequests);
router.get('/driver/shipments', authorize('driver'), getDriverShipments);
router.post('/driver/shipments/:id/accept', authorize('driver'), acceptShipment);
router.post('/driver/shipments/:id/reject', authorize('driver'), rejectShipment);

// Supplier Driver Assignment Endpoints (role: supplier)
router.get('/supplier/drivers/available', authorize('supplier'), getAvailableDrivers);
router.post('/shipments/:id/assign-driver', authorize('supplier'), assignDriver);
router.post('/shipments/:id/auto-match-driver', authorize('supplier'), autoMatchDriver);

export default router;
