import { Request, Response, NextFunction } from "express";
import auditLogService from "../../modules/audit-logs/audit-log.service";
import {
    AuditAction,
    AuditResource,
} from "../../modules/audit-logs/audit-log.model";

interface AuditLogData {
    action: AuditAction;
    resource: AuditResource;
    resourceId?: string;
    description: string;
    oldValues?: object;
    newValues?: object;
}

/**
 * Middleware to automatically log certain actions
 * Usage: Apply after route handler to capture response data
 */
export const auditLog = (
    action: AuditAction,
    resource: AuditResource,
    getDescription: (req: Request, res: Response) => string
) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        // Store original send function
        const originalSend = res.send;

        // Override send function to capture response
        res.send = function (data: any): Response {
            // Only log successful operations (2xx status codes)
            if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
                // Parse response data if it's JSON
                let responseData;
                try {
                    responseData =
                        typeof data === "string" ? JSON.parse(data) : data;
                } catch (e) {
                    responseData = data;
                }

                // Extract resource ID from params or response
                const resourceId =
                    req.params.id || responseData?.data?.id || req.body?.id;

                // Create audit log (don't await to avoid blocking response)
                auditLogService
                    .createLog({
                        userId: req.user.id,
                        action,
                        resource,
                        resourceId,
                        description: getDescription(req, res),
                        oldValues: req.body?._oldValues, // Can be set by controller
                        newValues: responseData?.data,
                        ipAddress: req.ip,
                        userAgent: req.get("user-agent"),
                        metadata: {
                            method: req.method,
                            path: req.path,
                            query: req.query,
                        },
                    })
                    .catch(error => {
                        console.error("Failed to create audit log:", error);
                    });
            }

            // Call original send function
            return originalSend.call(this, data);
        };

        next();
    };
};

/**
 * Helper to create description for common actions
 */
export const auditDescriptions = {
    create: (resource: string) => `Created ${resource}`,
    update: (resource: string) => `Updated ${resource}`,
    delete: (resource: string) => `Deleted ${resource}`,
    approve: (resource: string) => `Approved ${resource}`,
    reject: (resource: string) => `Rejected ${resource}`,
    disburse: () => "Disbursed loan",
    payment: () => "Recorded payment",
    login: () => "User logged in",
    logout: () => "User logged out",
    loginFailed: (email: string) => `Failed login attempt for ${email}`,
    passwordChange: () => "Changed password",
    passwordReset: () => "Reset password",
    export: (type: string) => `Exported ${type} report`,
    view: (resource: string) => `Viewed ${resource}`,
};

/**
 * Middleware to log authentication events
 */
export const auditAuthEvent = async (
    action: AuditAction,
    userId: string | undefined,
    email: string,
    req: Request,
    success: boolean
) => {
    try {
        if (success && userId) {
            await auditLogService.createLog({
                userId,
                action,
                resource: AuditResource.USER,
                description:
                    action === AuditAction.LOGIN
                        ? auditDescriptions.login()
                        : auditDescriptions.logout(),
                ipAddress: req.ip,
                userAgent: req.get("user-agent"),
                metadata: {
                    email,
                },
            });
        } else {
            // For failed logins, we need a system user or use a special handling
            // For now, we'll skip logging failed logins that don't have a userId
            console.log(`Failed login attempt for ${email} from ${req.ip}`);
        }
    } catch (error) {
        console.error("Failed to create auth audit log:", error);
    }
};

/**
 * Function to manually create audit log from anywhere in the code
 */
export const createAuditLog = async (data: {
    userId: string;
    action: AuditAction;
    resource: AuditResource;
    resourceId?: string;
    description: string;
    oldValues?: object;
    newValues?: object;
    metadata?: object;
    req?: Request;
}) => {
    try {
        await auditLogService.createLog({
            userId: data.userId,
            action: data.action,
            resource: data.resource,
            resourceId: data.resourceId,
            description: data.description,
            oldValues: data.oldValues,
            newValues: data.newValues,
            ipAddress: data.req?.ip,
            userAgent: data.req?.get("user-agent"),
            metadata: data.metadata,
        });
    } catch (error) {
        console.error("Failed to create audit log:", error);
    }
};
