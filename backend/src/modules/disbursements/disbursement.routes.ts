import { Router } from "express";
import disbursementController from "./disbursement.controller";
import {
    createDisbursementValidation,
    approveDisbursementValidation,
    completeDisbursementValidation,
    failDisbursementValidation,
    cancelDisbursementValidation,
    getDisbursementsValidation,
    getDisbursementByIdValidation,
    getDisbursementByLoanIdValidation,
} from "./disbursement.validation";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/disbursements
 * @desc    Create a new disbursement request
 * @access  Finance Officer, Admin
 */
router.post(
    "/",
    authorize(UserRole.ADMIN, UserRole.FINANCE_OFFICER),
    createDisbursementValidation,
    disbursementController.createDisbursement
);

/**
 * @route   PUT /api/disbursements/:id/approve
 * @desc    Approve a disbursement request
 * @access  Finance Officer, Admin
 */
router.put(
    "/:id/approve",
    authorize(UserRole.ADMIN, UserRole.FINANCE_OFFICER),
    approveDisbursementValidation,
    disbursementController.approveDisbursement
);

/**
 * @route   PUT /api/disbursements/:id/complete
 * @desc    Complete a disbursement (actual money transfer)
 * @access  Finance Officer, Admin
 */
router.put(
    "/:id/complete",
    authorize(UserRole.ADMIN, UserRole.FINANCE_OFFICER),
    completeDisbursementValidation,
    disbursementController.completeDisbursement
);

/**
 * @route   PUT /api/disbursements/:id/fail
 * @desc    Mark a disbursement as failed
 * @access  Finance Officer, Admin
 */
router.put(
    "/:id/fail",
    authorize(UserRole.ADMIN, UserRole.FINANCE_OFFICER),
    failDisbursementValidation,
    disbursementController.failDisbursement
);

/**
 * @route   PUT /api/disbursements/:id/cancel
 * @desc    Cancel a disbursement request
 * @access  Finance Officer, Admin
 */
router.put(
    "/:id/cancel",
    authorize(UserRole.ADMIN, UserRole.FINANCE_OFFICER),
    cancelDisbursementValidation,
    disbursementController.cancelDisbursement
);

/**
 * @route   GET /api/disbursements
 * @desc    Get all disbursements with filters
 * @access  Finance Officer, Admin, Loan Officer
 */
router.get(
    "/",
    authorize(UserRole.ADMIN, UserRole.FINANCE_OFFICER, UserRole.LOAN_OFFICER),
    getDisbursementsValidation,
    disbursementController.getAllDisbursements
);

/**
 * @route   GET /api/disbursements/stats
 * @desc    Get disbursement statistics
 * @access  Finance Officer, Admin
 */
router.get(
    "/stats",
    authorize(UserRole.ADMIN, UserRole.FINANCE_OFFICER),
    disbursementController.getDisbursementStats
);

/**
 * @route   GET /api/disbursements/:id
 * @desc    Get a specific disbursement by ID
 * @access  Finance Officer, Admin, Loan Officer
 */
router.get(
    "/:id",
    authorize(UserRole.ADMIN, UserRole.FINANCE_OFFICER, UserRole.LOAN_OFFICER),
    getDisbursementByIdValidation,
    disbursementController.getDisbursementById
);

/**
 * @route   GET /api/disbursements/loan/:loanId
 * @desc    Get disbursement by loan ID
 * @access  Finance Officer, Admin, Loan Officer
 */
router.get(
    "/loan/:loanId",
    authorize(UserRole.ADMIN, UserRole.FINANCE_OFFICER, UserRole.LOAN_OFFICER),
    getDisbursementByLoanIdValidation,
    disbursementController.getDisbursementByLoanId
);

export default router;
