import { body, param } from "express-validator";
import { BorrowerStatus } from "../../shared/constants/status";

export const createBorrowerValidation = [
    body("firstName").trim().notEmpty().withMessage("First name is required"),
    body("middleName").optional().trim(),
    body("lastName").trim().notEmpty().withMessage("Last name is required"),
    body("phone")
        .trim()
        .notEmpty()
        .withMessage("Phone number is required")
        .isMobilePhone("any")
        .withMessage("Invalid phone number"),
    body("nationalId").trim().notEmpty().withMessage("National ID is required"),
    body("email").optional().isEmail().withMessage("Invalid email address"),
    body("address").optional().trim(),
    body("employmentStatus").optional().trim(),
    body("monthlyIncome")
        .optional()
        .isFloat({ min: 0 })
        .withMessage("Monthly income must be a positive number"),
];

export const updateBorrowerValidation = [
    param("id").isUUID().withMessage("Invalid borrower ID"),
    body("firstName")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("First name cannot be empty"),
    body("middleName").optional().trim(),
    body("lastName")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Last name cannot be empty"),
    body("phone")
        .optional()
        .isMobilePhone("any")
        .withMessage("Invalid phone number"),
    body("email").optional().isEmail().withMessage("Invalid email address"),
    body("status")
        .optional()
        .isIn(Object.values(BorrowerStatus))
        .withMessage("Invalid status"),
    body("riskScore")
        .optional()
        .isInt({ min: 0, max: 100 })
        .withMessage("Risk score must be between 0 and 100"),
];

export const borrowerIdValidation = [
    param("id").isUUID().withMessage("Invalid borrower ID"),
];
