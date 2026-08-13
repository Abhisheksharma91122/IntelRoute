import express from 'express';
import {
  getAdminDashboardStats,
  getAnalyticsReports,
  getAllUsers,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/admin/dashboard', getAdminDashboardStats);
router.get('/admin/analytics', getAnalyticsReports);
router.get('/admin/users', getAllUsers);

export default router;
