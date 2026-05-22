import { Router } from "express";
import {
    createLoan,
    disburseLoan,
    getLoan,
    getAllLoans,
    getLoansByBorrower,
    updateLoanStatus,
    getOverdueLoans,
    getLoanStatistics,
} from "./loan.controller";
import {
    createLoanValidation,
    disburseLoanValidation,
    updateLoanStatusValidation,
    getLoanValidation,
} from "./loan.validation";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Create loan from approved application (ADMIN, LOAN_OFFICER only)
router.post(
    "/",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    createLoanValidation,
    createLoan
);

// Disburse loan (ADMIN, LOAN_OFFICER only)
router.post(
    "/:id/disburse",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    disburseLoanValidation,
    disburseLoan
);

// Update loan status (ADMIN, LOAN_OFFICER only)
router.patch(
    "/:id/status",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    updateLoanStatusValidation,
    updateLoanStatus
);

// Get loan statistics (ADMIN, LOAN_OFFICER, ACCOUNTANT)
router.get(
    "/statistics",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getLoanStatistics
);

// Get overdue loans (ADMIN, LOAN_OFFICER, ACCOUNTANT)
router.get(
    "/overdue",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getOverdueLoans
);

// Get all loans (ADMIN, LOAN_OFFICER, ACCOUNTANT)
router.get(
    "/",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getAllLoans
);

// Get loans by borrower
router.get(
    "/borrower/:borrowerId",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getLoansByBorrower
);

// Get single loan
router.get("/:id", getLoanValidation, getLoan);

export default router;
