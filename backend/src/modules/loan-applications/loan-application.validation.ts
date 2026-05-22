import { body, param } from "express-validator";

export const createApplicationValidation = [
    body("borrowerId").isUUID().withMessage("Invalid borrower ID"),
    body("loanProductId").isUUID().withMessage("Invalid loan product ID"),
    body("requestedAmount")
        .isFloat({ min: 0 })
        .withMessage("Requested amount must be a positive number"),
    body("tenure")
        .isInt({ min: 1 })
        .withMessage("Tenure must be at least 1 month"),
    body("purpose").optional().trim(),
];

export const reviewApplicationValidation = [
    param("id").isUUID().withMessage("Invalid application ID"),
    body("action")
        .isIn(["approve", "reject"])
        .withMessage("Action must be either approve or reject"),
    body("reviewNotes").optional().trim(),
];

export const applicationIdValidation = [
    param("id").isUUID().withMessage("Invalid application ID"),
];
