import { body, param, query } from "express-validator";

export const createDisbursementValidation = [
    body("loanId").isUUID().withMessage("Valid loan ID is required"),
    body("amount")
        .isFloat({ min: 0.01 })
        .withMessage("Amount must be greater than 0"),
    body("disbursementDate")
        .isISO8601()
        .withMessage("Valid disbursement date is required"),
    body("disbursementMethod")
        .isIn(["cash", "bank_transfer", "mobile_money", "cheque"])
        .withMessage("Invalid disbursement method"),
    body("bankName")
        .optional()
        .isString()
        .withMessage("Bank name must be a string"),
    body("accountNumber")
        .optional()
        .isString()
        .withMessage("Account number must be a string"),
    body("mobileMoneyProvider")
        .optional()
        .isString()
        .withMessage("Mobile money provider must be a string"),
    body("mobileMoneyNumber")
        .optional()
        .isString()
        .withMessage("Mobile money number must be a string"),
    body("chequeNumber")
        .optional()
        .isString()
        .withMessage("Cheque number must be a string"),
    body("notes").optional().isString().withMessage("Notes must be a string"),
];

export const approveDisbursementValidation = [
    param("id").isUUID().withMessage("Valid disbursement ID is required"),
];

export const completeDisbursementValidation = [
    param("id").isUUID().withMessage("Valid disbursement ID is required"),
    body("disbursementMethod")
        .isIn(["cash", "bank_transfer", "mobile_money", "cheque"])
        .withMessage("Invalid disbursement method"),
    body("bankName")
        .optional()
        .isString()
        .withMessage("Bank name must be a string"),
    body("accountNumber")
        .optional()
        .isString()
        .withMessage("Account number must be a string"),
    body("mobileMoneyProvider")
        .optional()
        .isString()
        .withMessage("Mobile money provider must be a string"),
    body("mobileMoneyNumber")
        .optional()
        .isString()
        .withMessage("Mobile money number must be a string"),
    body("chequeNumber")
        .optional()
        .isString()
        .withMessage("Cheque number must be a string"),
    body("notes").optional().isString().withMessage("Notes must be a string"),
];

export const failDisbursementValidation = [
    param("id").isUUID().withMessage("Valid disbursement ID is required"),
    body("failureReason")
        .notEmpty()
        .withMessage("Failure reason is required")
        .isString()
        .withMessage("Failure reason must be a string"),
];

export const cancelDisbursementValidation = [
    param("id").isUUID().withMessage("Valid disbursement ID is required"),
    body("reason")
        .notEmpty()
        .withMessage("Cancellation reason is required")
        .isString()
        .withMessage("Reason must be a string"),
];

export const getDisbursementsValidation = [
    query("status")
        .optional()
        .isIn(["pending", "approved", "completed", "failed", "cancelled"])
        .withMessage("Invalid status"),
    query("loanId")
        .optional()
        .isUUID()
        .withMessage("Valid loan ID is required"),
    query("page")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Page must be a positive integer"),
    query("limit")
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage("Limit must be between 1 and 100"),
];

export const getDisbursementByIdValidation = [
    param("id").isUUID().withMessage("Valid disbursement ID is required"),
];

export const getDisbursementByLoanIdValidation = [
    param("loanId").isUUID().withMessage("Valid loan ID is required"),
];
