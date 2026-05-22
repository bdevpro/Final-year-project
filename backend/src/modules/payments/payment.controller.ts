import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import paymentService from "./payment.service";
import { PaymentStatus } from "./payment.model";

// Record a payment
export const recordPayment = asyncHandler(
    async (req: Request, res: Response) => {
        const payment = await paymentService.recordPayment({
            ...req.body,
            userId: req.user!.id,
        });

        res.status(201).json({
            success: true,
            message: "Payment recorded successfully",
            data: payment,
        });
    }
);

// Get payment by ID
export const getPayment = asyncHandler(async (req: Request, res: Response) => {
    const payment = await paymentService.getPaymentById(req.params.id);

    res.json({
        success: true,
        data: payment,
    });
});

// Get all payments with filters
export const getAllPayments = asyncHandler(
    async (req: Request, res: Response) => {
        const { loanId, borrowerId, status, startDate, endDate, page, limit } =
            req.query;

        const result = await paymentService.getAllPayments({
            loanId: loanId as string,
            borrowerId: borrowerId as string,
            status: status as PaymentStatus,
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined,
            page: page ? parseInt(page as string) : undefined,
            limit: limit ? parseInt(limit as string) : undefined,
        });

        res.json({
            success: true,
            data: result.payments,
            pagination: {
                total: result.total,
                pages: result.pages,
                page: page ? parseInt(page as string) : 1,
                limit: limit ? parseInt(limit as string) : 20,
            },
        });
    }
);

// Get payments by loan
export const getPaymentsByLoan = asyncHandler(
    async (req: Request, res: Response) => {
        const payments = await paymentService.getPaymentsByLoan(
            req.params.loanId
        );

        res.json({
            success: true,
            data: payments,
        });
    }
);

// Get payments by borrower
export const getPaymentsByBorrower = asyncHandler(
    async (req: Request, res: Response) => {
        const payments = await paymentService.getPaymentsByBorrower(
            req.params.borrowerId
        );

        res.json({
            success: true,
            data: payments,
        });
    }
);

// Verify a payment
export const verifyPayment = asyncHandler(
    async (req: Request, res: Response) => {
        const payment = await paymentService.verifyPayment(
            req.params.id,
            req.user!.id
        );

        res.json({
            success: true,
            message: "Payment verified successfully",
            data: payment,
        });
    }
);

// Reverse a payment
export const reversePayment = asyncHandler(
    async (req: Request, res: Response) => {
        const { reason } = req.body;
        const payment = await paymentService.reversePayment(
            req.params.id,
            reason,
            req.user!.id
        );

        res.json({
            success: true,
            message: "Payment reversed successfully",
            data: payment,
        });
    }
);

// Get payment statistics
export const getPaymentStatistics = asyncHandler(
    async (req: Request, res: Response) => {
        const { startDate, endDate } = req.query;

        const stats = await paymentService.getPaymentStatistics({
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined,
        });

        res.json({
            success: true,
            data: stats,
        });
    }
);

// Record bulk payments
export const recordBulkPayments = asyncHandler(
    async (req: Request, res: Response) => {
        const { payments } = req.body;

        // Add userId to each payment
        const paymentsWithUserId = payments.map((p: any) => ({
            ...p,
            userId: req.user!.id,
        }));

        const result = await paymentService.recordBulkPayments(
            paymentsWithUserId
        );

        res.status(201).json({
            success: true,
            message: `${result.successful.length} payments recorded successfully, ${result.failed.length} failed`,
            data: {
                successful: result.successful,
                failed: result.failed,
            },
        });
    }
);

// Generate payment receipt
export const getPaymentReceipt = asyncHandler(
    async (req: Request, res: Response) => {
        const receipt = await paymentService.generatePaymentReceipt(
            req.params.id
        );

        res.json({
            success: true,
            data: receipt,
        });
    }
);

// Check overpayment
export const checkOverpayment = asyncHandler(
    async (req: Request, res: Response) => {
        const { loanId, amount } = req.body;

        const result = await paymentService.checkOverpayment(
            loanId,
            parseFloat(amount)
        );

        res.json({
            success: true,
            data: result,
        });
    }
);

// Get loan payment history with summary
export const getLoanPaymentHistory = asyncHandler(
    async (req: Request, res: Response) => {
        const result = await paymentService.getLoanPaymentHistory(
            req.params.loanId
        );

        res.json({
            success: true,
            data: result,
        });
    }
);
