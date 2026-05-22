import Loan, {
    LoanStatus,
    DisbursementMethod,
} from "../../../modules/loans/loan.model";
import LoanApplication from "../../../modules/loan-applications/loan-application.model";
import LoanProduct from "../../../modules/loan-products/loan-product.model";
import User from "../../../modules/auth/user.model";
import { LoanApplicationStatus } from "../../constants/status";

/**
 * Seed loans from approved loan applications
 */
export const seedLoans = async () => {
    try {
        console.log("Starting loan seeding...");

        // Fetch approved loan applications
        const approvedApplications = await LoanApplication.findAll({
            where: { status: LoanApplicationStatus.APPROVED },
        });

        if (approvedApplications.length === 0) {
            console.log(
                "No approved loan applications found. Please ensure loan applications are approved first."
            );
            return;
        }

        // Fetch all loan products
        const loanProducts = await LoanProduct.findAll();
        const loanProductMap = new Map(
            loanProducts.map(product => [product.id, product])
        );

        // Get loan officers and finance officers for approval/disbursement
        const officers = await User.findAll({
            where: {
                role: ["LOAN_OFFICER", "FINANCE_OFFICER"],
            },
        });

        if (officers.length === 0) {
            console.log(
                "Warning: No loan officers found. Using system for approvals."
            );
        }

        // Check if loans already exist
        const existingCount = await Loan.count();
        if (existingCount > 0) {
            console.log(
                `${existingCount} loans already exist. Skipping seeding.`
            );
            return;
        }

        const loans = [];
        const now = new Date();

        // Create loans from approved applications
        for (const application of approvedApplications) {
            const loanProduct = loanProductMap.get(application.loanProductId);

            if (!loanProduct) {
                console.log(
                    `Skipping application ${application.id} - loan product not found`
                );
                continue;
            }

            const principalAmount = Number(application.requestedAmount);
            const interestRate = Number(loanProduct.interestRate);
            const tenure = application.tenure;

            // Calculate total interest based on interest type
            let totalInterest = 0;
            if (loanProduct.interestType === "flat") {
                totalInterest =
                    (principalAmount * interestRate * tenure) / (100 * 12);
            } else {
                // Simple reducing balance approximation
                totalInterest =
                    (principalAmount * interestRate * tenure) / (100 * 12 * 2);
            }

            const totalPayable = principalAmount + totalInterest;

            // Random status distribution
            const statusRand = Math.random();
            let status: LoanStatus;
            if (statusRand < 0.3) {
                status = LoanStatus.PENDING_DISBURSEMENT;
            } else if (statusRand < 0.8) {
                status = LoanStatus.ACTIVE;
            } else if (statusRand < 0.95) {
                status = LoanStatus.COMPLETED;
            } else {
                status = LoanStatus.DEFAULTED;
            }

            // For disbursed loans
            const isDisbursed = status !== LoanStatus.PENDING_DISBURSEMENT;
            const disbursedAmount = isDisbursed ? principalAmount : 0;
            const disbursementDate = isDisbursed
                ? new Date(
                      now.getTime() -
                          Math.floor(Math.random() * 60 * 24 * 60 * 60 * 1000)
                  ) // Within last 60 days
                : undefined;

            // Random disbursement method
            const disbursementMethods: DisbursementMethod[] = [
                DisbursementMethod.CASH,
                DisbursementMethod.BANK_TRANSFER,
                DisbursementMethod.MOBILE_MONEY,
                DisbursementMethod.CHEQUE,
            ];
            const disbursementMethod = isDisbursed
                ? disbursementMethods[
                      Math.floor(Math.random() * disbursementMethods.length)
                  ]
                : undefined;

            const disbursementReference = isDisbursed
                ? `DISB-${Date.now()}-${Math.floor(Math.random() * 10000)}`
                : undefined;

            const disbursedBy =
                isDisbursed && officers.length > 0
                    ? officers[Math.floor(Math.random() * officers.length)].id
                    : undefined;

            // Calculate payment progress
            let totalPaid = 0;
            if (status === LoanStatus.ACTIVE) {
                totalPaid =
                    Math.floor((Math.random() * 0.6 * totalPayable) / 100) *
                    100; // 0-60% paid
            } else if (status === LoanStatus.COMPLETED) {
                totalPaid = totalPayable;
            } else if (status === LoanStatus.DEFAULTED) {
                totalPaid =
                    Math.floor((Math.random() * 0.4 * totalPayable) / 100) *
                    100; // 0-40% paid
            }

            const totalOutstanding = totalPayable - totalPaid;

            // Calculate dates
            const startDate = disbursementDate || new Date();
            const expectedEndDate = new Date(startDate);
            expectedEndDate.setMonth(expectedEndDate.getMonth() + tenure);

            const actualEndDate =
                status === LoanStatus.COMPLETED
                    ? new Date(
                          startDate.getTime() +
                              tenure * 30 * 24 * 60 * 60 * 1000
                      )
                    : undefined;

            // Next payment calculation
            const monthlyPayment = totalPayable / tenure;
            const nextPaymentDate =
                status === LoanStatus.ACTIVE
                    ? new Date(
                          startDate.getTime() +
                              Math.ceil(totalPaid / monthlyPayment) *
                                  30 *
                                  24 *
                                  60 *
                                  60 *
                                  1000
                      )
                    : undefined;

            const nextPaymentAmount =
                status === LoanStatus.ACTIVE
                    ? Math.min(monthlyPayment, totalOutstanding)
                    : undefined;

            const approvedBy =
                officers.length > 0
                    ? officers[Math.floor(Math.random() * officers.length)].id
                    : "system";

            const approvalDate = new Date(
                now.getTime() -
                    Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)
            ); // Within last 7 days

            const loan = {
                loanApplicationId: application.id,
                borrowerId: application.borrowerId,
                loanProductId: application.loanProductId,
                principalAmount,
                interestRate,
                interestType: loanProduct.interestType,
                tenure,
                tenureType:
                    loanProduct.repaymentFrequency === "weekly"
                        ? ("weekly" as const)
                        : ("monthly" as const),
                totalInterest,
                totalPayable,
                status,
                disbursedAmount,
                disbursementDate,
                disbursementMethod,
                disbursementReference,
                disbursedBy,
                disbursementNotes: isDisbursed
                    ? `Disbursed via ${disbursementMethod}`
                    : undefined,
                totalPaid,
                totalOutstanding,
                nextPaymentDate,
                nextPaymentAmount,
                startDate,
                expectedEndDate,
                actualEndDate,
                approvedBy,
                approvalDate,
                notes: `Loan created from application ${application.id}`,
            };

            loans.push(loan);
        }

        if (loans.length === 0) {
            console.log("No loans to seed.");
            return;
        }

        // Bulk create all loans
        await Loan.bulkCreate(loans);

        console.log(`Successfully seeded ${loans.length} loans!`);

        // Log summary by status
        const summary = loans.reduce((acc, loan) => {
            acc[loan.status] = (acc[loan.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        console.log("\nLoans Summary:");
        Object.entries(summary).forEach(([status, count]) => {
            console.log(`  - ${status}: ${count}`);
        });

        // Calculate financial summary
        const totalPrincipal = loans.reduce(
            (sum, loan) => sum + loan.principalAmount,
            0
        );
        const totalDisbursed = loans.reduce(
            (sum, loan) => sum + loan.disbursedAmount,
            0
        );
        const totalPayable = loans.reduce(
            (sum, loan) => sum + loan.totalPayable,
            0
        );
        const totalPaid = loans.reduce((sum, loan) => sum + loan.totalPaid, 0);
        const totalOutstanding = loans.reduce(
            (sum, loan) => sum + loan.totalOutstanding,
            0
        );

        console.log("\nFinancial Summary:");
        console.log(`  - Total Principal: ${totalPrincipal.toFixed(2)}`);
        console.log(`  - Total Disbursed: ${totalDisbursed.toFixed(2)}`);
        console.log(`  - Total Payable: ${totalPayable.toFixed(2)}`);
        console.log(`  - Total Paid: ${totalPaid.toFixed(2)}`);
        console.log(`  - Total Outstanding: ${totalOutstanding.toFixed(2)}`);

        return loans;
    } catch (error) {
        console.error("Error seeding loans:", error);
        throw error;
    }
};

// Run seeder if executed directly
if (require.main === module) {
    seedLoans()
        .then(() => {
            console.log("Loan seeding completed successfully!");
            process.exit(0);
        })
        .catch(error => {
            console.error("Loan seeding failed:", error);
            process.exit(1);
        });
}
