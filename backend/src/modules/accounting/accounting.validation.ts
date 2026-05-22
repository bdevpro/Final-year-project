import { body, param, query } from "express-validator";
import { AccountType, AccountCategory } from "./chart-of-account.model";
import { TransactionType, EntryType } from "./ledger-entry.model";

export const createChartOfAccountValidation = [
    body("accountCode")
        .notEmpty()
        .withMessage("Account code is required")
        .isLength({ min: 3, max: 20 })
        .withMessage("Account code must be between 3 and 20 characters"),

    body("accountName")
        .notEmpty()
        .withMessage("Account name is required")
        .isLength({ min: 3, max: 100 })
        .withMessage("Account name must be between 3 and 100 characters"),

    body("accountType")
        .notEmpty()
        .withMessage("Account type is required")
        .isIn(Object.values(AccountType))
        .withMessage("Invalid account type"),

    body("accountCategory")
        .notEmpty()
        .withMessage("Account category is required")
        .isIn(Object.values(AccountCategory))
        .withMessage("Invalid account category"),

    body("parentAccountId")
        .optional()
        .isUUID()
        .withMessage("Invalid parent account ID format"),

    body("description")
        .optional()
        .isLength({ max: 500 })
        .withMessage("Description must not exceed 500 characters"),
];

export const updateChartOfAccountValidation = [
    param("accountId")
        .notEmpty()
        .withMessage("Account ID is required")
        .isUUID()
        .withMessage("Invalid account ID format"),

    body("accountName")
        .optional()
        .isLength({ min: 3, max: 100 })
        .withMessage("Account name must be between 3 and 100 characters"),

    body("description")
        .optional()
        .isLength({ max: 500 })
        .withMessage("Description must not exceed 500 characters"),

    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
];

export const getLedgerEntriesValidation = [
    query("accountId")
        .optional()
        .isUUID()
        .withMessage("Invalid account ID format"),

    query("transactionType")
        .optional()
        .isIn(Object.values(TransactionType))
        .withMessage("Invalid transaction type"),

    query("entryType")
        .optional()
        .isIn(Object.values(EntryType))
        .withMessage("Invalid entry type"),

    query("referenceType")
        .optional()
        .isString()
        .withMessage("Reference type must be a string"),

    query("referenceId")
        .optional()
        .isUUID()
        .withMessage("Invalid reference ID format"),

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

export const accountIdValidation = [
    param("accountId")
        .notEmpty()
        .withMessage("Account ID is required")
        .isUUID()
        .withMessage("Invalid account ID format"),
];

export const transactionIdValidation = [
    param("transactionId")
        .notEmpty()
        .withMessage("Transaction ID is required")
        .isUUID()
        .withMessage("Invalid transaction ID format"),
];

export const financialSummaryValidation = [
    query("startDate")
        .optional()
        .isISO8601()
        .withMessage("Invalid start date format"),

    query("endDate")
        .optional()
        .isISO8601()
        .withMessage("Invalid end date format"),
];
