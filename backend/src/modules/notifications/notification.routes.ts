import { Router } from "express";
import {
    getUserNotifications,
    getNotificationById,
    createNotification,
    markNotificationAsRead,
    markAllAsRead,
    getUnreadCount,
    deleteNotification,
    retryFailedNotification,
    sendBulkNotifications,
    getNotificationStats,
    cleanupOldNotifications,
} from "./notification.controller";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";
import {
    notificationIdValidation,
    createNotificationValidation,
    bulkNotificationsValidation,
} from "./notification.validation";

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/notifications
 * @desc    Get user notifications
 * @access  Private (All authenticated users)
 */
router.get("/", getUserNotifications);

/**
 * @route   GET /api/v1/notifications/unread/count
 * @desc    Get unread notification count
 * @access  Private (All authenticated users)
 */
router.get("/unread/count", getUnreadCount);

/**
 * @route   GET /api/v1/notifications/stats
 * @desc    Get notification statistics
 * @access  Private (Admin, Auditor)
 */
router.get(
    "/stats",
    authorize(UserRole.ADMIN, UserRole.AUDITOR),
    getNotificationStats
);

/**
 * @route   POST /api/v1/notifications
 * @desc    Create and send notification
 * @access  Private (Admin)
 */
router.post(
    "/",
    authorize(UserRole.ADMIN),
    createNotificationValidation,
    createNotification
);

/**
 * @route   POST /api/v1/notifications/bulk
 * @desc    Send bulk notifications
 * @access  Private (Admin)
 */
router.post(
    "/bulk",
    authorize(UserRole.ADMIN),
    bulkNotificationsValidation,
    sendBulkNotifications
);

/**
 * @route   PATCH /api/v1/notifications/read-all
 * @desc    Mark all notifications as read
 * @access  Private (All authenticated users)
 */
router.patch("/read-all", markAllAsRead);

/**
 * @route   DELETE /api/v1/notifications/cleanup
 * @desc    Cleanup old notifications
 * @access  Private (Admin)
 */
router.delete("/cleanup", authorize(UserRole.ADMIN), cleanupOldNotifications);

/**
 * @route   GET /api/v1/notifications/:id
 * @desc    Get notification by ID
 * @access  Private (All authenticated users)
 */
router.get("/:id", notificationIdValidation, getNotificationById);

/**
 * @route   PATCH /api/v1/notifications/:id/read
 * @desc    Mark notification as read
 * @access  Private (All authenticated users)
 */
router.patch("/:id/read", notificationIdValidation, markNotificationAsRead);

/**
 * @route   POST /api/v1/notifications/:id/retry
 * @desc    Retry failed notification
 * @access  Private (Admin)
 */
router.post(
    "/:id/retry",
    authorize(UserRole.ADMIN),
    notificationIdValidation,
    retryFailedNotification
);

/**
 * @route   DELETE /api/v1/notifications/:id
 * @desc    Delete notification
 * @access  Private (All authenticated users)
 */
router.delete("/:id", notificationIdValidation, deleteNotification);

export default router;
