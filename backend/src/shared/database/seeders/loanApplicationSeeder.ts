import Borrower from "../../../modules/borrowers/borrower.model";
import LoanProduct from "../../../modules/loan-products/loan-product.model";
import LoanApplication from "../../../modules/loan-applications/loan-application.model";
import User from "../../../modules/auth/user.model";
import { LoanApplicationStatus } from "../../constants/status";

/**
 * Seed 15 loan applications with realistic data
 */
export const seedLoanApplications = async () => {
    try {
        console.log("Starting loan application seeding...");

        // Fetch existing borrowers and loan products
        const borrowers = await Borrower.findAll();
        const loanProducts = await LoanProduct.findAll({
            where: { isActive: true },
        });
        const users = await User.findAll({
            where: { role: "LOAN_OFFICER" },
        });

        if (borrowers.length === 0) {
            throw new Error("No borrowers found. Please seed borrowers first.");
        }

        if (loanProducts.length === 0) {
            throw new Error(
                "No loan products found. Please create loan products first."
            );
        }

        // Check if loan applications already exist
        const existingCount = await LoanApplication.count();
        if (existingCount > 0) {
            console.log(
                `${existingCount} loan applications already exist. Skipping seeding.`
            );
            return;
        }

        // Loan purposes for variety
        const purposes = [
            "Business expansion",
            "Purchase inventory",
            "Equipment purchase",
            "Working capital",
            "Emergency expenses",
            "Education fees",
            "Medical expenses",
            "Home renovation",
            "Agricultural investment",
            "Vehicle purchase",
            "Debt consolidation",
            "Wedding expenses",
            "Shop rent payment",
            "Marketing campaign",
            "Technology upgrade",
        ];

        const loanApplications = [];

        // Create 15 loan applications with varying statuses
        for (let i = 0; i < 15; i++) {
            const borrower =
                borrowers[Math.floor(Math.random() * borrowers.length)];
            const loanProduct =
                loanProducts[Math.floor(Math.random() * loanProducts.length)];

            // Calculate requested amount within product limits
            const minAmount = Number(loanProduct.minAmount);
            const maxAmount = Number(loanProduct.maxAmount);
            const requestedAmount =
                Math.floor(
                    Math.random() * (maxAmount - minAmount) + minAmount
                ) / 100;
            const roundedAmount = Math.round(requestedAmount * 100) / 100;

            // Random tenure within product limits
            const tenure =
                Math.floor(
                    Math.random() *
                        (loanProduct.tenureMax - loanProduct.tenureMin + 1)
                ) + loanProduct.tenureMin;

            // Determine status with weighted distribution
            let status: LoanApplicationStatus;
            const statusRand = Math.random();
            if (statusRand < 0.2) {
                status = LoanApplicationStatus.DRAFT;
            } else if (statusRand < 0.5) {
                status = LoanApplicationStatus.SUBMITTED;
            } else if (statusRand < 0.8) {
                status = LoanApplicationStatus.APPROVED;
            } else {
                status = LoanApplicationStatus.REJECTED;
            }

            // For reviewed applications, add review data
            const isReviewed =
                status === LoanApplicationStatus.APPROVED ||
                status === LoanApplicationStatus.REJECTED;

            const reviewNotes =
                isReviewed && status === LoanApplicationStatus.APPROVED
                    ? [
                          "Borrower has good credit history. Application approved.",
                          "Strong financial standing. Risk assessment passed.",
                          "All documentation verified. Approved for disbursement.",
                          "Excellent repayment track record. Approved.",
                          "Risk score within acceptable range. Application approved.",
                      ][Math.floor(Math.random() * 5)]
                    : isReviewed && status === LoanApplicationStatus.REJECTED
                    ? [
                          "Insufficient credit score. Application rejected.",
                          "Unable to verify employment status. Rejected.",
                          "Requested amount exceeds debt-to-income ratio. Rejected.",
                          "Incomplete documentation. Application rejected.",
                          "High risk profile. Application rejected.",
                      ][Math.floor(Math.random() * 5)]
                    : undefined;

            const reviewedBy =
                isReviewed && users.length > 0
                    ? users[Math.floor(Math.random() * users.length)].id
                    : undefined;

            const reviewedAt = isReviewed
                ? new Date(
                      Date.now() -
                          Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)
                  ) // Within last 7 days
                : undefined;

            const application = {
                borrowerId: borrower.id,
                loanProductId: loanProduct.id,
                requestedAmount: roundedAmount,
                tenure,
                purpose: purposes[i],
                status,
                reviewedBy,
                reviewNotes,
                reviewedAt,
                createdAt: new Date(
                    Date.now() -
                        Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)
                ), // Within last 30 days
            };

            loanApplications.push(application);
        }

        // Bulk create all loan applications
        await LoanApplication.bulkCreate(loanApplications);

        console.log(
            `Successfully seeded ${loanApplications.length} loan applications!`
        );

        // Log summary by status
        const summary = loanApplications.reduce((acc, app) => {
            acc[app.status] = (acc[app.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        console.log("Loan Applications Summary:");
        Object.entries(summary).forEach(([status, count]) => {
            console.log(`  - ${status}: ${count}`);
        });

        return loanApplications;
    } catch (error) {
        console.error("Error seeding loan applications:", error);
        throw error;
    }
};

// Run seeder if executed directly
if (require.main === module) {
    seedLoanApplications()
        .then(() => {
            console.log("Seeding completed successfully!");
            process.exit(0);
        })
        .catch(error => {
            console.error("Seeding failed:", error);
            process.exit(1);
        });
}
