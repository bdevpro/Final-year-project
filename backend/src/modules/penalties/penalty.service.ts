import Penalty, {
    PenaltyCreationAttributes,
    PenaltyStatus,
    PenaltyType,
} from "./penalty.model";
import Loan, { LoanStatus } from "../loans/loan.model";
import LoanProduct from "../loan-products/loan-product.model";
import RepaymentSchedule, {
    RepaymentStatus,
} from "../repayment-schedules/repayment-schedule.model";
import { ApiError } from "../../shared/utils/ApiError";
import { Op, Transaction } from "sequelize";
import sequelize from "../../shared/database/connection";

interface CalculatePenaltyParams {
    loanId: string;
    repaymentScheduleId?: string;
    daysOverdue: number;
}

class PenaltyService {
    // Calculate penalty for overdue payments
    async calculatePenalty(params: CalculatePenaltyParams): Promise<number> {
        const loan = await Loan.findByPk(params.loanId, {
            include: [{ model: LoanProduct, as: "loanProduct" }],
        });

        if (!loan) {
            throw new ApiError(404, "Loan not found");
        }

        const loanWithProduct = loan as any;
        const loanProduct = loanWithProduct.loanProduct;

        // Get penalty rate from loan product (default to 2% per month if not set)
        const penaltyRate = loanProduct.penaltyRate || 2.0;

        // If specific installment, calculate based on installment amount
        if (params.repaymentScheduleId) {
            const schedule = await RepaymentSchedule.findByPk(
                params.repaymentScheduleId
            );
            if (!schedule) {
                throw new ApiError(404, "Repayment schedule not found");
            }

            const outstandingAmount = schedule.outstandingAmount;
            // Penalty: (outstanding amount * penalty rate * days overdue) / (30 days * 100)
            const penaltyAmount =
                (outstandingAmount * penaltyRate * params.daysOverdue) / 3000;

            return Number(penaltyAmount.toFixed(2));
        }

        // Calculate based on total outstanding
        const outstandingAmount = loan.totalOutstanding;
        const penaltyAmount =
            (outstandingAmount * penaltyRate * params.daysOverdue) / 3000;

        return Number(penaltyAmount.toFixed(2));
    }

