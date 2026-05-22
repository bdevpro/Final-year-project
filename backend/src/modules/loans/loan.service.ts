import Loan, { LoanStatus, DisbursementMethod } from "./loan.model";
import LoanApplication from "../loan-applications/loan-application.model";
import Borrower from "../borrowers/borrower.model";
import LoanProduct from "../loan-products/loan-product.model";
import { ApiError } from "../../shared/utils/ApiError";
import { LoanApplicationStatus } from "../../shared/constants/status";

interface CreateLoanData {
    loanApplicationId: string;
    disbursementDate?: Date;
    notes?: string;
    userId: string; // Approving user
}

interface DisburseLoanData {
    disbursedAmount: number;
    disbursementDate: Date;
    disbursementMethod: DisbursementMethod;
    disbursementReference?: string;
    disbursementNotes?: string;
    userId: string; // Disbursing user
}

class LoanService {
    // Create loan from approved application
    async createLoan(data: CreateLoanData): Promise<Loan> {
        // Get the loan application
        const application = await LoanApplication.findByPk(
            data.loanApplicationId,
            {
                include: [
                    { model: Borrower, as: "borrower" },
                    { model: LoanProduct, as: "loanProduct" },
                ],
            }
        );

        if (!application) {
            throw new ApiError(404, "Loan application not found");
        }

        if (application.status !== LoanApplicationStatus.APPROVED) {
            throw new ApiError(
                400,
                "Only approved loan applications can be converted to loans"
            );
        }

        // Check if loan already exists for this application
        const existingLoan = await Loan.findOne({
            where: { loanApplicationId: data.loanApplicationId },
        });

        if (existingLoan) {
            throw new ApiError(400, "Loan already exists for this application");
        }

        // Calculate loan details
        const principalAmount = application.requestedAmount;
        const interestRate = application.interestRate;
        const interestType = application.interestType;
        const tenure = application.tenure;
        const tenureType = application.tenureType;

        // Calculate total interest and payable amount
        let totalInterest: number;
        if (interestType === "flat") {
            // Flat interest: (Principal × Rate × Tenure) / 100
            totalInterest = (principalAmount * interestRate * tenure) / 100;
        } else {
            // Reducing balance: simplified calculation
            // More complex calculation would be in repayment schedule
            totalInterest = (principalAmount * interestRate * tenure) / 200; // Approximate
        }

        const totalPayable = principalAmount + totalInterest;

        // Calculate dates
        const startDate = data.disbursementDate || new Date();
        const expectedEndDate = this.calculateEndDate(
            startDate,
            tenure,
            tenureType
        );

        // Create the loan
        const loan = await Loan.create({
            loanApplicationId: data.loanApplicationId,
            borrowerId: application.borrowerId,
            loanProductId: application.loanProductId,
            principalAmount,
            interestRate,
            interestType,
            tenure,
            tenureType,
            totalInterest,
            totalPayable,
            totalOutstanding: totalPayable,
            status: LoanStatus.PENDING_DISBURSEMENT,
            startDate,
            expectedEndDate,
            approvedBy: data.userId,
            approvalDate: new Date(),
            notes: data.notes,
        });

        return loan;
    }

    // Disburse a loan
    async disburseLoan(loanId: string, data: DisburseLoanData): Promise<Loan> {
        const loan = await Loan.findByPk(loanId);

        if (!loan) {
            throw new ApiError(404, "Loan not found");
        }

        if (loan.status !== LoanStatus.PENDING_DISBURSEMENT) {
            throw new ApiError(400, "Loan has already been disbursed");
        }

        if (data.disbursedAmount > loan.principalAmount) {
            throw new ApiError(
                400,
                "Disbursed amount cannot exceed principal amount"
            );
        }

        // Update loan with disbursement details
        await loan.update({
            disbursedAmount: data.disbursedAmount,
            disbursementDate: data.disbursementDate,
            disbursementMethod: data.disbursementMethod,
            disbursementReference: data.disbursementReference,
            disbursedBy: data.userId,
            disbursementNotes: data.disbursementNotes,
            status: LoanStatus.ACTIVE,
        });

        return loan;
    }

    // Get loan by ID with associations
    async getLoanById(loanId: string): Promise<Loan> {
        const loan = await Loan.findByPk(loanId, {
            include: [
                { model: Borrower, as: "borrower" },
                { model: LoanProduct, as: "loanProduct" },
                { model: LoanApplication, as: "application" },
            ],
        });

        if (!loan) {
            throw new ApiError(404, "Loan not found");
        }

        return loan;
    }

