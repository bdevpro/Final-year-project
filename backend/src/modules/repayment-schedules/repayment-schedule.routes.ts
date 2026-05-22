import { Router } from "express";
import {
    generateSchedule,
    getScheduleByLoan,
    getInstallment,
    getOverdueInstallments,
    getUpcomingInstallments,
} from "./repayment-schedule.controller";
import {
    generateScheduleValidation,
    getScheduleValidation,
} from "./repayment-schedule.validation";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Generate repayment schedule (ADMIN, LOAN_OFFICER only)
router.post(
    "/",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER),
    generateScheduleValidation,
    generateSchedule,
);

// Get overdue installments (ADMIN, LOAN_OFFICER, ACCOUNTANT)
router.get(
    "/overdue",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getOverdueInstallments,
);

// Get upcoming installments (ADMIN, LOAN_OFFICER, ACCOUNTANT)
router.get(
    "/upcoming",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getUpcomingInstallments,
);

// Get schedule for a specific loan
router.get(
    "/loan/:loanId",
    authorize(UserRole.ADMIN, UserRole.LOAN_OFFICER, UserRole.ACCOUNTANT),
    getScheduleValidation,
    getScheduleByLoan,
);

// Get specific installment
router.get("/:id", getInstallment);

export default router;
