import { body, query } from "express-validator";

// Date range validation
export const dateRangeValidation = [
    query("startDate")
        .optional()
        .isISO8601()
        .withMessage("Start date must be a valid ISO 8601 date")
        .toDate(),
    query("endDate")
        .optional()
        .isISO8601()
        .withMessage("End date must be a valid ISO 8601 date")
        .toDate()
        .custom((endDate, { req }) => {
            if (req.query && req.query.startDate && endDate) {
                const startDate = new Date(req.query.startDate as string);
                if (endDate < startDate) {
                    throw new Error("End date must be after start date");
                }
            }
            return true;
        }),
];

// Report type validation
export const reportTypeValidation = [
    query("reportType")
        .optional()
        .isIn([
            "portfolio",
            "repayment",
            "default",
            "revenue",
            "cashflow",
            "dashboard",
        ])
        .withMessage(
            "Report type must be one of: portfolio, repayment, default, revenue, cashflow, dashboard"
        ),
];

// Export format validation
export const exportFormatValidation = [
    query("format")
        .optional()
        .isIn(["json", "pdf", "excel", "csv"])
        .withMessage("Export format must be one of: json, pdf, excel, csv"),
];

// Product ID validation for product-specific reports
export const productIdValidation = [
    query("productId")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Product ID must be a positive integer")
        .toInt(),
];

// Loan ID validation for loan-specific reports
export const loanIdValidation = [
    query("loanId")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Loan ID must be a positive integer")
        .toInt(),
];

// Borrower ID validation for borrower-specific reports
export const borrowerIdValidation = [
    query("borrowerId")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Borrower ID must be a positive integer")
        .toInt(),
];

// Combined validation for all report endpoints
export const getReportValidation = [
    ...dateRangeValidation,
    ...reportTypeValidation,
    ...exportFormatValidation,
    ...productIdValidation,
    ...loanIdValidation,
    ...borrowerIdValidation,
];
