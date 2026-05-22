import { body, param } from "express-validator";

export const createLoanValidation = [
    body("loanApplicationId")
        .isUUID()
        .withMessage("Valid loan application ID is required"),
    body("disbursementDate")
        .optional()
        .isISO8601()
        .withMessage("Valid disbursement date is required"),
    body("notes").optional().isString().withMessage("Notes must be a string"),
];

export const disburseLoanValidation = [
    param("id").isUUID().withMessage("Valid loan ID is required"),
    body("disbursedAmount")
        .isFloat({ min: 0 })
        .withMessage("Disbursed amount must be a positive number"),
    body("disbursementDate")
        .isISO8601()
        .withMessage("Valid disbursement date is required"),
    body("disbursementMethod")
        .isIn(["cash", "bank_transfer", "mobile_money", "cheque"])
        .withMessage("Valid disbursement method is required"),
    body("disbursementReference")
        .optional()
        .isString()
        .withMessage("Disbursement reference must be a string"),
    body("disbursementNotes")
        .optional()
        .isString()
        .withMessage("Disbursement notes must be a string"),
];

export const updateLoanStatusValidation = [
    param("id").isUUID().withMessage("Valid loan ID is required"),
    body("status")
        .isIn([
            "pending_disbursement",
            "active",
            "completed",
            "defaulted",
            "written_off",
        ])
        .withMessage("Valid status is required"),
    body("notes").optional().isString().withMessage("Notes must be a string"),
];

export const getLoanValidation = [
    param("id").isUUID().withMessage("Valid loan ID is required"),
];
