import { body, param, query } from "express-validator";

export const recordPaymentValidation = [
    body("loanId").isUUID().withMessage("Valid loan ID is required"),
    body("amount")
        .isFloat({ min: 0.01 })
        .withMessage("Amount must be greater than zero"),
    body("paymentMethod")
        .isIn(["cash", "bank_transfer", "mobile_money", "cheque", "card"])
        .withMessage("Valid payment method is required"),
    body("paymentDate")
        .isISO8601()
        .withMessage("Valid payment date is required"),
    body("transactionReference")
        .optional()
        .isString()
        .withMessage("Transaction reference must be a string"),
    body("notes").optional().isString().withMessage("Notes must be a string"),
];

export const verifyPaymentValidation = [
    param("id").isUUID().withMessage("Valid payment ID is required"),
];

export const reversePaymentValidation = [
    param("id").isUUID().withMessage("Valid payment ID is required"),
    body("reason")
        .notEmpty()
        .withMessage("Reason for reversal is required")
        .isString()
        .withMessage("Reason must be a string"),
];

export const getPaymentValidation = [
    param("id").isUUID().withMessage("Valid payment ID is required"),
];

export const bulkPaymentValidation = [
    body("payments")
        .isArray({ min: 1 })
        .withMessage("Payments array is required and must not be empty"),
    body("payments.*.loanId")
        .isUUID()
        .withMessage("Valid loan ID is required for each payment"),
    body("payments.*.amount")
        .isFloat({ min: 0.01 })
        .withMessage("Amount must be greater than zero for each payment"),
    body("payments.*.paymentMethod")
        .isIn(["cash", "bank_transfer", "mobile_money", "cheque", "card"])
        .withMessage("Valid payment method is required for each payment"),
    body("payments.*.paymentDate")
        .isISO8601()
        .withMessage("Valid payment date is required for each payment"),
];

export const checkOverpaymentValidation = [
    body("loanId").isUUID().withMessage("Valid loan ID is required"),
    body("amount")
        .isFloat({ min: 0.01 })
        .withMessage("Amount must be greater than zero"),
];
