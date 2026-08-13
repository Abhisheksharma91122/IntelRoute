import { Notification } from '../models/Notification.js';
import { ErrorResponse } from '../middleware/errorMiddleware.js';

export const createNotification = async ({ userId, type, title, message, shipmentId = null }) => {
  if (!userId || !type || !title || !message) {
    return null;
  }

  const notification = await Notification.create({
    userId,
    type,
    title,
    message,
    shipmentId,
  });

  return notification;
};

export const getUserNotifications = async (userId) => {
  const notifications = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(30);

  const unreadCount = await Notification.countDocuments({ userId, isRead: false });

  return {
    notifications,
    unreadCount,
  };
};

export const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOne({ _id: notificationId, userId });
  if (!notification) {
    throw new ErrorResponse('Notification not found', 404);
  }

  notification.isRead = true;
  await notification.save();

  return notification;
};
