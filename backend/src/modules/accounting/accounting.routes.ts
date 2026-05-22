import { Router } from "express";
import accountingController from "./accounting.controller";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";
import {
    createChartOfAccountValidation,
    updateChartOfAccountValidation,
    getLedgerEntriesValidation,
    accountIdValidation,
    transactionIdValidation,
    financialSummaryValidation,
} from "./accounting.validation";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Initialize default chart of accounts (Admin only)
router.post(
    "/chart-of-accounts/initialize",
    authorize(UserRole.ADMIN),
    accountingController.initializeChartOfAccounts
);

// Create chart of account (Admin only)
router.post(
    "/chart-of-accounts",
    authorize(UserRole.ADMIN),
    createChartOfAccountValidation,
    accountingController.createChartOfAccount
);

// Get all chart of accounts
router.get(
    "/chart-of-accounts",
    authorize(
        UserRole.ADMIN,
        UserRole.FINANCE_OFFICER,
        UserRole.ACCOUNTANT,
        UserRole.AUDITOR
    ),
    accountingController.getAllChartOfAccounts
);

// Get chart of account by ID
router.get(
    "/chart-of-accounts/:accountId",
    authorize(
        UserRole.ADMIN,
        UserRole.FINANCE_OFFICER,
        UserRole.ACCOUNTANT,
        UserRole.AUDITOR
    ),
    accountIdValidation,
    accountingController.getChartOfAccountById
);

// Update chart of account (Admin only)
router.put(
    "/chart-of-accounts/:accountId",
    authorize(UserRole.ADMIN),
    updateChartOfAccountValidation,
    accountingController.updateChartOfAccount
);

// Get ledger entries (with filters)
router.get(
    "/ledger-entries",
    authorize(
        UserRole.ADMIN,
        UserRole.FINANCE_OFFICER,
        UserRole.ACCOUNTANT,
        UserRole.AUDITOR
    ),
    getLedgerEntriesValidation,
    accountingController.getLedgerEntries
);

// Get account balance
router.get(
    "/account-balance/:accountId",
    authorize(
        UserRole.ADMIN,
        UserRole.FINANCE_OFFICER,
        UserRole.ACCOUNTANT,
        UserRole.AUDITOR
    ),
    accountIdValidation,
    accountingController.getAccountBalance
);

// Get trial balance
router.get(
    "/trial-balance",
    authorize(
        UserRole.ADMIN,
        UserRole.FINANCE_OFFICER,
        UserRole.ACCOUNTANT,
        UserRole.AUDITOR
    ),
    accountingController.getTrialBalance
);

// Get financial summary
router.get(
    "/financial-summary",
    authorize(
        UserRole.ADMIN,
        UserRole.FINANCE_OFFICER,
        UserRole.ACCOUNTANT,
        UserRole.AUDITOR
    ),
    financialSummaryValidation,
    accountingController.getFinancialSummary
);

// Verify double-entry balance
router.get(
    "/verify-balance/:transactionId",
    authorize(UserRole.ADMIN, UserRole.ACCOUNTANT, UserRole.AUDITOR),
    transactionIdValidation,
    accountingController.verifyDoubleEntryBalance
);

export default router;
