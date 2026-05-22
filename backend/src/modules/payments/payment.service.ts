import Payment, { PaymentMethod, PaymentStatus } from "./payment.model";
import Loan, { LoanStatus } from "../loans/loan.model";
import Borrower from "../borrowers/borrower.model";
import User from "../auth/user.model";
import RepaymentSchedule, {
    RepaymentStatus,
} from "../repayment-schedules/repayment-schedule.model";
import repaymentScheduleService from "../repayment-schedules/repayment-schedule.service";
import { ApiError } from "../../shared/utils/ApiError";
import { Op } from "sequelize";

interface RecordPaymentData {
    loanId: string;
    amount: number;
    paymentMethod: PaymentMethod;
    paymentDate: Date;
    transactionReference?: string;
    notes?: string;
    userId: string; // User recording the payment
}

class PaymentService {
    // Record a new payment
    async recordPayment(data: RecordPaymentData): Promise<Payment> {
        const loan = await Loan.findByPk(data.loanId);

        if (!loan) {
            throw new ApiError(404, "Loan not found");
        }

        if (loan.status !== LoanStatus.ACTIVE) {
            throw new ApiError(
                400,
                "Can only record payments for active loans"
            );
        }

        if (data.amount <= 0) {
            throw new ApiError(400, "Payment amount must be greater than zero");
        }

        if (data.amount > loan.totalOutstanding) {
            throw new ApiError(
                400,
                "Payment amount cannot exceed outstanding balance"
            );
        }

        // Allocate payment to installments
        const allocation = await this.allocatePayment(loan.id, data.amount);

        // Create payment record
        const payment = await Payment.create({
            loanId: data.loanId,
            borrowerId: loan.borrowerId,
            amount: data.amount,
            paymentMethod: data.paymentMethod,
            paymentDate: data.paymentDate,
            transactionReference: data.transactionReference,
            status: PaymentStatus.COMPLETED,
            principalPaid: allocation.principalPaid,
            interestPaid: allocation.interestPaid,
            penaltyPaid: 0, // Penalties can be added later
            receivedBy: data.userId,
            notes: data.notes,
        });

        // Update repayment schedules
        await this.updateSchedules(loan.id, allocation.installmentUpdates);

        // Update loan totals
        const newTotalPaid = loan.totalPaid + data.amount;
        const newTotalOutstanding = loan.totalOutstanding - data.amount;

        await loan.update({
            totalPaid: newTotalPaid,
            totalOutstanding: newTotalOutstanding,
            status:
                newTotalOutstanding <= 0
                    ? LoanStatus.COMPLETED
                    : LoanStatus.ACTIVE,
            actualEndDate:
                newTotalOutstanding <= 0 ? new Date() : loan.actualEndDate,
        });

        return payment;
    }

    // Allocate payment amount to installments
    private async allocatePayment(
        loanId: string,
        amount: number
    ): Promise<{
        principalPaid: number;
        interestPaid: number;
        installmentUpdates: Array<{ scheduleId: string; amount: number }>;
    }> {
        // Get pending and partially paid installments in order
        const schedules = await RepaymentSchedule.findAll({
            where: {
                loanId,
                status: {
                    [Op.in]: [
                        RepaymentStatus.PENDING,
                        RepaymentStatus.PARTIALLY_PAID,
                        RepaymentStatus.OVERDUE,
                    ],
                },
            },
            order: [["installmentNumber", "ASC"]],
        });

        let remainingAmount = amount;
        let totalPrincipalPaid = 0;
        let totalInterestPaid = 0;
        const installmentUpdates: Array<{
            scheduleId: string;
            amount: number;
        }> = [];

        for (const schedule of schedules) {
            if (remainingAmount <= 0) break;

            const outstandingAmount = schedule.outstandingAmount;
            const paymentForThisInstallment = Math.min(
                remainingAmount,
                outstandingAmount
            );

            // Calculate principal and interest allocation proportionally
            const principalRatio =
                schedule.principalAmount / schedule.totalAmount;
            const interestRatio =
                schedule.interestAmount / schedule.totalAmount;

            const principalPortion = paymentForThisInstallment * principalRatio;
            const interestPortion = paymentForThisInstallment * interestRatio;

            totalPrincipalPaid += principalPortion;
            totalInterestPaid += interestPortion;

            installmentUpdates.push({
                scheduleId: schedule.id,
                amount: paymentForThisInstallment,
            });

            remainingAmount -= paymentForThisInstallment;
        }

        return {
            principalPaid: Number(totalPrincipalPaid.toFixed(2)),
            interestPaid: Number(totalInterestPaid.toFixed(2)),
            installmentUpdates,
        };
    }

