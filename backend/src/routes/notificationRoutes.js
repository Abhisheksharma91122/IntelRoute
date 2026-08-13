import express from 'express';
import {
  getUserNotifications,
  markNotificationAsRead,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/notifications', protect, getUserNotifications);
router.patch('/notifications/:id/read', protect, markNotificationAsRead);

export default router;
