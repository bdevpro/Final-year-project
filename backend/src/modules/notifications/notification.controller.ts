import { Request, Response } from "express";
import { validationResult } from "express-validator";
import notificationService from "./notification.service";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { ApiError } from "../../shared/utils/ApiError";
import {
    NotificationType,
    NotificationCategory,
    NotificationStatus,
} from "./notification.model";

/**
 * @desc    Get user notifications
 * @route   GET /api/v1/notifications
 * @access  Private
 */
export const getUserNotifications = asyncHandler(
    async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const status = req.query.status as NotificationStatus;
        const category = req.query.category as NotificationCategory;
        const unreadOnly = req.query.unreadOnly === "true";

        const result = await notificationService.getUserNotifications(userId, {
            page,
            limit,
            status,
            category,
            unreadOnly,
        });

        res.status(200).json({
            success: true,
            data: result,
        });
    }
);

/**
 * @desc    Get notification by ID
 * @route   GET /api/v1/notifications/:id
 * @access  Private
 */
export const getNotificationById = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const userId = req.user!.id;
        const notificationId = req.params.id;

        const result = await notificationService.getUserNotifications(userId, {
            limit: 1,
        });

        const notification = result.notifications.find(
            n => n.id === notificationId
        );

        if (!notification) {
            throw ApiError.notFound("Notification not found");
        }

        res.status(200).json({
            success: true,
            data: notification,
        });
    }
);

/**
 * @desc    Create notification (Admin/System)
 * @route   POST /api/v1/notifications
 * @access  Private (Admin)
 */
export const createNotification = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const notification = await notificationService.createNotification(
            req.body
        );

        res.status(201).json({
            success: true,
            message: "Notification created and sent successfully",
            data: notification,
        });
    }
);

/**
 * @desc    Mark notification as read
 * @route   PATCH /api/v1/notifications/:id/read
 * @access  Private
 */
export const markNotificationAsRead = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const userId = req.user!.id;
        const notificationId = req.params.id;

        const success = await notificationService.markAsRead(
            notificationId,
            userId
        );

        if (!success) {
            throw ApiError.notFound("Notification not found");
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
        });
    }
);

/**
 * @desc    Mark all notifications as read
 * @route   PATCH /api/v1/notifications/read-all
 * @access  Private
 */
export const markAllAsRead = asyncHandler(
    async (req: Request, res: Response) => {
        const userId = req.user!.id;

        const count = await notificationService.markAllAsRead(userId);

        res.status(200).json({
            success: true,
            message: `${count} notification(s) marked as read`,
            data: { count },
        });
    }
);

/**
 * @desc    Get unread notification count
 * @route   GET /api/v1/notifications/unread/count
 * @access  Private
 */
export const getUnreadCount = asyncHandler(
    async (req: Request, res: Response) => {
        const userId = req.user!.id;

        const count = await notificationService.getUnreadCount(userId);

        res.status(200).json({
            success: true,
            data: { count },
        });
    }
);

/**
 * @desc    Delete notification
 * @route   DELETE /api/v1/notifications/:id
 * @access  Private
 */
export const deleteNotification = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const userId = req.user!.id;
        const notificationId = req.params.id;

        const success = await notificationService.deleteNotification(
            notificationId,
            userId
        );

        if (!success) {
            throw ApiError.notFound("Notification not found");
        }

        res.status(200).json({
            success: true,
            message: "Notification deleted successfully",
        });
    }
);

/**
 * @desc    Retry failed notification
 * @route   POST /api/v1/notifications/:id/retry
 * @access  Private (Admin)
 */
export const retryFailedNotification = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const notificationId = req.params.id;

        const success = await notificationService.retryFailedNotification(
            notificationId
        );

        if (!success) {
            throw ApiError.badRequest(
                "Notification not found or not in failed status"
            );
        }

        res.status(200).json({
            success: true,
            message: "Notification retry initiated",
        });
    }
);

/**
 * @desc    Send bulk notifications
 * @route   POST /api/v1/notifications/bulk
 * @access  Private (Admin)
 */
export const sendBulkNotifications = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const notifications = await notificationService.sendBulkNotifications(
            req.body.notifications
        );

        res.status(201).json({
            success: true,
            message: `${notifications.length} notification(s) created and being sent`,
            data: { count: notifications.length },
        });
    }
);

/**
 * @desc    Get notification statistics
 * @route   GET /api/v1/notifications/stats
 * @access  Private (Admin, Auditor)
 */
export const getNotificationStats = asyncHandler(
    async (req: Request, res: Response) => {
        const userId = req.query.userId as string | undefined;

        const stats = await notificationService.getNotificationStats(userId);

        res.status(200).json({
            success: true,
            data: stats,
        });
    }
);

/**
 * @desc    Cleanup old notifications
 * @route   DELETE /api/v1/notifications/cleanup
 * @access  Private (Admin)
 */
export const cleanupOldNotifications = asyncHandler(
    async (req: Request, res: Response) => {
        const daysOld = parseInt(req.query.daysOld as string) || 90;

        const count = await notificationService.cleanupOldNotifications(
            daysOld
        );

        res.status(200).json({
            success: true,
            message: `${count} old notification(s) deleted`,
            data: { count },
        });
    }
);
