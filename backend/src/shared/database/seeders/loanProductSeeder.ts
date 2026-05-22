import LoanProduct from "../../../modules/loan-products/loan-product.model";
import {
    InterestType,
    RepaymentFrequency,
} from "../../constants/status";

/**
 * Seed loan products with realistic microloan offerings
 */
export const seedLoanProducts = async () => {
    try {
        console.log("Starting loan product seeding...");

        // Check if loan products already exist
        const existingCount = await LoanProduct.count();
        if (existingCount > 0) {
            console.log(
                `${existingCount} loan products already exist. Skipping seeding.`
            );
            return;
        }

        const loanProducts = [
            {
                name: "Micro Business Loan",
                description:
                    "Small loans for micro-entrepreneurs to start or expand their businesses. Ideal for retail shops, street vendors, and small-scale traders.",
                minAmount: 5000,
                maxAmount: 50000,
                interestRate: 15,
                interestType: InterestType.REDUCING,
                tenureMin: 3,
                tenureMax: 12,
                repaymentFrequency: RepaymentFrequency.MONTHLY,
                penaltyRate: 0.5,
                processingFee: 2,
                isActive: true,
            },
            {
                name: "Emergency Cash Loan",
                description:
                    "Quick access loans for urgent personal needs such as medical emergencies, urgent home repairs, or unexpected expenses.",
                minAmount: 2000,
                maxAmount: 20000,
                interestRate: 18,
                interestType: InterestType.FLAT,
                tenureMin: 1,
                tenureMax: 6,
                repaymentFrequency: RepaymentFrequency.MONTHLY,
                penaltyRate: 1,
                processingFee: 3,
                isActive: true,
            },
            {
                name: "Agriculture Loan",
                description:
                    "Seasonal loans for farmers to purchase seeds, fertilizers, equipment, and other farming inputs. Repayment aligned with harvest seasons.",
                minAmount: 10000,
                maxAmount: 100000,
                interestRate: 12,
                interestType: InterestType.REDUCING,
                tenureMin: 6,
                tenureMax: 24,
                repaymentFrequency: RepaymentFrequency.MONTHLY,
                penaltyRate: 0.3,
                processingFee: 1.5,
                isActive: true,
            },
            {
                name: "Education Loan",
                description:
                    "Loans to cover school fees, educational materials, uniforms, and other education-related expenses for students and families.",
                minAmount: 5000,
                maxAmount: 75000,
                interestRate: 10,
                interestType: InterestType.REDUCING,
                tenureMin: 6,
                tenureMax: 36,
                repaymentFrequency: RepaymentFrequency.MONTHLY,
                penaltyRate: 0.4,
                processingFee: 2,
                isActive: true,
            },
            {
                name: "Working Capital Loan",
                description:
                    "Short-term loans to manage day-to-day business operations, inventory purchases, and cash flow management for SMEs.",
                minAmount: 20000,
                maxAmount: 150000,
                interestRate: 14,
                interestType: InterestType.REDUCING,
                tenureMin: 3,
                tenureMax: 18,
                repaymentFrequency: RepaymentFrequency.MONTHLY,
                penaltyRate: 0.5,
                processingFee: 2.5,
                isActive: true,
            },
            {
                name: "Group Loan",
                description:
                    "Loans for savings groups, cooperatives, and self-help groups. Lower rates due to group guarantee and reduced risk.",
                minAmount: 50000,
                maxAmount: 300000,
                interestRate: 11,
                interestType: InterestType.REDUCING,
                tenureMin: 6,
                tenureMax: 24,
                repaymentFrequency: RepaymentFrequency.MONTHLY,
                penaltyRate: 0.3,
                processingFee: 1,
                isActive: true,
            },
            {
                name: "Asset Finance Loan",
                description:
                    "Loans for purchasing equipment, machinery, vehicles, or other productive assets for business use.",
                minAmount: 30000,
                maxAmount: 200000,
                interestRate: 13,
                interestType: InterestType.REDUCING,
                tenureMin: 12,
                tenureMax: 36,
                repaymentFrequency: RepaymentFrequency.MONTHLY,
                penaltyRate: 0.4,
                processingFee: 2,
                isActive: true,
            },
            {
                name: "Weekly Repayment Loan",
                description:
                    "Flexible short-term loans with weekly repayments. Ideal for market traders and daily income earners who prefer smaller, frequent payments.",
                minAmount: 3000,
                maxAmount: 30000,
                interestRate: 16,
                interestType: InterestType.FLAT,
                tenureMin: 1,
                tenureMax: 6,
                repaymentFrequency: RepaymentFrequency.WEEKLY,
                penaltyRate: 1,
                processingFee: 3,
                isActive: true,
            },
            {
                name: "Home Improvement Loan",
                description:
                    "Loans for home repairs, renovations, extensions, or improvements to residential properties.",
                minAmount: 15000,
                maxAmount: 100000,
                interestRate: 13,
                interestType: InterestType.REDUCING,
                tenureMin: 6,
                tenureMax: 24,
                repaymentFrequency: RepaymentFrequency.MONTHLY,
                penaltyRate: 0.4,
                processingFee: 2,
                isActive: true,
            },
            {
                name: "Salary Advance Loan",
                description:
                    "Quick loans for salaried employees with repayment through salary deductions. Lower interest rates for verified employment.",
                minAmount: 5000,
                maxAmount: 40000,
                interestRate: 9,
                interestType: InterestType.FLAT,
                tenureMin: 1,
                tenureMax: 6,
                repaymentFrequency: RepaymentFrequency.MONTHLY,
                penaltyRate: 0.5,
                processingFee: 1.5,
                isActive: true,
            },
        ];

        // Bulk create all loan products
        await LoanProduct.bulkCreate(loanProducts);

        console.log(
            `Successfully seeded ${loanProducts.length} loan products!`
        );

        // Log summary
        console.log("\nLoan Products Created:");
        loanProducts.forEach((product, index) => {
            console.log(
                `  ${index + 1}. ${product.name} - ${product.minAmount}-${product.maxAmount} @ ${product.interestRate}% (${product.interestType})`
            );
        });

        return loanProducts;
    } catch (error) {
        console.error("Error seeding loan products:", error);
        throw error;
    }
};

// Run seeder if executed directly
if (require.main === module) {
    seedLoanProducts()
        .then(() => {
            console.log("Loan product seeding completed successfully!");
            process.exit(0);
        })
        .catch((error) => {
            console.error("Loan product seeding failed:", error);
            process.exit(1);
        });
}
