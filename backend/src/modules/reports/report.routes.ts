import { Router } from "express";
import {
    getPortfolioReport,
    getRepaymentPerformanceReport,
    getDefaultRateReport,
    getRevenueReport,
    getCashFlowReport,
    getDashboardSummary,
} from "./report.controller";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";
import { dateRangeValidation } from "./report.validation";

const router = Router();

// All report routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/reports/portfolio
 * @desc    Get portfolio overview report
 * @access  Admin, Loan Officer, Accountant, Auditor
 */
router.get(
    "/portfolio",
    authorize(
        UserRole.ADMIN,
        UserRole.LOAN_OFFICER,
        UserRole.ACCOUNTANT,
        UserRole.AUDITOR
    ),
    dateRangeValidation,
    getPortfolioReport
);

/**
 * @route   GET /api/v1/reports/repayment-performance
 * @desc    Get repayment performance report
 * @access  Admin, Loan Officer, Accountant, Auditor
 */
router.get(
    "/repayment-performance",
    authorize(
        UserRole.ADMIN,
        UserRole.LOAN_OFFICER,
        UserRole.ACCOUNTANT,
        UserRole.AUDITOR
    ),
    dateRangeValidation,
    getRepaymentPerformanceReport
);

/**
 * @route   GET /api/v1/reports/default-rate
 * @desc    Get default rate report
 * @access  Admin, Loan Officer, Accountant, Auditor
 */
router.get(
    "/default-rate",
    authorize(
        UserRole.ADMIN,
        UserRole.LOAN_OFFICER,
        UserRole.ACCOUNTANT,
        UserRole.AUDITOR
    ),
    dateRangeValidation,
    getDefaultRateReport
);

/**
 * @route   GET /api/v1/reports/revenue
 * @desc    Get revenue report
 * @access  Admin, Accountant, Auditor
 */
router.get(
    "/revenue",
    authorize(UserRole.ADMIN, UserRole.ACCOUNTANT, UserRole.AUDITOR),
    dateRangeValidation,
    getRevenueReport
);

/**
 * @route   GET /api/v1/reports/cash-flow
 * @desc    Get cash flow report
 * @access  Admin, Accountant, Auditor
 */
router.get(
    "/cash-flow",
    authorize(UserRole.ADMIN, UserRole.ACCOUNTANT, UserRole.AUDITOR),
    dateRangeValidation,
    getCashFlowReport
);

/**
 * @route   GET /api/v1/reports/dashboard
 * @desc    Get comprehensive dashboard summary
 * @access  Admin, Loan Officer, Accountant, Auditor
 */
router.get(
    "/dashboard",
    authorize(
        UserRole.ADMIN,
        UserRole.LOAN_OFFICER,
        UserRole.ACCOUNTANT,
        UserRole.AUDITOR
    ),
    dateRangeValidation,
    getDashboardSummary
);

export default router;
