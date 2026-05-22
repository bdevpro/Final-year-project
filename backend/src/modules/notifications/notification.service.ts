import Notification, {
    NotificationType,
    NotificationCategory,
    NotificationStatus,
} from "./notification.model";
import User from "../auth/user.model";
import emailService from "../../shared/services/email.service";
import { Op } from "sequelize";

class NotificationService {
    /**
     * Create and send notification
     */
    async createNotification(data: {
        userId: string;
        type: NotificationType;
        category: NotificationCategory;
        subject: string;
        message: string;
        metadata?: object;
    }): Promise<Notification> {
        // Create notification record
        const notification = await Notification.create({
            ...data,
            status: NotificationStatus.PENDING,
        });

        // Send notification based on type
        await this.sendNotification(notification);

        return notification;
    }

    /**
     * Send notification via appropriate channel
     */
    async sendNotification(notification: Notification): Promise<void> {
        try {
            const user = await User.findByPk(notification.userId);
            if (!user) {
                throw new Error("User not found");
            }

            let success = false;

            switch (notification.type) {
                case NotificationType.EMAIL:
                    success = await this.sendEmailNotification(
                        notification,
                        user
                    );
                    break;

                case NotificationType.SMS:
                    success = await this.sendSMSNotification(
                        notification,
                        user
                    );
                    break;

                case NotificationType.IN_APP:
                    // In-app notifications are just stored in DB
                    success = true;
                    break;

                default:
                    console.warn(
                        `Unsupported notification type: ${notification.type}`
                    );
            }

            // Update notification status
            if (success) {
                notification.status = NotificationStatus.SENT;
                notification.sentAt = new Date();
            } else {
                notification.status = NotificationStatus.FAILED;
                notification.failureReason = "Failed to send notification";
            }

            await notification.save();
        } catch (error: any) {
            notification.status = NotificationStatus.FAILED;
            notification.failureReason = error.message;
            await notification.save();
            console.error("Notification send error:", error);
        }
    }

    /**
     * Send email notification
     */
    private async sendEmailNotification(
        notification: Notification,
        user: User
    ): Promise<boolean> {
        const emailTemplate = emailService.getEmailTemplate(
            notification.category,
            {
                ...notification.metadata,
                borrowerName: user.fullName,
            }
        );

        return await emailService.sendEmail({
            to: user.email,
            subject: emailTemplate.subject,
            html: emailTemplate.html,
        });
    }

    /**
     * Send SMS notification
     */
    private async sendSMSNotification(
        notification: Notification,
        user: User
    ): Promise<boolean> {
        if (!user.phone) {
            return false;
        }

        return await emailService.sendSMS({
            to: user.phone,
            message: notification.message,
        });
    }

    /**
     * Get user notifications
     */
    async getUserNotifications(
        userId: string,
        options: {
            page?: number;
            limit?: number;
            status?: NotificationStatus;
            category?: NotificationCategory;
            unreadOnly?: boolean;
        } = {}
    ) {
        const page = options.page || 1;
        const limit = options.limit || 20;
        const offset = (page - 1) * limit;

        const where: any = { userId };

        if (options.status) {
            where.status = options.status;
        }

        if (options.category) {
            where.category = options.category;
        }

        if (options.unreadOnly) {
            where.status = NotificationStatus.PENDING;
        }

        const { count, rows } = await Notification.findAndCountAll({
            where,
            order: [["createdAt", "DESC"]],
            limit,
            offset,
        });

        return {
            notifications: rows,
            pagination: {
                total: count,
                page,
                pages: Math.ceil(count / limit),
                limit,
            },
        };
    }

    /**
     * Mark notification as read
     */
    async markAsRead(notificationId: string, userId: string): Promise<boolean> {
        const notification = await Notification.findOne({
            where: { id: notificationId, userId },
        });

        if (!notification) {
            return false;
        }

        await notification.markAsRead();
        return true;
    }

    /**
     * Mark all notifications as read
     */
    async markAllAsRead(userId: string): Promise<number> {
        const [affectedCount] = await Notification.update(
            {
                status: NotificationStatus.READ,
                readAt: new Date(),
            },
            {
                where: {
                    userId,
                    status: NotificationStatus.PENDING,
                },
            }
        );

        return affectedCount;
    }

    /**
     * Get unread count
     */
    async getUnreadCount(userId: string): Promise<number> {
        const count = await Notification.count({
            where: {
                userId,
                status: NotificationStatus.PENDING,
            },
        });

        return typeof count === "number" ? count : 0;
    }

    /**
     * Delete notification
     */
    async deleteNotification(
        notificationId: string,
        userId: string
    ): Promise<boolean> {
        const deleted = await Notification.destroy({
            where: { id: notificationId, userId },
        });

        return deleted > 0;
    }

    /**
     * Retry failed notification
     */
    async retryFailedNotification(notificationId: string): Promise<boolean> {
        const notification = await Notification.findByPk(notificationId);

        if (
            !notification ||
            notification.status !== NotificationStatus.FAILED
        ) {
            return false;
        }

        notification.status = NotificationStatus.PENDING;
        notification.failureReason = undefined;
        await notification.save();

        try {
            await this.sendNotification(notification);
            // Reload to get updated status - status could now be SENT, READ, or FAILED
            const updatedNotification = await Notification.findByPk(
                notificationId
            );
            return (
                updatedNotification?.status === NotificationStatus.SENT ||
                updatedNotification?.status === NotificationStatus.READ
            );
        } catch (error) {
            return false;
        }
    }

    /**
     * Send bulk notifications
     */
    async sendBulkNotifications(
        notifications: Array<{
            userId: string;
            type: NotificationType;
            category: NotificationCategory;
            subject: string;
            message: string;
            metadata?: object;
        }>
    ): Promise<Notification[]> {
        const createdNotifications = await Notification.bulkCreate(
            notifications.map(n => ({
                ...n,
                status: NotificationStatus.PENDING,
            }))
        );

        // Send notifications asynchronously
        createdNotifications.forEach(notification => {
            this.sendNotification(notification).catch(error => {
                console.error(
                    `Failed to send notification ${notification.id}:`,
                    error
                );
            });
        });

        return createdNotifications;
    }

    /**
     * Get notification statistics
     */
    async getNotificationStats(userId?: string) {
        const where: any = userId ? { userId } : {};

        const [total, sent, failed, unread] = await Promise.all([
            Notification.count({ where }),
            Notification.count({
                where: { ...where, status: NotificationStatus.SENT },
            }),
            Notification.count({
                where: { ...where, status: NotificationStatus.FAILED },
            }),
            Notification.count({ where: { ...where, readAt: null } }),
        ]);

        // Stats by category
        const categoryStats = await Notification.findAll({
            where,
            attributes: [
                "category",
                [Notification.sequelize!.fn("COUNT", "*"), "count"],
            ],
            group: ["category"],
            raw: true,
        });

        return {
            total,
            sent,
            failed,
            unread,
            successRate: total > 0 ? ((sent / total) * 100).toFixed(2) : "0",
            byCategory: categoryStats,
        };
    }

    /**
     * Clean up old notifications
     */
    async cleanupOldNotifications(daysOld: number = 90): Promise<number> {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);

        const deleted = await Notification.destroy({
            where: {
                createdAt: {
                    [Op.lt]: cutoffDate,
                },
                status: {
                    [Op.in]: [NotificationStatus.SENT, NotificationStatus.READ],
                },
            },
        });

        return deleted;
    }
}

export default new NotificationService();
