import { body, param, query } from "express-validator";
import { AuditAction, AuditResource } from "./audit-log.model";

export const auditLogIdValidation = [
    param("id").isUUID().withMessage("Invalid audit log ID"),
];

export const resourceAuditTrailValidation = [
    param("resource")
        .isIn(Object.values(AuditResource))
        .withMessage("Invalid resource type"),
    param("resourceId").isUUID().withMessage("Invalid resource ID"),
];

export const userActivityValidation = [
    param("userId").isUUID().withMessage("Invalid user ID"),
    query("days")
        .optional()
        .isInt({ min: 1, max: 365 })
        .withMessage("Days must be between 1 and 365"),
];

export const getAuditLogsValidation = [
    query("userId").optional().isUUID().withMessage("Invalid user ID"),
    query("action")
        .optional()
        .isIn(Object.values(AuditAction))
        .withMessage("Invalid action type"),
    query("resource")
        .optional()
        .isIn(Object.values(AuditResource))
        .withMessage("Invalid resource type"),
    query("resourceId").optional().isUUID().withMessage("Invalid resource ID"),
    query("startDate")
        .optional()
        .isISO8601()
        .withMessage("Invalid start date format"),
    query("endDate")
        .optional()
        .isISO8601()
        .withMessage("Invalid end date format"),
    query("page")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Page must be a positive integer"),
    query("limit")
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage("Limit must be between 1 and 100"),
];

export const deleteOldLogsValidation = [
    body("daysToKeep")
        .isInt({ min: 30, max: 3650 })
        .withMessage("Days to keep must be between 30 and 3650 (10 years)"),
];

export const auditStatsValidation = [
    query("startDate")
        .optional()
        .isISO8601()
        .withMessage("Invalid start date format"),
    query("endDate")
        .optional()
        .isISO8601()
        .withMessage("Invalid end date format"),
];