    // Apply penalty to loan
    async applyPenalty(
        data: PenaltyCreationAttributes,
        userId: string
    ): Promise<Penalty> {
        const transaction: Transaction = await sequelize.transaction();

        try {
            const loan = await Loan.findByPk(data.loanId, { transaction });

            if (!loan) {
                throw new ApiError(404, "Loan not found");
            }

            if (
                loan.status !== LoanStatus.ACTIVE &&
                loan.status !== LoanStatus.DEFAULTED
            ) {
                throw new ApiError(
                    400,
                    "Can only apply penalties to active or defaulted loans"
                );
            }

            // Create penalty record
            const penalty = await Penalty.create(
                {
                    ...data,
                    appliedBy: userId,
                    status: PenaltyStatus.APPLIED,
                    appliedAt: new Date(),
                },
                { transaction }
            );

            // Update loan outstanding amount
            await loan.update(
                {
                    totalOutstanding: loan.totalOutstanding + data.amount,
                },
                { transaction }
            );

            await transaction.commit();
            return penalty;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    // Detect and apply penalties for overdue loans
    async detectAndApplyOverduePenalties(): Promise<{
        penaltiesApplied: number;
        totalAmount: number;
    }> {
        const overdueSchedules = await RepaymentSchedule.findAll({
            where: {
                status: RepaymentStatus.OVERDUE,
                dueDate: {
                    [Op.lt]: new Date(),
                },
            },
            include: [
                {
                    model: Loan,
                    as: "loan",
                    where: {
                        status: {
                            [Op.in]: [LoanStatus.ACTIVE, LoanStatus.DEFAULTED],
                        },
                    },
                    include: [{ model: LoanProduct, as: "loanProduct" }],
                },
            ],
        });

        let penaltiesApplied = 0;
        let totalAmount = 0;

        for (const schedule of overdueSchedules) {
            const today = new Date();
            const daysOverdue = Math.floor(
                (today.getTime() - schedule.dueDate.getTime()) /
                    (1000 * 60 * 60 * 24)
            );

            // Check if penalty already applied for this schedule today
            const existingPenalty = await Penalty.findOne({
                where: {
                    repaymentScheduleId: schedule.id,
                    appliedAt: {
                        [Op.gte]: new Date(
                            today.getFullYear(),
                            today.getMonth(),
                            today.getDate()
                        ),
                    },
                },
            });

            if (existingPenalty) {
                continue; // Skip if penalty already applied today
            }

            const penaltyAmount = await this.calculatePenalty({
                loanId: schedule.loanId,
                repaymentScheduleId: schedule.id,
                daysOverdue,
            });

            if (penaltyAmount > 0) {
                await this.applyPenalty(
                    {
                        loanId: schedule.loanId,
                        repaymentScheduleId: schedule.id,
                        amount: penaltyAmount,
                        penaltyType: PenaltyType.LATE_PAYMENT,
                        reason: `Late payment penalty for ${daysOverdue} days overdue`,
                        daysOverdue,
                        status: PenaltyStatus.APPLIED,
                        appliedAt: new Date(),
                    },
                    "system" // System-generated penalty
                );

                penaltiesApplied++;
                totalAmount += penaltyAmount;
            }
        }

        return { penaltiesApplied, totalAmount };
    }

    // Waive penalty
    async waivePenalty(
        penaltyId: string,
        reason: string,
        userId: string
    ): Promise<Penalty> {
        const transaction: Transaction = await sequelize.transaction();

        try {
            const penalty = await Penalty.findByPk(penaltyId, { transaction });

            if (!penalty) {
                throw new ApiError(404, "Penalty not found");
            }

            if (penalty.status === PenaltyStatus.WAIVED) {
                throw new ApiError(400, "Penalty already waived");
            }

            if (penalty.status === PenaltyStatus.PAID) {
                throw new ApiError(400, "Cannot waive a paid penalty");
            }

            // Update penalty status
            await penalty.update(
                {
                    status: PenaltyStatus.WAIVED,
                    waivedAt: new Date(),
                    waivedBy: userId,
                    waiverReason: reason,
                },
                { transaction }
            );

            // Reduce loan outstanding if penalty was applied
            if (penalty.status === PenaltyStatus.APPLIED) {
                const loan = await Loan.findByPk(penalty.loanId, {
                    transaction,
                });
                if (loan) {
                    await loan.update(
                        {
                            totalOutstanding: Math.max(
                                0,
                                loan.totalOutstanding - penalty.amount
                            ),
                        },
                        { transaction }
                    );
                }
            }

            await transaction.commit();
            return penalty;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    // Mark penalty as paid
    async markPenaltyAsPaid(penaltyId: string): Promise<Penalty> {
        const penalty = await Penalty.findByPk(penaltyId);

        if (!penalty) {
            throw new ApiError(404, "Penalty not found");
        }

        if (penalty.status === PenaltyStatus.PAID) {
            throw new ApiError(400, "Penalty already marked as paid");
        }

        if (penalty.status === PenaltyStatus.WAIVED) {
            throw new ApiError(400, "Cannot mark waived penalty as paid");
        }

        await penalty.update({
            status: PenaltyStatus.PAID,
            paidAt: new Date(),
        });

        return penalty;
    }

    // Get all penalties with filters
    async getAllPenalties(filters: {
        loanId?: string;
        status?: PenaltyStatus;
        penaltyType?: PenaltyType;
        startDate?: Date;
        endDate?: Date;
        page?: number;
        limit?: number;
    }): Promise<{
        penalties: Penalty[];
        total: number;
        pages: number;
    }> {
        const page = filters.page || 1;
        const limit = filters.limit || 20;
        const offset = (page - 1) * limit;

        const where: any = {};
        if (filters.loanId) where.loanId = filters.loanId;
        if (filters.status) where.status = filters.status;
        if (filters.penaltyType) where.penaltyType = filters.penaltyType;

        if (filters.startDate || filters.endDate) {
            where.appliedAt = {};
            if (filters.startDate) where.appliedAt[Op.gte] = filters.startDate;
            if (filters.endDate) where.appliedAt[Op.lte] = filters.endDate;
        }

        const { rows: penalties, count: total } = await Penalty.findAndCountAll(
            {
                where,
                include: [
                    {
                        model: Loan,
                        as: "loan",
                    },
                ],
                limit,
                offset,
                order: [["appliedAt", "DESC"]],
            }
        );

        return {
            penalties,
            total,
            pages: Math.ceil(total / limit),
        };
    }

    // Get penalties by loan
    async getPenaltiesByLoan(loanId: string): Promise<Penalty[]> {
        const penalties = await Penalty.findAll({
            where: { loanId },
            order: [["appliedAt", "DESC"]],
        });

        return penalties;
    }

    // Get penalty by ID
    async getPenaltyById(penaltyId: string): Promise<Penalty> {
        const penalty = await Penalty.findByPk(penaltyId, {
            include: [
                {
                    model: Loan,
                    as: "loan",
                },
                {
                    model: RepaymentSchedule,
                    as: "repaymentSchedule",
                },
            ],
        });

        if (!penalty) {
            throw new ApiError(404, "Penalty not found");
        }

        return penalty;
    }

    // Get penalty statistics
    async getPenaltyStatistics(filters?: {
        startDate?: Date;
        endDate?: Date;
    }): Promise<any> {
        const where: any = {};

        if (filters?.startDate || filters?.endDate) {
            where.appliedAt = {};
            if (filters.startDate) where.appliedAt[Op.gte] = filters.startDate;
            if (filters.endDate) where.appliedAt[Op.lte] = filters.endDate;
        }

        const totalPenalties = await Penalty.count({ where });

        const statusBreakdown = await Penalty.findAll({
            attributes: [
                "status",
                [sequelize.fn("COUNT", sequelize.col("id")), "count"],
                [sequelize.fn("SUM", sequelize.col("amount")), "totalAmount"],
            ],
            where,
            group: ["status"],
            raw: true,
        });

        const typeBreakdown = await Penalty.findAll({
            attributes: [
                "penaltyType",
                [sequelize.fn("COUNT", sequelize.col("id")), "count"],
                [sequelize.fn("SUM", sequelize.col("amount")), "totalAmount"],
            ],
            where,
            group: ["penaltyType"],
            raw: true,
        });

        const totalAmount = await Penalty.sum("amount", { where });

        return {
            totalPenalties,
            totalAmount: totalAmount || 0,
            statusBreakdown,
            typeBreakdown,
        };
    }

    // Get loans with pending penalties
    async getLoansWithPendingPenalties(): Promise<any[]> {
        const penalties = await Penalty.findAll({
            where: { status: PenaltyStatus.PENDING },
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
                    ],
                },
            ],
        });

        return penalties;
    }
}

export default new PenaltyService();
