import express, { Express, Request, Response } from "express";
import cors from "cors";
import morgan from "morgan";
import fileUpload from "express-fileupload";
import { errorHandler } from "./shared/middlewares/errorHandler";

// Import module routes
import authRoutes from "./modules/auth/auth.routes";
import userRoutes from "./modules/users/user.routes";
import borrowerRoutes from "./modules/borrowers/borrower.routes";
import loanProductRoutes from "./modules/loan-products/loan-product.routes";
import loanApplicationRoutes from "./modules/loan-applications/loan-application.routes";
import loanRoutes from "./modules/loans/loan.routes";
import repaymentScheduleRoutes from "./modules/repayment-schedules/repayment-schedule.routes";
import paymentRoutes from "./modules/payments/payment.routes";
import disbursementRoutes from "./modules/disbursements/disbursement.routes";
import penaltyRoutes from "./modules/penalties/penalty.routes";
import accountingRoutes from "./modules/accounting/accounting.routes";
import reportRoutes from "./modules/reports/report.routes";
import notificationRoutes from "./modules/notifications/notification.routes";
import auditLogRoutes from "./modules/audit-logs/audit-log.routes";

const app: Express = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(
    fileUpload({
        limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max file size
        abortOnLimit: true,
        createParentPath: true,
    })
);

// Health check
app.get("/health", (req: Request, res: Response) => {
    res.json({ status: "ok", message: "Microloan Management System API" });
});

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/borrowers", borrowerRoutes);
app.use("/api/v1/loan-products", loanProductRoutes);
app.use("/api/v1/loan-applications", loanApplicationRoutes);
app.use("/api/v1/loans", loanRoutes);
app.use("/api/v1/repayment-schedules", repaymentScheduleRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/disbursements", disbursementRoutes);
app.use("/api/v1/penalties", penaltyRoutes);
app.use("/api/v1/accounting", accountingRoutes);
app.use("/api/v1/reports", reportRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/audit-logs", auditLogRoutes);
// More routes will be added here as we build modules

// Error handler (must be last)
app.use(errorHandler);

export default app;
