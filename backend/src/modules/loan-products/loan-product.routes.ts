import { Router } from "express";
import loanProductController from "./loan-product.controller";
import {
    createLoanProductValidation,
    updateLoanProductValidation,
    productIdValidation,
} from "./loan-product.validation";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all loan products (all authenticated users can view)
router.get("/", loanProductController.getAllLoanProducts);

// Get specific product (all authenticated users can view)
router.get(
    "/:id",
    productIdValidation,
    loanProductController.getLoanProductById
);

// Create, update, delete (admin only)
router.post(
    "/",
    authorize(UserRole.ADMIN),
    createLoanProductValidation,
    loanProductController.createLoanProduct
);

router.put(
    "/:id",
    authorize(UserRole.ADMIN),
    updateLoanProductValidation,
    loanProductController.updateLoanProduct
);

router.delete(
    "/:id",
    authorize(UserRole.ADMIN),
    productIdValidation,
    loanProductController.deleteLoanProduct
);

export default router;
