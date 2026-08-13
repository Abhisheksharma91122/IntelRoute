import express from 'express';
import { submitDeliveryProof, getDeliveryProof } from '../controllers/deliveryController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post(
  '/driver/shipments/:id/delivery-proof',
  protect,
  authorize('driver'),
  submitDeliveryProof
);
router.get('/shipments/:id/delivery-proof', protect, getDeliveryProof);

export default router;
