import sequelize from "../connection";
import { seedLoanProducts } from "./loanProductSeeder";
import { seedLoanApplications } from "./loanApplicationSeeder";
import { seedLoans } from "./loanSeeder";
import { seedDisbursements } from "./disbursementSeeder";
import { seedRepaymentSchedules } from "./repaymentScheduleSeeder";
import { seedPayments } from "./paymentSeeder";
import { seedPenalties } from "./penaltySeeder";
import { seedChartOfAccounts } from "./chartOfAccountSeeder";
import { seedLedgerEntries } from "./ledgerEntrySeeder";

/**
 * Main seeder script to run all seeders
 */
const runSeeders = async () => {
    try {
        console.log("=== Starting Database Seeding ===\n");

        // Test database connection
        await sequelize.authenticate();
        console.log("Database connection established successfully.\n");

        // Run loan product seeder first
        console.log("--- Seeding Loan Products ---");
        await seedLoanProducts();
        console.log("");

        // Run loan application seeder
        console.log("--- Seeding Loan Applications ---");
        await seedLoanApplications();
        console.log("");

        // Run loan seeder
        console.log("--- Seeding Loans ---");
        await seedLoans();
        console.log("");

        // Run disbursement seeder
        console.log("--- Seeding Disbursements ---");
        await seedDisbursements();
        console.log("");

        // Run repayment schedule seeder
        console.log("--- Seeding Repayment Schedules ---");
        await seedRepaymentSchedules();
        console.log("");

        // Run payment seeder
        console.log("--- Seeding Payments ---");
        await seedPayments();
        console.log("");

        // Run penalty seeder
        console.log("--- Seeding Penalties ---");
        await seedPenalties();
        console.log("");

        // Run chart of accounts seeder
        console.log("--- Seeding Chart of Accounts ---");
        await seedChartOfAccounts();
        console.log("");

        // Run ledger entry seeder (must be last)
        console.log("--- Seeding Ledger Entries ---");
        await seedLedgerEntries();

        console.log("\n=== Database Seeding Completed Successfully ===");
        process.exit(0);
    } catch (error) {
        console.error("Error running seeders:", error);
        process.exit(1);
    }
};

// Run if executed directly
if (require.main === module) {
    runSeeders();
}

export default runSeeders;
