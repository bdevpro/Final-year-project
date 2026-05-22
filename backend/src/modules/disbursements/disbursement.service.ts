import Disbursement, {
    DisbursementCreationAttributes,
    DisbursementStatus,
} from "./disbursement.model";
import Loan, { LoanStatus, DisbursementMethod } from "../loans/loan.model";
import Borrower from "../borrowers/borrower.model";
import LoanProduct from "../loan-products/loan-product.model";
import User from "../auth/user.model";
import { Transaction } from "sequelize";
import sequelize from "../../shared/database/connection";
import { ApiError } from "../../shared/utils/ApiError";

interface CompleteDisbursementData {
    disbursementMethod: "cash" | "bank_transfer" | "mobile_money" | "cheque";
    bankName?: string;
    accountNumber?: string;
    mobileMoneyProvider?: string;
    mobileMoneyNumber?: string;
    chequeNumber?: string;
    notes?: string;
}

class DisbursementService {
    // Create disbursement request
    async createDisbursement(
        data: DisbursementCreationAttributes,
        userId: string
    ) {
        const transaction: Transaction = await sequelize.transaction();

        try {
            // Verify loan exists and is pending disbursement
            const loan = await Loan.findByPk(data.loanId, { transaction });
            if (!loan) {
                throw new ApiError(404, "Loan not found");
            }

            if (loan.status !== LoanStatus.PENDING_DISBURSEMENT) {
                throw new ApiError(
                    400,
                    `Loan status must be ${LoanStatus.PENDING_DISBURSEMENT}`
                );
            }

            // Validate disbursement amount
            if (data.amount > loan.principalAmount) {
                throw new ApiError(
                    400,
                    "Disbursement amount cannot exceed loan principal amount"
                );
            }

            // Check if disbursement already exists
            const existingDisbursement = await Disbursement.findOne({
                where: { loanId: data.loanId },
                transaction,
            });

            if (existingDisbursement) {
                throw new ApiError(
                    400,
                    "Disbursement already exists for this loan"
                );
            }

            // Generate reference number
            const referenceNumber = `DISB-${Date.now()}-${Math.random()
                .toString(36)
                .substr(2, 9)
                .toUpperCase()}`;

            const disbursement = await Disbursement.create(
                {
                    ...data,
                    referenceNumber,
                    status: DisbursementStatus.PENDING,
                },
                { transaction }
            );

            await transaction.commit();
            return disbursement;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    // Approve disbursement
    async approveDisbursement(id: string, userId: string) {
        const transaction: Transaction = await sequelize.transaction();

        try {
            const disbursement = await Disbursement.findByPk(id, {
                transaction,
            });
            if (!disbursement) {
                throw new ApiError(404, "Disbursement not found");
            }

            if (disbursement.status !== DisbursementStatus.PENDING) {
                throw new ApiError(
                    400,
                    "Only pending disbursements can be approved"
                );
            }

            disbursement.status = DisbursementStatus.APPROVED;
            disbursement.approvedBy = userId;
            disbursement.approvalDate = new Date();
            await disbursement.save({ transaction });

            await transaction.commit();
            return disbursement;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    // Complete disbursement (actual money transfer)
    async completeDisbursement(
        id: string,
        userId: string,
        completionData: CompleteDisbursementData
    ) {
        const transaction: Transaction = await sequelize.transaction();

        try {
            const disbursement = await Disbursement.findByPk(id, {
                include: [
                    {
                        model: Loan,
                        as: "loan",
                    },
                ],
                transaction,
            });

            if (!disbursement) {
                throw new ApiError(404, "Disbursement not found");
            }

            if (disbursement.status !== DisbursementStatus.APPROVED) {
                throw new ApiError(
                    400,
                    "Only approved disbursements can be completed"
                );
            }

            // Update disbursement
            disbursement.status = DisbursementStatus.COMPLETED;
            disbursement.disbursedBy = userId;
            disbursement.disbursementMethod = completionData.disbursementMethod;
            disbursement.bankName = completionData.bankName;
            disbursement.accountNumber = completionData.accountNumber;
            disbursement.mobileMoneyProvider =
                completionData.mobileMoneyProvider;
            disbursement.mobileMoneyNumber = completionData.mobileMoneyNumber;
            disbursement.chequeNumber = completionData.chequeNumber;
            disbursement.notes = completionData.notes;
            await disbursement.save({ transaction });

            // Update loan status and disbursement details
            const loan = await Loan.findByPk(disbursement.loanId, {
                transaction,
            });
            if (loan) {
                loan.status = LoanStatus.ACTIVE;
                loan.disbursedAmount = disbursement.amount;
                loan.disbursementDate = new Date();
                loan.disbursementMethod =
                    completionData.disbursementMethod as DisbursementMethod;
                loan.disbursementReference = disbursement.referenceNumber;
                loan.disbursedBy = userId;
                loan.disbursementNotes = completionData.notes;
                loan.totalOutstanding = loan.totalPayable;
                await loan.save({ transaction });
            }

            await transaction.commit();
            return disbursement;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    // Mark disbursement as failed
    async failDisbursement(id: string, failureReason: string) {
        const transaction: Transaction = await sequelize.transaction();

        try {
            const disbursement = await Disbursement.findByPk(id, {
                transaction,
            });
            if (!disbursement) {
                throw new ApiError(404, "Disbursement not found");
            }

            if (
                disbursement.status !== DisbursementStatus.APPROVED &&
                disbursement.status !== DisbursementStatus.PENDING
            ) {
                throw new ApiError(
                    400,
                    "Only pending or approved disbursements can be marked as failed"
                );
            }

            disbursement.status = DisbursementStatus.FAILED;
            disbursement.failureReason = failureReason;
            await disbursement.save({ transaction });

            await transaction.commit();
            return disbursement;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    // Cancel disbursement
    async cancelDisbursement(id: string, reason: string) {
        const transaction: Transaction = await sequelize.transaction();

        try {
            const disbursement = await Disbursement.findByPk(id, {
                transaction,
            });
            if (!disbursement) {
                throw new ApiError(404, "Disbursement not found");
            }

            if (disbursement.status === DisbursementStatus.COMPLETED) {
                throw new ApiError(
                    400,
                    "Completed disbursements cannot be cancelled"
                );
            }

            disbursement.status = DisbursementStatus.CANCELLED;
            disbursement.notes = reason;
            await disbursement.save({ transaction });

            await transaction.commit();
            return disbursement;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    // Get all disbursements with filters
    async getAllDisbursements(filters: {
        status?: DisbursementStatus;
        loanId?: string;
        page?: number;
        limit?: number;
    }) {
        const { status, loanId, page = 1, limit = 10 } = filters;
        const offset = (page - 1) * limit;

        const where: any = {};
        if (status) where.status = status;
        if (loanId) where.loanId = loanId;

        const { rows: disbursements, count: total } =
            await Disbursement.findAndCountAll({
                where,
                include: [
                    {
                        model: Loan,
                        as: "loan",
                        include: [
                            { model: Borrower, as: "borrower" },
                            { model: LoanProduct, as: "loanProduct" },
                        ],
                    },
                    {
                        model: User,
                        as: "approver",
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
                        as: "disburser",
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
                order: [["createdAt", "DESC"]],
            });

        return {
            disbursements,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    // Get disbursement by ID
    async getDisbursementById(id: string) {
        const disbursement = await Disbursement.findByPk(id, {
            include: [
                {
                    model: Loan,
                    as: "loan",
                    include: [
                        { model: Borrower, as: "borrower" },
                        { model: LoanProduct, as: "loanProduct" },
                    ],
                },
                {
                    model: User,
                    as: "approver",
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
                    as: "disburser",
                    attributes: [
                        "id",
                        "firstName",
                        "middleName",
                        "lastName",
                        "email",
                    ],
                },
            ],
        });

        if (!disbursement) {
            throw new ApiError(404, "Disbursement not found");
        }

        return disbursement;
    }

    // Get disbursement by loan ID
    async getDisbursementByLoanId(loanId: string) {
        const disbursement = await Disbursement.findOne({
            where: { loanId },
            include: [
                {
                    model: Loan,
                    as: "loan",
                    include: [
                        { model: Borrower, as: "borrower" },
                        { model: LoanProduct, as: "loanProduct" },
                    ],
                },
                {
                    model: User,
                    as: "approver",
                    attributes: ["id", "firstName", "lastName", "email"],
                },
                {
                    model: User,
                    as: "disburser",
                    attributes: ["id", "firstName", "lastName", "email"],
                },
            ],
        });

        if (!disbursement) {
            throw new ApiError(404, "Disbursement not found for this loan");
        }

        return disbursement;
    }

    // Get disbursement statistics
    async getDisbursementStats() {
        const stats = await Disbursement.findAll({
            attributes: [
                "status",
                [sequelize.fn("COUNT", sequelize.col("id")), "count"],
                [sequelize.fn("SUM", sequelize.col("amount")), "totalAmount"],
            ],
            group: ["status"],
        });

        return stats;
    }
}

export default new DisbursementService();
