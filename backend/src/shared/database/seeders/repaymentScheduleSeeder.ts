import RepaymentSchedule, {
    RepaymentStatus,
} from "../../../modules/repayment-schedules/repayment-schedule.model";
import Loan, { LoanStatus } from "../../../modules/loans/loan.model";

/**
 * Seed repayment schedules for active and completed loans
 */
export const seedRepaymentSchedules = async () => {
    try {
        console.log("Starting repayment schedule seeding...");

        // Fetch loans that need repayment schedules
        const loans = await Loan.findAll({
            where: {
                status: [
                    LoanStatus.ACTIVE,
                    LoanStatus.COMPLETED,
                    LoanStatus.DEFAULTED,
                ],
            },
        });

        if (loans.length === 0) {
            console.log(
                "No active loans found. Please create and disburse loans first."
            );
            return;
        }

        // Check if repayment schedules already exist
        const existingCount = await RepaymentSchedule.count();
        if (existingCount > 0) {
            console.log(
                `${existingCount} repayment schedules already exist. Skipping seeding.`
            );
            return;
        }

        const schedules = [];
        const now = new Date();

        // Create repayment schedules for each loan
        for (const loan of loans) {
            const tenure = loan.tenure;
            const totalPayable = Number(loan.totalPayable);
            const installmentAmount = totalPayable / tenure;
            const principalPerInstallment = Number(loan.principalAmount) / tenure;
            const interestPerInstallment = Number(loan.totalInterest) / tenure;

            // Calculate how many installments should be paid based on loan status
            const totalPaid = Number(loan.totalPaid);
            const paidInstallments = Math.floor(totalPaid / installmentAmount);

            // Create schedule for each installment
            for (let i = 1; i <= tenure; i++) {
                const dueDate = new Date(loan.startDate);
                
                // Add months or weeks based on tenure type
                if (loan.tenureType === "monthly") {
                    dueDate.setMonth(dueDate.getMonth() + i);
                } else if (loan.tenureType === "weekly") {
                    dueDate.setDate(dueDate.getDate() + (i * 7));
                } else {
                    // daily
                    dueDate.setDate(dueDate.getDate() + i);
                }

                // Determine status based on installment number
                let status: RepaymentStatus;
                let paidAmount = 0;
                let paidDate: Date | undefined;

                if (i < paidInstallments) {
                    // Fully paid installments
                    status = RepaymentStatus.PAID;
                    paidAmount = installmentAmount;
                    paidDate = new Date(dueDate.getTime() - Math.random() * 5 * 24 * 60 * 60 * 1000); // Paid within 5 days of due date
                } else if (i === paidInstallments) {
                    // Last paid or partially paid
                    const remainingPaid = totalPaid - (paidInstallments - 1) * installmentAmount;
                    if (remainingPaid >= installmentAmount) {
                        status = RepaymentStatus.PAID;
                        paidAmount = installmentAmount;
                        paidDate = new Date(dueDate.getTime() - Math.random() * 5 * 24 * 60 * 60 * 1000);
                    } else if (remainingPaid > 0) {
                        status = RepaymentStatus.PARTIALLY_PAID;
                        paidAmount = remainingPaid;
                    } else {
                        status = dueDate < now ? RepaymentStatus.OVERDUE : RepaymentStatus.PENDING;
                        paidAmount = 0;
                    }
                } else {
                    // Future or overdue unpaid installments
                    status = dueDate < now ? RepaymentStatus.OVERDUE : RepaymentStatus.PENDING;
                    paidAmount = 0;
                }

                const outstandingAmount = installmentAmount - paidAmount;

                const schedule = {
                    loanId: loan.id,
                    installmentNumber: i,
                    dueDate,
                    principalAmount: principalPerInstallment,
                    interestAmount: interestPerInstallment,
                    totalAmount: installmentAmount,
                    paidAmount,
                    outstandingAmount,
                    status,
                    paidDate,
                    notes: status === RepaymentStatus.PAID 
                        ? `Installment ${i} of ${tenure} - Paid on time`
                        : status === RepaymentStatus.OVERDUE
                        ? `Installment ${i} of ${tenure} - Overdue`
                        : status === RepaymentStatus.PARTIALLY_PAID
                        ? `Installment ${i} of ${tenure} - Partially paid`
                        : `Installment ${i} of ${tenure}`,
                };

                schedules.push(schedule);
            }
        }

        if (schedules.length === 0) {
            console.log("No repayment schedules to seed.");
            return;
        }

        // Bulk create all schedules
        await RepaymentSchedule.bulkCreate(schedules);

        console.log(
            `Successfully seeded ${schedules.length} repayment schedules!`
        );

        // Log summary by status
        const summary = schedules.reduce(
            (acc, schedule) => {
                acc[schedule.status] = (acc[schedule.status] || 0) + 1;
                return acc;
            },
            {} as Record<string, number>
        );

        console.log("\nRepayment Schedules Summary:");
        Object.entries(summary).forEach(([status, count]) => {
            console.log(`  - ${status}: ${count}`);
        });

        // Financial summary
        const totalScheduled = schedules.reduce(
            (sum, s) => sum + s.totalAmount,
            0
        );
        const totalPaidAmount = schedules.reduce(
            (sum, s) => sum + s.paidAmount,
            0
        );
        const totalOutstanding = schedules.reduce(
            (sum, s) => sum + s.outstandingAmount,
            0
        );

        console.log("\nFinancial Summary:");
        console.log(`  - Total Scheduled: ${totalScheduled.toFixed(2)}`);
        console.log(`  - Total Paid: ${totalPaidAmount.toFixed(2)}`);
        console.log(`  - Total Outstanding: ${totalOutstanding.toFixed(2)}`);

        return schedules;
    } catch (error) {
        console.error("Error seeding repayment schedules:", error);
        throw error;
    }
};

// Run seeder if executed directly
if (require.main === module) {
    seedRepaymentSchedules()
        .then(() => {
            console.log("Repayment schedule seeding completed successfully!");
            process.exit(0);
        })
        .catch((error) => {
            console.error("Repayment schedule seeding failed:", error);
            process.exit(1);
        });
}
