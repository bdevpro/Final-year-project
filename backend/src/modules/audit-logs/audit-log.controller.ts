import { Request, Response } from "express";
import { validationResult } from "express-validator";
import auditLogService from "./audit-log.service";
import { AuditAction, AuditResource } from "./audit-log.model";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { ApiError } from "../../shared/utils/ApiError";

class AuditLogController {
    /**
     * Get all audit logs with filters
     */
    getAuditLogs = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const {
            userId,
            action,
            resource,
            resourceId,
            startDate,
            endDate,
            search,
            page,
            limit,
        } = req.query;

        const result = await auditLogService.getAuditLogs({
            userId: userId as string,
            action: action as AuditAction,
            resource: resource as AuditResource,
            resourceId: resourceId as string,
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined,
            search: search as string,
            page: page ? parseInt(page as string) : undefined,
            limit: limit ? parseInt(limit as string) : undefined,
        });

        res.status(200).json({
            status: "success",
            data: result,
        });
    });

    /**
     * Get audit log by ID
     */
    getAuditLogById = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;

        const auditLog = await auditLogService.getAuditLogById(id);

        if (!auditLog) {
            throw new ApiError(404, "Audit log not found");
        }

        res.status(200).json({
            status: "success",
            data: { auditLog },
        });
    });

    /**
     * Get resource audit trail
     */
    getResourceAuditTrail = asyncHandler(
        async (req: Request, res: Response) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                throw ApiError.badRequest(errors.array()[0].msg);
            }

            const { resource, resourceId } = req.params;
            const { page, limit } = req.query;

            const result = await auditLogService.getResourceAuditTrail(
                resource as AuditResource,
                resourceId,
                page ? parseInt(page as string) : undefined,
                limit ? parseInt(limit as string) : undefined
            );

            res.status(200).json({
                status: "success",
                data: result,
            });
        }
    );

    /**
     * Get user activity
     */
    getUserActivity = asyncHandler(async (req: Request, res: Response) => {
        const { userId } = req.params;
        const { days } = req.query;

        const logs = await auditLogService.getUserActivity(
            userId,
            days ? parseInt(days as string) : undefined
        );

        res.status(200).json({
            status: "success",
            data: { logs },
        });
    });

    /**
     * Get audit statistics
     */
    getAuditStats = asyncHandler(async (req: Request, res: Response) => {
        const { startDate, endDate } = req.query;

        const stats = await auditLogService.getAuditStats(
            startDate ? new Date(startDate as string) : undefined,
            endDate ? new Date(endDate as string) : undefined
        );

        res.status(200).json({
            status: "success",
            data: { stats },
        });
    });

    /**
     * Get recent activity
     */
    getRecentActivity = asyncHandler(async (req: Request, res: Response) => {
        const { limit } = req.query;

        const logs = await auditLogService.getRecentActivity(
            limit ? parseInt(limit as string) : undefined
        );

        res.status(200).json({
            status: "success",
            data: { logs },
        });
    });

    /**
     * Export audit logs
     */
    exportAuditLogs = asyncHandler(async (req: Request, res: Response) => {
        const { userId, action, resource, resourceId, startDate, endDate } =
            req.query;

        const logs = await auditLogService.exportLogs({
            userId: userId as string,
            action: action as AuditAction,
            resource: resource as AuditResource,
            resourceId: resourceId as string,
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined,
        });

        // Log the export action
        await auditLogService.createLog({
            userId: req.user!.id,
            action: AuditAction.EXPORT,
            resource: AuditResource.REPORT,
            description: `Exported ${logs.length} audit log records`,
            ipAddress: req.ip,
            userAgent: req.get("user-agent"),
            metadata: {
                filters: req.query,
                recordCount: logs.length,
            },
        });

        res.status(200).json({
            status: "success",
            data: { logs, count: logs.length },
        });
    });

    /**
     * Delete old logs (Admin only)
     */
    deleteOldLogs = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const { daysToKeep } = req.body;

        const deletedCount = await auditLogService.deleteOldLogs(daysToKeep);

        // Log the cleanup action
        await auditLogService.createLog({
            userId: req.user!.id,
            action: AuditAction.DELETE,
            resource: AuditResource.SYSTEM,
            description: `Deleted ${deletedCount} old audit log records (kept ${daysToKeep} days)`,
            ipAddress: req.ip,
            userAgent: req.get("user-agent"),
            metadata: {
                daysToKeep,
                deletedCount,
            },
        });

        res.status(200).json({
            status: "success",
            message: `Deleted ${deletedCount} old audit log records`,
            data: { deletedCount },
        });
    });
}

export default new AuditLogController();