    // Update repayment schedules with payment
    private async updateSchedules(
        loanId: string,
        updates: Array<{ scheduleId: string; amount: number }>
    ): Promise<void> {
        for (const update of updates) {
            await repaymentScheduleService.updateInstallmentPayment(
                update.scheduleId,
                update.amount,
                new Date()
            );
        }
    }

    // Get payment by ID
    async getPaymentById(paymentId: string): Promise<Payment> {
        const payment = await Payment.findByPk(paymentId, {
            include: [{ model: Loan, as: "loan" }],
        });

        if (!payment) {
            throw new ApiError(404, "Payment not found");
        }

        return payment;
    }

    // Get all payments with filters
    async getAllPayments(filters: {
        loanId?: string;
        borrowerId?: string;
        status?: PaymentStatus;
        startDate?: Date;
        endDate?: Date;
        page?: number;
        limit?: number;
    }): Promise<{ payments: Payment[]; total: number; pages: number }> {
        const page = filters.page || 1;
        const limit = filters.limit || 20;
        const offset = (page - 1) * limit;

        const where: any = {};
        if (filters.loanId) where.loanId = filters.loanId;
        if (filters.borrowerId) where.borrowerId = filters.borrowerId;
        if (filters.status) where.status = filters.status;
        if (filters.startDate || filters.endDate) {
            where.paymentDate = {};
            if (filters.startDate)
                where.paymentDate[Op.gte] = filters.startDate;
            if (filters.endDate) where.paymentDate[Op.lte] = filters.endDate;
        }

        const { rows: payments, count: total } = await Payment.findAndCountAll({
            where,
            include: [
                {
                    model: Loan,
                    as: "loan",
                    include: [{ model: Borrower, as: "borrower" }],
                },
                {
                    model: User,
                    as: "receiver",
                    attributes: [
                        "id",
                        "firstName",
                        "middleName",
                        "lastName",
                        "email",
                    ],
                },
                {
                    model: User,
                    as: "verifier",
                    attributes: [
                        "id",
                        "firstName",
                        "middleName",
                        "lastName",
                        "email",
                    ],
                },
            ],
            limit,
            offset,
            order: [["paymentDate", "DESC"]],
        });

        return {
            payments,
            total,
            pages: Math.ceil(total / limit),
        };
    }

    // Get payments by loan
    async getPaymentsByLoan(loanId: string): Promise<Payment[]> {
        const payments = await Payment.findAll({
            where: { loanId },
            order: [["paymentDate", "DESC"]],
        });

        return payments;
    }

    // Get payments by borrower
    async getPaymentsByBorrower(borrowerId: string): Promise<Payment[]> {
        const payments = await Payment.findAll({
            where: { borrowerId },
            include: [{ model: Loan, as: "loan" }],
            order: [["paymentDate", "DESC"]],
        });

        return payments;
    }

    // Verify a payment
    async verifyPayment(paymentId: string, userId: string): Promise<Payment> {
        const payment = await Payment.findByPk(paymentId);

        if (!payment) {
            throw new ApiError(404, "Payment not found");
        }

        if (payment.status !== PaymentStatus.PENDING) {
            throw new ApiError(400, "Only pending payments can be verified");
        }

        await payment.update({
            status: PaymentStatus.COMPLETED,
            verifiedBy: userId,
            verificationDate: new Date(),
        });

        return payment;
    }

    // Reverse a payment
    async reversePayment(
        paymentId: string,
        reason: string,
        userId: string
    ): Promise<Payment> {
        const payment = await Payment.findByPk(paymentId);

        if (!payment) {
            throw new ApiError(404, "Payment not found");
        }

        if (payment.status === PaymentStatus.REVERSED) {
            throw new ApiError(400, "Payment already reversed");
        }

        // Update loan totals
        const loan = await Loan.findByPk(payment.loanId);
        if (loan) {
            await loan.update({
                totalPaid: loan.totalPaid - payment.amount,
                totalOutstanding: loan.totalOutstanding + payment.amount,
            });
        }

        await payment.update({
            status: PaymentStatus.REVERSED,
            notes: `${
                payment.notes || ""
            }\n[REVERSED by user ${userId}]: ${reason}`,
        });

        return payment;
    }

