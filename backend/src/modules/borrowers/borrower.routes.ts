import { Router } from "express";
import borrowerController from "./borrower.controller";
import {
    createBorrowerValidation,
    updateBorrowerValidation,
    borrowerIdValidation,
} from "./borrower.validation";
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
    borrowerController.getBorrowerStats
);

// CRUD operations (loan officers and admins only)
router.post(
    "/",
    // authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    createBorrowerValidation,
    borrowerController.createBorrower
);

router.get(
    "/",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.FINANCE_OFFICER),
    borrowerController.getAllBorrowers
);

router.get(
    "/:id",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.FINANCE_OFFICER),
    borrowerIdValidation,
    borrowerController.getBorrowerById
);

router.put(
    "/:id",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    updateBorrowerValidation,
    borrowerController.updateBorrower
);

router.delete(
    "/:id",
    authorize(UserRole.ADMIN),
    borrowerIdValidation,
    borrowerController.deleteBorrower
);

// Document management routes
router.post(
    "/:id/documents",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    borrowerIdValidation,
    borrowerController.uploadDocument
);

router.get(
    "/:id/documents",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.FINANCE_OFFICER),
    borrowerIdValidation,
    borrowerController.getBorrowerDocuments
);

router.get(
    "/:id/kyc-status",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    borrowerIdValidation,
    borrowerController.checkKYCStatus
);

router.get(
    "/documents/:documentId/download",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.FINANCE_OFFICER),
    borrowerController.downloadDocument
);

router.patch(
    "/documents/:documentId/verify",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    borrowerController.verifyDocument
);

router.delete(
    "/documents/:documentId",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    borrowerController.deleteDocument
);

export default router;
