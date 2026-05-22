import RepaymentSchedule, { RepaymentStatus } from "./repayment-schedule.model";
import Loan from "../loans/loan.model";
import { ApiError } from "../../shared/utils/ApiError";
import { Op } from "sequelize";
import Borrower from "../borrowers/borrower.model";

interface GenerateScheduleData {
    loanId: string;
}

interface Installment {
    installmentNumber: number;
    dueDate: Date;
    principalAmount: number;
    interestAmount: number;
    totalAmount: number;
}

class RepaymentScheduleService {
    // Generate repayment schedule for a loan
    async generateSchedule(
        data: GenerateScheduleData,
    ): Promise<RepaymentSchedule[]> {
        const loan = await Loan.findByPk(data.loanId);

        if (!loan) {
            throw new ApiError(404, "Loan not found");
        }

        // Check if schedule already exists
        const existingSchedule = await RepaymentSchedule.findOne({
            where: { loanId: data.loanId },
        });

        if (existingSchedule) {
            throw new ApiError(
                400,
                "Repayment schedule already exists for this loan",
            );
        }

        // Generate installments based on interest type
        const installments = this.calculateInstallments(loan);

        // Create repayment schedule records
        const schedules = await RepaymentSchedule.bulkCreate(
            installments.map(inst => ({
                loanId: loan.id,
                installmentNumber: inst.installmentNumber,
                dueDate: inst.dueDate,
                principalAmount: inst.principalAmount,
                interestAmount: inst.interestAmount,
                totalAmount: inst.totalAmount,
                outstandingAmount: inst.totalAmount,
                status: RepaymentStatus.PENDING,
            })),
        );

        // Update loan with next payment details
        if (schedules.length > 0) {
            await loan.update({
                nextPaymentDate: schedules[0].dueDate,
                nextPaymentAmount: schedules[0].totalAmount,
            });
        }

        return schedules;
    }

    // Calculate installments based on loan details
    private calculateInstallments(loan: Loan): Installment[] {
        const installments: Installment[] = [];

        if (loan.interestType === "flat") {
            // Flat interest: Equal installments
            installments.push(...this.calculateFlatInstallments(loan));
        } else {
            // Reducing balance: Decreasing interest
            installments.push(...this.calculateReducingInstallments(loan));
        }

        return installments;
    }

    // Calculate flat interest installments
    private calculateFlatInstallments(loan: Loan): Installment[] {
        const installments: Installment[] = [];
        const numberOfInstallments = this.getNumberOfInstallments(
            loan.tenure,
            loan.tenureType,
        );

        const principalPerInstallment =
            loan.principalAmount / numberOfInstallments;
        const interestPerInstallment =
            loan.totalInterest / numberOfInstallments;
        const totalPerInstallment =
            principalPerInstallment + interestPerInstallment;

        for (let i = 1; i <= numberOfInstallments; i++) {
            const dueDate = this.calculateDueDate(
                loan.startDate,
                i,
                loan.tenureType,
            );

            installments.push({
                installmentNumber: i,
                dueDate,
                principalAmount: Number(principalPerInstallment.toFixed(2)),
                interestAmount: Number(interestPerInstallment.toFixed(2)),
                totalAmount: Number(totalPerInstallment.toFixed(2)),
            });
        }

        return installments;
    }

    // Calculate reducing balance installments
    private calculateReducingInstallments(loan: Loan): Installment[] {
        const installments: Installment[] = [];
        const numberOfInstallments = this.getNumberOfInstallments(
            loan.tenure,
            loan.tenureType,
        );

        const monthlyRate = loan.interestRate / 100 / 12;
        let remainingPrincipal = loan.principalAmount;

        // EMI formula for reducing balance
        const emi =
            (loan.principalAmount *
                monthlyRate *
                Math.pow(1 + monthlyRate, numberOfInstallments)) /
            (Math.pow(1 + monthlyRate, numberOfInstallments) - 1);

        for (let i = 1; i <= numberOfInstallments; i++) {
            const interestAmount = remainingPrincipal * monthlyRate;
            const principalAmount = emi - interestAmount;

            const dueDate = this.calculateDueDate(
                loan.startDate,
                i,
                loan.tenureType,
            );

            installments.push({
                installmentNumber: i,
                dueDate,
                principalAmount: Number(principalAmount.toFixed(2)),
                interestAmount: Number(interestAmount.toFixed(2)),
                totalAmount: Number(emi.toFixed(2)),
            });

            remainingPrincipal -= principalAmount;
        }

        return installments;
    }

    // Get schedule for a loan
    async getScheduleByLoanId(loanId: string): Promise<RepaymentSchedule[]> {
        const schedules = await RepaymentSchedule.findAll({
            where: { loanId },
            order: [["installmentNumber", "ASC"]],
        });

        return schedules;
    }

