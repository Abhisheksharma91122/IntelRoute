import express from 'express';
import {
  createShipment,
  getSupplierShipments,
  getShipmentById,
  updateShipment,
  cancelShipment,
  getSupplierDashboardStats,
} from '../controllers/shipmentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Supplier-only routes
router.use(protect);
router.use(authorize('supplier'));

router.get('/dashboard', getSupplierDashboardStats);
router.route('/shipments').get(getSupplierShipments).post(createShipment);
router.route('/shipments/:id').get(getShipmentById).patch(updateShipment).delete(cancelShipment);

export default router;
