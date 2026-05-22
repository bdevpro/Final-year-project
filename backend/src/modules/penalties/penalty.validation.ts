import { body, param, query } from "express-validator";
import { PenaltyType, PenaltyStatus } from "./penalty.model";

export const applyPenaltyValidation = [
    body("loanId")
        .notEmpty()
        .withMessage("Loan ID is required")
        .isUUID()
        .withMessage("Invalid loan ID format"),

    body("amount")
        .notEmpty()
        .withMessage("Penalty amount is required")
        .isFloat({ min: 0.01 })
        .withMessage("Penalty amount must be greater than 0"),

    body("penaltyType")
        .notEmpty()
        .withMessage("Penalty type is required")
        .isIn(Object.values(PenaltyType))
        .withMessage("Invalid penalty type"),

    body("reason")
        .notEmpty()
        .withMessage("Reason is required")
        .isLength({ min: 10, max: 500 })
        .withMessage("Reason must be between 10 and 500 characters"),

    body("daysOverdue")
        .optional()
        .isInt({ min: 0 })
        .withMessage("Days overdue must be a non-negative integer"),

    body("repaymentScheduleId")
        .optional()
        .isUUID()
        .withMessage("Invalid repayment schedule ID format"),
];

export const calculatePenaltyValidation = [
    body("loanId")
        .notEmpty()
        .withMessage("Loan ID is required")
        .isUUID()
        .withMessage("Invalid loan ID format"),

    body("daysOverdue")
        .notEmpty()
        .withMessage("Days overdue is required")
        .isInt({ min: 1 })
        .withMessage("Days overdue must be at least 1"),

    body("repaymentScheduleId")
        .optional()
        .isUUID()
        .withMessage("Invalid repayment schedule ID format"),
];

export const waivePenaltyValidation = [
    param("penaltyId")
        .notEmpty()
        .withMessage("Penalty ID is required")
        .isUUID()
        .withMessage("Invalid penalty ID format"),

    body("reason")
        .notEmpty()
        .withMessage("Waiver reason is required")
        .isLength({ min: 10, max: 500 })
        .withMessage("Waiver reason must be between 10 and 500 characters"),
];

export const penaltyIdValidation = [
    param("penaltyId")
        .notEmpty()
        .withMessage("Penalty ID is required")
        .isUUID()
        .withMessage("Invalid penalty ID format"),
];

export const loanIdValidation = [
    param("loanId")
        .notEmpty()
        .withMessage("Loan ID is required")
        .isUUID()
        .withMessage("Invalid loan ID format"),
];

export const getPenaltiesValidation = [
    query("loanId").optional().isUUID().withMessage("Invalid loan ID format"),

    query("status")
        .optional()
        .isIn(Object.values(PenaltyStatus))
        .withMessage("Invalid penalty status"),

    query("penaltyType")
        .optional()
        .isIn(Object.values(PenaltyType))
        .withMessage("Invalid penalty type"),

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

export const statisticsValidation = [
    query("startDate")
        .optional()
        .isISO8601()
        .withMessage("Invalid start date format"),

    query("endDate")
        .optional()
        .isISO8601()
        .withMessage("Invalid end date format"),
];
