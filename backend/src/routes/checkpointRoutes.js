import express from 'express';
import {
  getShipmentCheckpoints,
  arriveCheckpoint,
  completeCheckpoint,
} from '../controllers/checkpointController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/shipments/:id/checkpoints', protect, getShipmentCheckpoints);
router.post('/checkpoints/:id/arrive', protect, authorize('driver'), arriveCheckpoint);
router.post('/checkpoints/:id/complete', protect, authorize('driver'), completeCheckpoint);

export default router;