    // Get specific installment
    async getInstallment(scheduleId: string): Promise<RepaymentSchedule> {
        const schedule = await RepaymentSchedule.findByPk(scheduleId);

        if (!schedule) {
            throw new ApiError(404, "Repayment schedule not found");
        }

        return schedule;
    }

    // Get overdue installments
    async getOverdueInstallments(
        loanId?: string,
    ): Promise<RepaymentSchedule[]> {
        const today = new Date();
        const where: any = {
            dueDate: { [Op.lt]: today },
            status: {
                [Op.in]: [
                    RepaymentStatus.PENDING,
                    RepaymentStatus.PARTIALLY_PAID,
                ],
            },
        };

        if (loanId) {
            where.loanId = loanId;
        }

        const schedules = await RepaymentSchedule.findAll({
            where,
            include: [{ model: Loan, as: "loan" }],
            order: [["dueDate", "ASC"]],
        });

        return schedules;
    }

    // Get upcoming installments (due soon but not overdue)
    async getUpcomingInstallments(
        loanId?: string,
        limit?: number,
    ): Promise<RepaymentSchedule[]> {
        const today = new Date();
        const where: any = {
            dueDate: { [Op.gte]: today },
            status: {
                [Op.in]: [
                    RepaymentStatus.PENDING,
                    RepaymentStatus.PARTIALLY_PAID,
                ],
            },
        };

        if (loanId) {
            where.loanId = loanId;
        }

        const schedules = await RepaymentSchedule.findAll({
            where,
            include: [
                {
                    model: Loan,
                    as: "loan",
                    include: [
                        {
                            model: Borrower,
                            as: "borrower",
                            attributes: [
                                "id",
                                "firstName",
                                "middleName",
                                "lastName",
                                "phone",
                            ],
                        },
                    ],
                },
            ],
            order: [["dueDate", "ASC"]],
            limit: limit || undefined,
        });

        return schedules;
    }

    // Update installment status (called by payment module)
    async updateInstallmentPayment(
        scheduleId: string,
        paidAmount: number,
        paidDate: Date,
        notes?: string,
    ): Promise<RepaymentSchedule> {
        const schedule = await RepaymentSchedule.findByPk(scheduleId);

        if (!schedule) {
            throw new ApiError(404, "Repayment schedule not found");
        }

        const newPaidAmount = schedule.paidAmount + paidAmount;
        const outstandingAmount = schedule.totalAmount - newPaidAmount;

        let status: RepaymentStatus;
        if (outstandingAmount <= 0) {
            status = RepaymentStatus.PAID;
        } else if (newPaidAmount > 0) {
            status = RepaymentStatus.PARTIALLY_PAID;
        } else {
            status =
                new Date() > schedule.dueDate
                    ? RepaymentStatus.OVERDUE
                    : RepaymentStatus.PENDING;
        }

        await schedule.update({
            paidAmount: newPaidAmount,
            outstandingAmount: Math.max(0, outstandingAmount),
            status,
            paidDate:
                status === RepaymentStatus.PAID ? paidDate : schedule.paidDate,
            notes,
        });

        // Update loan's next payment details
        await this.updateLoanNextPayment(schedule.loanId);

        return schedule;
    }

    // Update loan's next payment information
    private async updateLoanNextPayment(loanId: string): Promise<void> {
        const nextSchedule = await RepaymentSchedule.findOne({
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
            order: [["dueDate", "ASC"]],
        });

        const loan = await Loan.findByPk(loanId);
        if (loan) {
            await loan.update({
                nextPaymentDate: nextSchedule?.dueDate,
                nextPaymentAmount: nextSchedule?.outstandingAmount,
            });
        }
    }

    // Helper: Get number of installments
    private getNumberOfInstallments(
        tenure: number,
        tenureType: "daily" | "weekly" | "monthly",
    ): number {
        switch (tenureType) {
            case "daily":
                return tenure;
            case "weekly":
                return tenure;
            case "monthly":
                return tenure;
            default:
                return tenure;
        }
    }

    // Helper: Calculate due date for installment
    private calculateDueDate(
        startDate: Date,
        installmentNumber: number,
        tenureType: "daily" | "weekly" | "monthly",
    ): Date {
        const dueDate = new Date(startDate);

        switch (tenureType) {
            case "daily":
                dueDate.setDate(dueDate.getDate() + installmentNumber);
                break;
            case "weekly":
                dueDate.setDate(dueDate.getDate() + installmentNumber * 7);
                break;
            case "monthly":
                dueDate.setMonth(dueDate.getMonth() + installmentNumber);
                break;
        }

        return dueDate;
    }
}

export default new RepaymentScheduleService();
