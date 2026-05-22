import { Router } from "express";
import loanApplicationController from "./loan-application.controller";
import {
    createApplicationValidation,
    reviewApplicationValidation,
    applicationIdValidation,
} from "./loan-application.validation";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Statistics (accessible by admin, loan officer, finance officer)
router.get(
    "/stats",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.FINANCE_OFFICER),
    loanApplicationController.getApplicationStats
);

// Create application (loan officers and admins)
router.post(
    "/",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    createApplicationValidation,
    loanApplicationController.createApplication
);

// Submit application for review
router.post(
    "/:id/submit",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    applicationIdValidation,
    loanApplicationController.submitApplication
);

// Review application (approve/reject) - loan officers and admins
router.post(
    "/:id/review",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    reviewApplicationValidation,
    loanApplicationController.reviewApplication
);

// Get all applications
router.get(
    "/",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.FINANCE_OFFICER),
    loanApplicationController.getAllApplications
);

// Get specific application
router.get(
    "/:id",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.FINANCE_OFFICER),
    applicationIdValidation,
    loanApplicationController.getApplicationById
);

export default router;