    // Get payment statistics
    async getPaymentStatistics(filters?: {
        startDate?: Date;
        endDate?: Date;
    }): Promise<any> {
        const where: any = { status: PaymentStatus.COMPLETED };

        if (filters?.startDate || filters?.endDate) {
            where.paymentDate = {};
            if (filters.startDate)
                where.paymentDate[Op.gte] = filters.startDate;
            if (filters.endDate) where.paymentDate[Op.lte] = filters.endDate;
        }

        const totalPayments = await Payment.count({ where });

        const result = (await Payment.findAll({
            attributes: [
                [Payment.sequelize!.literal("SUM(amount)"), "totalAmount"],
                [
                    Payment.sequelize!.literal("SUM(principalPaid)"),
                    "totalPrincipal",
                ],
                [
                    Payment.sequelize!.literal("SUM(interestPaid)"),
                    "totalInterest",
                ],
            ],
            where,
            raw: true,
        })) as any;

        return {
            totalPayments,
            totalAmount: result[0]?.totalAmount || 0,
            totalPrincipal: result[0]?.totalPrincipal || 0,
            totalInterest: result[0]?.totalInterest || 0,
        };
    }

    // Record bulk payments
    async recordBulkPayments(payments: RecordPaymentData[]): Promise<{
        successful: Payment[];
        failed: Array<{ data: RecordPaymentData; error: string }>;
    }> {
        const successful: Payment[] = [];
        const failed: Array<{ data: RecordPaymentData; error: string }> = [];

        for (const paymentData of payments) {
            try {
                const payment = await this.recordPayment(paymentData);
                successful.push(payment);
            } catch (error: any) {
                failed.push({
                    data: paymentData,
                    error: error.message || "Unknown error occurred",
                });
            }
        }

        return { successful, failed };
    }

    // Generate payment receipt data
    async generatePaymentReceipt(paymentId: string): Promise<any> {
        const payment = await Payment.findByPk(paymentId, {
            include: [
                {
                    model: Loan,
                    as: "loan",
                    include: [
                        {
                            model: require("../borrowers/borrower.model")
                                .default,
                            as: "borrower",
                        },
                        {
                            model: require("../loan-products/loan-product.model")
                                .default,
                            as: "loanProduct",
                        },
                    ],
                },
            ],
        });

        if (!payment) {
            throw new ApiError(404, "Payment not found");
        }

        const paymentWithLoan = payment as any;
        const loan = paymentWithLoan.loan;

        return {
            receiptNumber: `RCP-${payment.id.substring(0, 8).toUpperCase()}`,
            paymentId: payment.id,
            paymentDate: payment.paymentDate,
            borrowerName: `${loan.borrower.firstName} ${loan.borrower.lastName}`,
            borrowerId: loan.borrowerId,
            loanId: loan.id,
            loanProduct: loan.loanProduct.name,
            amount: payment.amount,
            paymentMethod: payment.paymentMethod,
            transactionReference: payment.transactionReference,
            principalPaid: payment.principalPaid,
            interestPaid: payment.interestPaid,
            penaltyPaid: payment.penaltyPaid,
            loanBalance: loan.totalOutstanding,
            receivedBy: payment.receivedBy,
            notes: payment.notes,
        };
    }

    // Calculate overpayment if any
    async checkOverpayment(
        loanId: string,
        amount: number
    ): Promise<{
        isOverpayment: boolean;
        overpaymentAmount: number;
        maximumPayment: number;
    }> {
        const loan = await Loan.findByPk(loanId);

        if (!loan) {
            throw new ApiError(404, "Loan not found");
        }

        const maximumPayment = loan.totalOutstanding;
        const isOverpayment = amount > maximumPayment;
        const overpaymentAmount = isOverpayment ? amount - maximumPayment : 0;

        return {
            isOverpayment,
            overpaymentAmount,
            maximumPayment,
        };
    }

    // Get payment history for a loan with summary
    async getLoanPaymentHistory(loanId: string): Promise<{
        payments: Payment[];
        summary: {
            totalPayments: number;
            totalAmount: number;
            totalPrincipal: number;
            totalInterest: number;
            lastPaymentDate: Date | null;
        };
    }> {
        const payments = await this.getPaymentsByLoan(loanId);

        const summary = {
            totalPayments: payments.length,
            totalAmount: payments.reduce((sum, p) => sum + Number(p.amount), 0),
            totalPrincipal: payments.reduce(
                (sum, p) => sum + Number(p.principalPaid),
                0
            ),
            totalInterest: payments.reduce(
                (sum, p) => sum + Number(p.interestPaid),
                0
            ),
            lastPaymentDate:
                payments.length > 0 ? payments[0].paymentDate : null,
        };

        return { payments, summary };
    }
}

export default new PaymentService();
