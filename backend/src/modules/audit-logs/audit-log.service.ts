import { Op } from "sequelize";
import sequelize from "../../shared/database/connection";
import AuditLog, { AuditAction, AuditResource } from "./audit-log.model";
import User from "../auth/user.model";

interface CreateAuditLogInput {
    userId: string;
    action: AuditAction;
    resource: AuditResource;
    resourceId?: string;
    description: string;
    oldValues?: object;
    newValues?: object;
    ipAddress?: string;
    userAgent?: string;
    metadata?: object;
}

interface GetAuditLogsOptions {
    userId?: string;
    action?: AuditAction;
    resource?: AuditResource;
    resourceId?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
    page?: number;
    limit?: number;
}

class AuditLogService {
    /**
     * Create audit log entry
     */
    async createLog(data: CreateAuditLogInput): Promise<AuditLog> {
        return await AuditLog.create(data);
    }

    /**
     * Get audit logs with filters and pagination
     */
    async getAuditLogs(options: GetAuditLogsOptions) {
        const page = options.page || 1;
        const limit = options.limit || 50;
        const offset = (page - 1) * limit;

        const where: any = {};

        if (options.userId) {
            where.userId = options.userId;
        }

        if (options.action) {
            where.action = options.action;
        }

        if (options.resource) {
            where.resource = options.resource;
        }

        if (options.resourceId) {
            where.resourceId = options.resourceId;
        }

        if (options.startDate || options.endDate) {
            where.createdAt = {};
            if (options.startDate) {
                where.createdAt[Op.gte] = options.startDate;
            }
            if (options.endDate) {
                where.createdAt[Op.lte] = options.endDate;
            }
        }

        if (options.search) {
            where.description = {
                [Op.like]: `%${options.search}%`,
            };
        }

        const { count, rows } = await AuditLog.findAndCountAll({
            where,
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: [
                        "id",
                        "firstName",
                        "lastName",
                        "email",
                        "role",
                    ],
                },
            ],
            order: [["createdAt", "DESC"]],
            limit,
            offset,
        });

        return {
            logs: rows,
            pagination: {
                total: count,
                page,
                pages: Math.ceil(count / limit),
                limit,
            },
        };
    }

    /**
     * Get audit log by ID
     */
    async getAuditLogById(id: string): Promise<AuditLog | null> {
        return await AuditLog.findByPk(id, {
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: [
                        "id",
                        "firstName",
                        "lastName",
                        "email",
                        "role",
                    ],
                },
            ],
        });
    }

    /**
     * Get audit logs for a specific resource
     */
    async getResourceAuditTrail(
        resource: AuditResource,
        resourceId: string,
        page: number = 1,
        limit: number = 20
    ) {
        const offset = (page - 1) * limit;

        const { count, rows } = await AuditLog.findAndCountAll({
            where: {
                resource,
                resourceId,
            },
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: [
                        "id",
                        "firstName",
                        "lastName",
                        "email",
                        "role",
                    ],
                },
            ],
            order: [["createdAt", "DESC"]],
            limit,
            offset,
        });

        return {
            logs: rows,
            pagination: {
                total: count,
                page,
                pages: Math.ceil(count / limit),
                limit,
            },
        };
    }

    /**
     * Get user activity logs
     */
    async getUserActivity(userId: string, days: number = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const logs = await AuditLog.findAll({
            where: {
                userId,
                createdAt: {
                    [Op.gte]: startDate,
                },
            },
            order: [["createdAt", "DESC"]],
            limit: 100,
        });

        return logs;
    }

    /**
     * Get audit statistics
     */
    async getAuditStats(startDate?: Date, endDate?: Date) {
        const where: any = {};

        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) {
                where.createdAt[Op.gte] = startDate;
            }
            if (endDate) {
                where.createdAt[Op.lte] = endDate;
            }
        }

        // Total logs
        const totalLogs = await AuditLog.count({ where });

        // Logs by action
        const logsByAction = await AuditLog.findAll({
            where,
            attributes: [
                "action",
                [sequelize.fn("COUNT", sequelize.col("id")), "count"],
            ],
            group: ["action"],
            raw: true,
        });

        // Logs by resource
        const logsByResource = await AuditLog.findAll({
            where,
            attributes: [
                "resource",
                [sequelize.fn("COUNT", sequelize.col("id")), "count"],
            ],
            group: ["resource"],
            raw: true,
        });

        // Top users by activity
        const topUsers = await AuditLog.findAll({
            where,
            attributes: [
                "userId",
                [sequelize.fn("COUNT", sequelize.col("id")), "count"],
            ],
            group: ["userId"],
            order: [[sequelize.fn("COUNT", sequelize.col("id")), "DESC"]],
            limit: 10,
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: ["firstName", "lastName", "email", "role"],
                },
            ],
        });

        // Failed login attempts
        const failedLogins = await AuditLog.count({
            where: {
                ...where,
                action: AuditAction.LOGIN_FAILED,
            },
        });

        return {
            totalLogs,
            logsByAction,
            logsByResource,
            topUsers,
            failedLogins,
        };
    }

    /**
     * Get recent activity
     */
    async getRecentActivity(limit: number = 20) {
        return await AuditLog.findAll({
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: [
                        "id",
                        "firstName",
                        "lastName",
                        "email",
                        "role",
                    ],
                },
            ],
            order: [["createdAt", "DESC"]],
            limit,
        });
    }

    /**
     * Delete old audit logs (for maintenance)
     */
    async deleteOldLogs(daysToKeep: number = 365): Promise<number> {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

        const deleted = await AuditLog.destroy({
            where: {
                createdAt: {
                    [Op.lt]: cutoffDate,
                },
            },
        });

        return deleted;
    }

    /**
     * Export audit logs (for compliance)
     */
    async exportLogs(options: GetAuditLogsOptions) {
        const where: any = {};

        if (options.userId) {
            where.userId = options.userId;
        }

        if (options.action) {
            where.action = options.action;
        }

        if (options.resource) {
            where.resource = options.resource;
        }

        if (options.startDate || options.endDate) {
            where.createdAt = {};
            if (options.startDate) {
                where.createdAt[Op.gte] = options.startDate;
            }
            if (options.endDate) {
                where.createdAt[Op.lte] = options.endDate;
            }
        }

        return await AuditLog.findAll({
            where,
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: [
                        "id",
                        "firstName",
                        "lastName",
                        "email",
                        "role",
                    ],
                },
            ],
            order: [["createdAt", "DESC"]],
        });
    }
}

export default new AuditLogService();
