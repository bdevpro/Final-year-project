import Penalty, {
    PenaltyType,
    PenaltyStatus,
} from "../../../modules/penalties/penalty.model";
import RepaymentSchedule, {
    RepaymentStatus,
} from "../../../modules/repayment-schedules/repayment-schedule.model";
import Loan from "../../../modules/loans/loan.model";
import LoanProduct from "../../../modules/loan-products/loan-product.model";
import User from "../../../modules/auth/user.model";

/**
 * Seed penalties for overdue repayment schedules
 */
export const seedPenalties = async () => {
    try {
        console.log("Starting penalty seeding...");

        // Fetch overdue schedules
        const overdueSchedules = await RepaymentSchedule.findAll({
            where: {
                status: RepaymentStatus.OVERDUE,
            },
        });

        if (overdueSchedules.length === 0) {
            console.log(
                "No overdue schedules found. No penalties to generate."
            );
            return;
        }

        // Get loan products for penalty rates
        const loanProducts = await LoanProduct.findAll();
        const productMap = new Map(
            loanProducts.map((p) => [p.id, p])
        );

        // Get loans
        const loanIds = [...new Set(overdueSchedules.map((s) => s.loanId))];
        const loans = await Loan.findAll({
            where: {
                id: loanIds,
            },
        });
        const loanMap = new Map(loans.map((l) => [l.id, l]));

        // Get officers
        const officers = await User.findAll({
            where: {
                role: ["LOAN_OFFICER", "FINANCE_OFFICER"],
            },
        });

        // Check if penalties already exist
        const existingCount = await Penalty.count();
        if (existingCount > 0) {
            console.log(
                `${existingCount} penalties already exist. Skipping seeding.`
            );
            return;
        }

        const penalties = [];
        const now = new Date();

        // Create penalties for overdue schedules
        for (const schedule of overdueSchedules) {
            const loan = loanMap.get(schedule.loanId);
            if (!loan) continue;

            const loanProduct = productMap.get(loan.loanProductId);
            if (!loanProduct) continue;

            // Calculate days overdue
            const daysOverdue = Math.ceil(
                (now.getTime() - schedule.dueDate.getTime()) /
                    (1000 * 60 * 60 * 24)
            );

            if (daysOverdue <= 0) continue;

            const penaltyRate = Number(loanProduct.penaltyRate);
            const outstandingAmount = Number(schedule.outstandingAmount);

            // Calculate penalty amount (penaltyRate% per day on outstanding)
            const penaltyAmount = (outstandingAmount * penaltyRate * daysOverdue) / 100;

            // Determine penalty type
            let penaltyType: PenaltyType;
            if (daysOverdue > 90) {
                penaltyType = PenaltyType.DEFAULT;
            } else if (daysOverdue > 30) {
                penaltyType = PenaltyType.MISSED_PAYMENT;
            } else {
                penaltyType = PenaltyType.LATE_PAYMENT;
            }

            // Random status - most are applied, some might be waived
            const statusRand = Math.random();
            let status: PenaltyStatus;
            let waivedAt: Date | undefined;
            let waivedBy: string | undefined;
            let waiverReason: string | undefined;

            if (statusRand < 0.85) {
                status = PenaltyStatus.APPLIED;
            } else if (statusRand < 0.95) {
                status = PenaltyStatus.PAID;
            } else {
                status = PenaltyStatus.WAIVED;
                waivedAt = new Date(
                    now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000
                );
                waivedBy =
                    officers.length > 0
                        ? officers[Math.floor(Math.random() * officers.length)]
                              .id
                        : undefined;
                waiverReason = [
                    "Borrower in financial hardship",
                    "First-time late payment - goodwill waiver",
                    "Natural disaster impact",
                    "Medical emergency",
                    "Administrative error",
                ][Math.floor(Math.random() * 5)];
            }

            const appliedAt = new Date(
                schedule.dueDate.getTime() +
                    daysOverdue * 24 * 60 * 60 * 1000
            );

            const appliedBy =
                officers.length > 0
                    ? officers[Math.floor(Math.random() * officers.length)].id
                    : undefined;

            const paidAt =
                status === PenaltyStatus.PAID
                    ? new Date(
                          appliedAt.getTime() +
                              Math.random() * 14 * 24 * 60 * 60 * 1000
                      )
                    : undefined;

            const penalty = {
                loanId: loan.id,
                repaymentScheduleId: schedule.id,
                amount: Math.round(penaltyAmount * 100) / 100,
                penaltyType,
                reason: `${penaltyType.replace("_", " ")} - ${daysOverdue} days overdue`,
                daysOverdue,
                penaltyRate,
                status,
                appliedAt,
                appliedBy,
                waivedAt,
                waivedBy,
                waiverReason,
                paidAt,
                notes:
                    status === PenaltyStatus.WAIVED
                        ? `Penalty waived: ${waiverReason}`
                        : status === PenaltyStatus.PAID
                        ? `Penalty paid`
                        : `Penalty applied for ${daysOverdue} days overdue`,
            };

            penalties.push(penalty);
        }

        if (penalties.length === 0) {
            console.log("No penalties to seed.");
            return;
        }

        // Bulk create all penalties
        await Penalty.bulkCreate(penalties);

        console.log(`Successfully seeded ${penalties.length} penalties!`);

        // Log summary by type
        const typeSummary = penalties.reduce(
            (acc, penalty) => {
                acc[penalty.penaltyType] = (acc[penalty.penaltyType] || 0) + 1;
                return acc;
            },
            {} as Record<string, number>
        );

        console.log("\nPenalties by Type:");
        Object.entries(typeSummary).forEach(([type, count]) => {
            console.log(`  - ${type}: ${count}`);
        });

        // Log summary by status
        const statusSummary = penalties.reduce(
            (acc, penalty) => {
                acc[penalty.status] = (acc[penalty.status] || 0) + 1;
                return acc;
            },
            {} as Record<string, number>
        );

        console.log("\nPenalties by Status:");
        Object.entries(statusSummary).forEach(([status, count]) => {
            console.log(`  - ${status}: ${count}`);
        });

        // Financial summary
        const totalPenalties = penalties.reduce(
            (sum, p) => sum + p.amount,
            0
        );
        const appliedPenalties = penalties
            .filter((p) => p.status === PenaltyStatus.APPLIED)
            .reduce((sum, p) => sum + p.amount, 0);
        const paidPenalties = penalties
            .filter((p) => p.status === PenaltyStatus.PAID)
            .reduce((sum, p) => sum + p.amount, 0);
        const waivedPenalties = penalties
            .filter((p) => p.status === PenaltyStatus.WAIVED)
            .reduce((sum, p) => sum + p.amount, 0);

        console.log("\nFinancial Summary:");
        console.log(`  - Total Penalties: ${totalPenalties.toFixed(2)}`);
        console.log(`  - Applied (Outstanding): ${appliedPenalties.toFixed(2)}`);
        console.log(`  - Paid: ${paidPenalties.toFixed(2)}`);
        console.log(`  - Waived: ${waivedPenalties.toFixed(2)}`);

        return penalties;
    } catch (error) {
        console.error("Error seeding penalties:", error);
        throw error;
    }
};

// Run seeder if executed directly
if (require.main === module) {
    seedPenalties()
        .then(() => {
            console.log("Penalty seeding completed successfully!");
            process.exit(0);
        })
        .catch((error) => {
            console.error("Penalty seeding failed:", error);
            process.exit(1);
        });
}
