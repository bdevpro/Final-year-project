import { Router } from "express";
import penaltyController from "./penalty.controller";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";
import {
    applyPenaltyValidation,
    calculatePenaltyValidation,
    waivePenaltyValidation,
    penaltyIdValidation,
    loanIdValidation,
    getPenaltiesValidation,
    statisticsValidation,
} from "./penalty.validation";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Calculate penalty (for preview/estimation)
router.post(
    "/calculate",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.FINANCE_OFFICER),
    calculatePenaltyValidation,
    penaltyController.calculatePenalty
);

// Apply penalty manually
router.post(
    "/apply",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    applyPenaltyValidation,
    penaltyController.applyPenalty
);

// Detect and apply overdue penalties (automated system task)
router.post(
    "/detect-overdue",
    authorize(UserRole.ADMIN),
    penaltyController.detectOverduePenalties
);

// Waive penalty
router.put(
    "/:penaltyId/waive",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    waivePenaltyValidation,
    penaltyController.waivePenalty
);

// Mark penalty as paid
router.put(
    "/:penaltyId/mark-paid",
    authorize(UserRole.ADMIN, UserRole.FINANCE_OFFICER),
    penaltyIdValidation,
    penaltyController.markPenaltyAsPaid
);

// Get all penalties with filters
router.get(
    "/",
    authorize(
        UserRole.ADMIN,
        UserRole.LOAN_OFFICER,
        UserRole.FINANCE_OFFICER,
        UserRole.AUDITOR,
        UserRole.ACCOUNTANT
    ),
    getPenaltiesValidation,
    penaltyController.getAllPenalties
);

// Get penalty statistics
router.get(
    "/statistics",
    authorize(
        UserRole.ADMIN,
        UserRole.LOAN_OFFICER,
        UserRole.AUDITOR,
        UserRole.ACCOUNTANT
    ),
    statisticsValidation,
    penaltyController.getPenaltyStatistics
);

// Get loans with pending penalties
router.get(
    "/pending-loans",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    penaltyController.getLoansWithPendingPenalties
);

// Get penalty by ID
router.get(
    "/:penaltyId",
    authorize(
        UserRole.ADMIN,
        UserRole.LOAN_OFFICER,
        UserRole.FINANCE_OFFICER,
        UserRole.AUDITOR,
        UserRole.ACCOUNTANT
    ),
    penaltyIdValidation,
    penaltyController.getPenaltyById
);

// Get penalties by loan
router.get(
    "/loan/:loanId",
    authorize(
        UserRole.ADMIN,
        UserRole.LOAN_OFFICER,
        UserRole.FINANCE_OFFICER,
        UserRole.AUDITOR,
        UserRole.ACCOUNTANT,
        UserRole.BORROWER
    ),
    loanIdValidation,
    penaltyController.getPenaltiesByLoan
);

export default router;