    // Get all loans with filters
    async getAllLoans(filters: {
        status?: LoanStatus;
        borrowerId?: string;
        page?: number;
        limit?: number;
    }): Promise<{ loans: Loan[]; total: number; pages: number }> {
        const page = filters.page || 1;
        const limit = filters.limit || 20;
        const offset = (page - 1) * limit;

        const where: any = {};
        if (filters.status) where.status = filters.status;
        if (filters.borrowerId) where.borrowerId = filters.borrowerId;

        const { rows: loans, count: total } = await Loan.findAndCountAll({
            where,
            include: [
                { model: Borrower, as: "borrower" },
                { model: LoanProduct, as: "loanProduct" },
            ],
            limit,
            offset,
            order: [["createdAt", "DESC"]],
        });

        return {
            loans,
            total,
            pages: Math.ceil(total / limit),
        };
    }

    // Get loans by borrower
    async getLoansByBorrower(borrowerId: string): Promise<Loan[]> {
        const loans = await Loan.findAll({
            where: { borrowerId },
            include: [{ model: LoanProduct, as: "loanProduct" }],
            order: [["createdAt", "DESC"]],
        });

        return loans;
    }

    // Update loan status
    async updateLoanStatus(
        loanId: string,
        status: LoanStatus,
        notes?: string
    ): Promise<Loan> {
        const loan = await Loan.findByPk(loanId);

        if (!loan) {
            throw new ApiError(404, "Loan not found");
        }

        const updates: any = { status };
        if (notes) updates.notes = notes;

        // If marking as completed, set actual end date
        if (status === LoanStatus.COMPLETED) {
            updates.actualEndDate = new Date();
            updates.totalOutstanding = 0;
        }

        await loan.update(updates);
        return loan;
    }

    // Get overdue loans
    async getOverdueLoans(): Promise<Loan[]> {
        const today = new Date();

        const loans = await Loan.findAll({
            where: {
                status: LoanStatus.ACTIVE,
            },
            include: [{ model: Borrower, as: "borrower" }],
        });

        // Filter loans where nextPaymentDate is in the past
        return loans.filter(
            loan => loan.nextPaymentDate && loan.nextPaymentDate < today
        );
    }

    // Calculate loan statistics
    async getLoanStatistics(): Promise<any> {
        const totalLoans = await Loan.count();
        const activeLoans = await Loan.count({
            where: { status: LoanStatus.ACTIVE },
        });
        const completedLoans = await Loan.count({
            where: { status: LoanStatus.COMPLETED },
        });
        const defaultedLoans = await Loan.count({
            where: { status: LoanStatus.DEFAULTED },
        });

        // Calculate total disbursed
        const result = (await Loan.findAll({
            attributes: [
                [
                    Loan.sequelize!.fn(
                        "SUM",
                        Loan.sequelize!.col("disbursedAmount")
                    ),
                    "totalDisbursed",
                ],
                [
                    Loan.sequelize!.fn("SUM", Loan.sequelize!.col("totalPaid")),
                    "totalCollected",
                ],
                [
                    Loan.sequelize!.fn(
                        "SUM",
                        Loan.sequelize!.col("totalOutstanding")
                    ),
                    "totalOutstanding",
                ],
            ],
        })) as any;

        return {
            totalLoans,
            activeLoans,
            completedLoans,
            defaultedLoans,
            totalDisbursed: result[0]?.dataValues.totalDisbursed || 0,
            totalCollected: result[0]?.dataValues.totalCollected || 0,
            totalOutstanding: result[0]?.dataValues.totalOutstanding || 0,
        };
    }

    // Helper: Calculate end date based on tenure
    private calculateEndDate(
        startDate: Date,
        tenure: number,
        tenureType: "daily" | "weekly" | "monthly"
    ): Date {
        const endDate = new Date(startDate);

        switch (tenureType) {
            case "daily":
                endDate.setDate(endDate.getDate() + tenure);
                break;
            case "weekly":
                endDate.setDate(endDate.getDate() + tenure * 7);
                break;
            case "monthly":
                endDate.setMonth(endDate.getMonth() + tenure);
                break;
        }

        return endDate;
    }
}

export default new LoanService();
