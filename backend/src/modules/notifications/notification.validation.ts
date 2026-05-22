import { body, param } from "express-validator";

// Notification ID validation
export const notificationIdValidation = [
    param("id").isUUID().withMessage("Valid notification ID is required"),
];

// Create notification validation
export const createNotificationValidation = [
    body("userId").isUUID().withMessage("Valid user ID is required"),
    body("type")
        .isIn(["email", "sms", "push", "in_app"])
        .withMessage("Type must be: email, sms, push, or in_app"),
    body("category")
        .isIn([
            "loan_application",
            "loan_approval",
            "loan_disbursement",
            "payment_due",
            "payment_received",
            "payment_overdue",
            "penalty_applied",
            "loan_completed",
            "loan_defaulted",
            "system",
        ])
        .withMessage("Invalid notification category"),
    body("subject")
        .notEmpty()
        .withMessage("Subject is required")
        .isLength({ max: 255 })
        .withMessage("Subject must not exceed 255 characters"),
    body("message").notEmpty().withMessage("Message is required"),
    body("metadata")
        .optional()
        .isObject()
        .withMessage("Metadata must be an object"),
];

// Bulk notifications validation
export const bulkNotificationsValidation = [
    body("notifications")
        .isArray({ min: 1 })
        .withMessage("Notifications array is required and must not be empty"),
    body("notifications.*.userId")
        .isUUID()
        .withMessage("Valid user ID is required for each notification"),
    body("notifications.*.type")
        .isIn(["email", "sms", "push", "in_app"])
        .withMessage("Type must be: email, sms, push, or in_app"),
    body("notifications.*.category")
        .isIn([
            "loan_application",
            "loan_approval",
            "loan_disbursement",
            "payment_due",
            "payment_received",
            "payment_overdue",
            "penalty_applied",
            "loan_completed",
            "loan_defaulted",
            "system",
        ])
        .withMessage("Invalid notification category"),
    body("notifications.*.subject")
        .notEmpty()
        .withMessage("Subject is required"),
    body("notifications.*.message")
        .notEmpty()
        .withMessage("Message is required"),
];
