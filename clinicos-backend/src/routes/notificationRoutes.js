import { Router } from "express";

import {
    getMyNotifications,
    getUnreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    deleteAllNotifications
} from "../controllers/notificationController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

router.use(authMiddleware);

// Get all notifications
router.get("/", getMyNotifications);

// Get unread notification count
router.get("/unread-count", getUnreadCount);

// Mark all notifications as read
router.patch("/read-all", markAllNotificationsAsRead);

// Mark one notification as read
router.patch("/:notificationId/read", markNotificationAsRead);

// Delete one notification
router.delete("/:notificationId", deleteNotification);

// Delete all notifications
router.delete("/", deleteAllNotifications);

export default router;