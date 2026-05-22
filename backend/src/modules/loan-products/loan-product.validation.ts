import { body, param } from "express-validator";
import {
    InterestType,
    RepaymentFrequency,
} from "../../shared/constants/status";

export const createLoanProductValidation = [
    body("name").trim().notEmpty().withMessage("Product name is required"),
    body("minAmount")
        .isFloat({ min: 0 })
        .withMessage("Minimum amount must be a positive number"),
    body("maxAmount")
        .isFloat({ min: 0 })
        .withMessage("Maximum amount must be a positive number")
        .custom((value, { req }) => {
            if (parseFloat(value) <= parseFloat(req.body.minAmount)) {
                throw new Error(
                    "Maximum amount must be greater than minimum amount"
                );
            }
            return true;
        }),
    body("interestRate")
        .isFloat({ min: 0, max: 100 })
        .withMessage("Interest rate must be between 0 and 100"),
    body("interestType")
        .isIn(Object.values(InterestType))
        .withMessage("Invalid interest type"),
    body("tenureMin")
        .isInt({ min: 1 })
        .withMessage("Minimum tenure must be at least 1 month"),
    body("tenureMax")
        .isInt({ min: 1 })
        .withMessage("Maximum tenure must be at least 1 month")
        .custom((value, { req }) => {
            if (parseInt(value) < parseInt(req.body.tenureMin)) {
                throw new Error(
                    "Maximum tenure must be greater than or equal to minimum tenure"
                );
            }
            return true;
        }),
    body("repaymentFrequency")
        .isIn(Object.values(RepaymentFrequency))
        .withMessage("Invalid repayment frequency"),
    body("penaltyRate")
        .optional()
        .isFloat({ min: 0 })
        .withMessage("Penalty rate must be a positive number"),
    body("processingFee")
        .optional()
        .isFloat({ min: 0 })
        .withMessage("Processing fee must be a positive number"),
];

export const updateLoanProductValidation = [
    param("id").isUUID().withMessage("Invalid product ID"),
    body("name")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Product name cannot be empty"),
    body("minAmount")
        .optional()
        .isFloat({ min: 0 })
        .withMessage("Minimum amount must be a positive number"),
    body("maxAmount")
        .optional()
        .isFloat({ min: 0 })
        .withMessage("Maximum amount must be a positive number"),
    body("interestRate")
        .optional()
        .isFloat({ min: 0, max: 100 })
        .withMessage("Interest rate must be between 0 and 100"),
    body("interestType")
        .optional()
        .isIn(Object.values(InterestType))
        .withMessage("Invalid interest type"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
];

export const productIdValidation = [
    param("id").isUUID().withMessage("Invalid product ID"),
];
