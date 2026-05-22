import { Router } from "express";
import {
    recordPayment,
    getPayment,
    getAllPayments,
    getPaymentsByLoan,
    getPaymentsByBorrower,
    verifyPayment,
    reversePayment,
    getPaymentStatistics,
    recordBulkPayments,
    getPaymentReceipt,
    checkOverpayment,
    getLoanPaymentHistory,
} from "./payment.controller";
import {
    recordPaymentValidation,
    verifyPaymentValidation,
    reversePaymentValidation,
    getPaymentValidation,
    bulkPaymentValidation,
    checkOverpaymentValidation,
} from "./payment.validation";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Record payment (ADMIN, LOAN_OFFICER, ACCOUNTANT)
router.post(
    "/",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    recordPaymentValidation,
    recordPayment
);

// Record bulk payments (ADMIN, ACCOUNTANT only)
router.post(
    "/bulk",
    authorize(UserRole.ADMIN, UserRole.ACCOUNTANT),
    bulkPaymentValidation,
    recordBulkPayments
);

// Check overpayment (ADMIN, LOAN_OFFICER, ACCOUNTANT)
router.post(
    "/check-overpayment",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    checkOverpaymentValidation,
    checkOverpayment
);

// Verify payment (ADMIN, ACCOUNTANT only)
router.post(
    "/:id/verify",
    authorize(UserRole.ADMIN, UserRole.ACCOUNTANT),
    verifyPaymentValidation,
    verifyPayment
);

// Reverse payment (ADMIN only)
router.post(
    "/:id/reverse",
    authorize(UserRole.ADMIN),
    reversePaymentValidation,
    reversePayment
);

// Get payment statistics (ADMIN, LOAN_OFFICER, ACCOUNTANT)
router.get(
    "/statistics",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getPaymentStatistics
);

// Get all payments (ADMIN, LOAN_OFFICER, ACCOUNTANT)
router.get(
    "/",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getAllPayments
);

// Get payments by loan
router.get(
    "/loan/:loanId",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getPaymentsByLoan
);

// Get loan payment history with summary
router.get(
    "/loan/:loanId/history",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getLoanPaymentHistory
);

// Get payments by borrower
router.get(
    "/borrower/:borrowerId",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getPaymentsByBorrower
);

// Get payment receipt
router.get(
    "/:id/receipt",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getPaymentReceipt
);

// Get single payment
router.get("/:id", getPaymentValidation, getPayment);

export default router;
