import Payment, {
    PaymentMethod,
    PaymentStatus,
} from "../../../modules/payments/payment.model";
import Loan, { LoanStatus } from "../../../modules/loans/loan.model";
import RepaymentSchedule, {
    RepaymentStatus,
} from "../../../modules/repayment-schedules/repayment-schedule.model";
import User from "../../../modules/auth/user.model";

/**
 * Seed payments for loans with paid schedules
 */
export const seedPayments = async () => {
    try {
        console.log("Starting payment seeding...");

        // Fetch loans that have payments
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
            console.log("No loans found for payment seeding.");
            return;
        }

        // Get officers for payment processing
        const officers = await User.findAll({
            where: {
                role: ["LOAN_OFFICER", "FINANCE_OFFICER", "ACCOUNTANT"],
            },
        });

        // Check if payments already exist
        const existingCount = await Payment.count();
        if (existingCount > 0) {
            console.log(
                `${existingCount} payments already exist. Skipping seeding.`
            );
            return;
        }

        const payments = [];
        const paymentMethods: PaymentMethod[] = [
            PaymentMethod.CASH,
            PaymentMethod.BANK_TRANSFER,
            PaymentMethod.MOBILE_MONEY,
            PaymentMethod.CHEQUE,
            PaymentMethod.CARD,
        ];

        // Create payments for each loan based on totalPaid
        for (const loan of loans) {
            const totalPaid = Number(loan.totalPaid);

            if (totalPaid <= 0) continue;

            // Fetch paid schedules for this loan
            const paidSchedules = await RepaymentSchedule.findAll({
                where: {
                    loanId: loan.id,
                    status: [
                        RepaymentStatus.PAID,
                        RepaymentStatus.PARTIALLY_PAID,
                    ],
                },
                order: [["installmentNumber", "ASC"]],
            });

            if (paidSchedules.length === 0) continue;

            // Create payment transactions
            // Group payments by schedule (some schedules might have multiple payments)
            for (const schedule of paidSchedules) {
                const paidAmount = Number(schedule.paidAmount);
                if (paidAmount <= 0) continue;

                // Calculate payment allocation
                const principalAmount = Number(schedule.principalAmount);
                const interestAmount = Number(schedule.interestAmount);
                const totalScheduleAmount = principalAmount + interestAmount;

                const paymentRatio = paidAmount / totalScheduleAmount;
                const principalPaid = principalAmount * paymentRatio;
                const interestPaid = interestAmount * paymentRatio;

                const paymentMethod =
                    paymentMethods[
                        Math.floor(Math.random() * paymentMethods.length)
                    ];

                // Most payments are completed
                const status =
                    Math.random() < 0.95
                        ? PaymentStatus.COMPLETED
                        : PaymentStatus.PENDING;

                const paymentDate = schedule.paidDate || new Date();

                const transactionReference = `PAY-${paymentDate.getFullYear()}${String(
                    paymentDate.getMonth() + 1
                ).padStart(2, "0")}-${Math.floor(Math.random() * 100000)}`;

                const receivedBy =
                    officers.length > 0
                        ? officers[Math.floor(Math.random() * officers.length)]
                              .id
                        : undefined;

                const verifiedBy =
                    status === PaymentStatus.COMPLETED && officers.length > 0
                        ? officers[Math.floor(Math.random() * officers.length)]
                              .id
                        : undefined;

                const verificationDate =
                    status === PaymentStatus.COMPLETED
                        ? new Date(
                              paymentDate.getTime() +
                                  Math.random() * 2 * 24 * 60 * 60 * 1000
                          ) // Within 2 days
                        : undefined;

                const payment = {
                    loanId: loan.id,
                    borrowerId: loan.borrowerId,
                    amount: paidAmount,
                    paymentMethod,
                    paymentDate,
                    transactionReference,
                    status,
                    principalPaid,
                    interestPaid,
                    penaltyPaid: 0, // Will be updated in penalty seeder
                    receivedBy,
                    verifiedBy,
                    verificationDate,
                    notes: `Payment for installment ${schedule.installmentNumber} via ${paymentMethod}`,
                };

                payments.push(payment);
            }
        }

        if (payments.length === 0) {
            console.log("No payments to seed.");
            return;
        }

        // Bulk create all payments
        await Payment.bulkCreate(payments);

        console.log(`Successfully seeded ${payments.length} payments!`);

        // Log summary by method
        const methodSummary = payments.reduce((acc, payment) => {
            acc[payment.paymentMethod] = (acc[payment.paymentMethod] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        console.log("\nPayments by Method:");
        Object.entries(methodSummary).forEach(([method, count]) => {
            console.log(`  - ${method}: ${count}`);
        });

        // Log summary by status
        const statusSummary = payments.reduce((acc, payment) => {
            acc[payment.status] = (acc[payment.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        console.log("\nPayments by Status:");
        Object.entries(statusSummary).forEach(([status, count]) => {
            console.log(`  - ${status}: ${count}`);
        });

        // Financial summary
        const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
        const totalPrincipal = payments.reduce(
            (sum, p) => sum + p.principalPaid,
            0
        );
        const totalInterest = payments.reduce(
            (sum, p) => sum + p.interestPaid,
            0
        );

        console.log("\nFinancial Summary:");
        console.log(`  - Total Payment Amount: ${totalAmount.toFixed(2)}`);
        console.log(`  - Total Principal Paid: ${totalPrincipal.toFixed(2)}`);
        console.log(`  - Total Interest Paid: ${totalInterest.toFixed(2)}`);

        return payments;
    } catch (error) {
        console.error("Error seeding payments:", error);
        throw error;
    }
};

// Run seeder if executed directly
if (require.main === module) {
    seedPayments()
        .then(() => {
            console.log("Payment seeding completed successfully!");
            process.exit(0);
        })
        .catch(error => {
            console.error("Payment seeding failed:", error);
            process.exit(1);
        });
}
