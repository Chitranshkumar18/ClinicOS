
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Notification from "../models/Notification.js";

// Get My Notifications
const getMyNotifications = asyncHandler(async (req, res) => {
    const notifications = await Notification.find({
        recipientId: req.user.userId,
        recipientRole: req.user.role
    })
        .sort({ createdAt: -1 })
        .limit(50);

    res.status(200).json(
        new ApiResponse(
            200,
            notifications,
            "Notifications fetched successfully"
        )
    );
});

// Get Unread Notification Count
const getUnreadCount = asyncHandler(async (req, res) => {
    const unreadCount = await Notification.countDocuments({
        recipientId: req.user.userId,
        recipientRole: req.user.role,
        isRead: false
    });

    res.status(200).json(
        new ApiResponse(
            200,
            { unreadCount },
            "Unread notification count fetched successfully"
        )
    );
});

// Mark Single Notification as Read
const markNotificationAsRead = asyncHandler(async (req, res) => {
    const notification = await Notification.findOneAndUpdate(
        {
            _id: req.params.notificationId,
            recipientId: req.user.userId,
            recipientRole: req.user.role
        },
        {
            $set: {
                isRead: true,
                readAt: new Date()
            }
        },
        { new: true }
    );

    if (!notification) {
        throw new ApiError(404, "Notification not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            notification,
            "Notification marked as read"
        )
    );
});

// Mark All Notifications as Read
const markAllNotificationsAsRead = asyncHandler(async (req, res) => {
    await Notification.updateMany(
        {
            recipientId: req.user.userId,
            recipientRole: req.user.role,
            isRead: false
        },
        {
            $set: {
                isRead: true,
                readAt: new Date()
            }
        }
    );

    res.status(200).json(
        new ApiResponse(
            200,
            null,
            "All notifications marked as read"
        )
    );
});

// Delete Single Notification
const deleteNotification = asyncHandler(async (req, res) => {
    const notification = await Notification.findOneAndDelete({
        _id: req.params.notificationId,
        recipientId: req.user.userId,
        recipientRole: req.user.role
    });

    if (!notification) {
        throw new ApiError(404, "Notification not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Notification deleted successfully"
        )
    );
});

// Delete All My Notifications
const deleteAllNotifications = asyncHandler(async (req, res) => {
    await Notification.deleteMany({
        recipientId: req.user.userId,
        recipientRole: req.user.role
    });

    res.status(200).json(
        new ApiResponse(
            200,
            null,
            "All notifications deleted successfully"
        )
    );
});

export {
    getMyNotifications,
    getUnreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    deleteAllNotifications
};
