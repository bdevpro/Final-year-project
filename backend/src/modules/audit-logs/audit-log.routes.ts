import { Router } from "express";
import auditLogController from "./audit-log.controller";
import {
    auditLogIdValidation,
    resourceAuditTrailValidation,
    userActivityValidation,
    getAuditLogsValidation,
    deleteOldLogsValidation,
    auditStatsValidation,
} from "./audit-log.validation";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";

const router = Router();

// All routes require authentication and Admin or Auditor role
router.use(authenticate);
router.use(authorize(UserRole.ADMIN, UserRole.AUDITOR));

/**
 * @route   GET /api/v1/audit-logs
 * @desc    Get all audit logs with filters
 * @access  Admin, Auditor
 */
router.get("/", getAuditLogsValidation, auditLogController.getAuditLogs);

/**
 * @route   GET /api/v1/audit-logs/recent
 * @desc    Get recent activity
 * @access  Admin, Auditor
 */
router.get("/recent", auditLogController.getRecentActivity);

/**
 * @route   GET /api/v1/audit-logs/stats
 * @desc    Get audit statistics
 * @access  Admin, Auditor
 */
router.get("/stats", auditStatsValidation, auditLogController.getAuditStats);

/**
 * @route   GET /api/v1/audit-logs/export
 * @desc    Export audit logs
 * @access  Admin, Auditor
 */
router.get(
    "/export",
    getAuditLogsValidation,
    auditLogController.exportAuditLogs
);

/**
 * @route   GET /api/v1/audit-logs/resource/:resource/:resourceId
 * @desc    Get audit trail for a specific resource
 * @access  Admin, Auditor
 */
router.get(
    "/resource/:resource/:resourceId",
    resourceAuditTrailValidation,
    auditLogController.getResourceAuditTrail
);

/**
 * @route   GET /api/v1/audit-logs/user/:userId
 * @desc    Get user activity logs
 * @access  Admin, Auditor
 */
router.get(
    "/user/:userId",
    userActivityValidation,
    auditLogController.getUserActivity
);

/**
 * @route   GET /api/v1/audit-logs/:id
 * @desc    Get audit log by ID
 * @access  Admin, Auditor
 */
router.get("/:id", auditLogIdValidation, auditLogController.getAuditLogById);

/**
 * @route   DELETE /api/v1/audit-logs/cleanup
 * @desc    Delete old audit logs
 * @access  Admin only
 */
router.delete(
    "/cleanup",
    authorize(UserRole.ADMIN),
    deleteOldLogsValidation,
    auditLogController.deleteOldLogs
);

export default router;
