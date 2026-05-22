import ChartOfAccount, {
    AccountType,
    AccountCategory,
} from "../../../modules/accounting/chart-of-account.model";

/**
 * Seed chart of accounts with standard microloan accounting structure
 */
export const seedChartOfAccounts = async () => {
    try {
        console.log("Starting chart of accounts seeding...");

        // Check if chart of accounts already exists
        const existingCount = await ChartOfAccount.count();
        if (existingCount > 0) {
            console.log(
                `${existingCount} accounts already exist. Skipping seeding.`
            );
            return;
        }

        const accounts = [
            // ASSETS (1000-1999)
            {
                accountCode: "1000",
                accountName: "Cash on Hand",
                accountType: AccountType.ASSET,
                accountCategory: AccountCategory.CASH,
                description:
                    "Physical cash held at branch offices and collection points",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "1100",
                accountName: "Cash in Bank - Operating Account",
                accountType: AccountType.ASSET,
                accountCategory: AccountCategory.BANK,
                description: "Main bank account for daily operations",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "1110",
                accountName: "Cash in Bank - Disbursement Account",
                accountType: AccountType.ASSET,
                accountCategory: AccountCategory.BANK,
                description: "Bank account dedicated to loan disbursements",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "1200",
                accountName: "Loans Receivable - Principal",
                accountType: AccountType.ASSET,
                accountCategory: AccountCategory.LOANS_RECEIVABLE,
                description:
                    "Outstanding principal amount of loans disbursed to borrowers",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "1210",
                accountName: "Loans Receivable - Interest",
                accountType: AccountType.ASSET,
                accountCategory: AccountCategory.ACCRUED_INTEREST,
                description: "Accrued but unpaid interest on loans",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "1220",
                accountName: "Loans Receivable - Penalties",
                accountType: AccountType.ASSET,
                accountCategory: AccountCategory.ACCRUED_INTEREST,
                description: "Accrued penalties on overdue loans",
                isActive: true,
                balance: 0,
            },

            // LIABILITIES (2000-2999)
            {
                accountCode: "2000",
                accountName: "Borrower Deposits",
                accountType: AccountType.LIABILITY,
                accountCategory: AccountCategory.BORROWER_DEPOSITS,
                description:
                    "Security deposits or savings held from borrowers",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "2100",
                accountName: "Accrued Expenses - Salaries",
                accountType: AccountType.LIABILITY,
                accountCategory: AccountCategory.ACCRUED_EXPENSES,
                description: "Unpaid staff salaries and wages",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "2110",
                accountName: "Accrued Expenses - Operations",
                accountType: AccountType.LIABILITY,
                accountCategory: AccountCategory.ACCRUED_EXPENSES,
                description: "Other unpaid operational expenses",
                isActive: true,
                balance: 0,
            },

            // EQUITY (3000-3999)
            {
                accountCode: "3000",
                accountName: "Capital Account",
                accountType: AccountType.EQUITY,
                accountCategory: AccountCategory.CAPITAL,
                description: "Initial and additional capital invested",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "3100",
                accountName: "Retained Earnings",
                accountType: AccountType.EQUITY,
                accountCategory: AccountCategory.RETAINED_EARNINGS,
                description:
                    "Accumulated profits retained in the business",
                isActive: true,
                balance: 0,
            },

            // REVENUE (4000-4999)
            {
                accountCode: "4000",
                accountName: "Interest Income - Loans",
                accountType: AccountType.REVENUE,
                accountCategory: AccountCategory.INTEREST_INCOME,
                description: "Interest earned from loan disbursements",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "4100",
                accountName: "Penalty Income",
                accountType: AccountType.REVENUE,
                accountCategory: AccountCategory.PENALTY_INCOME,
                description:
                    "Revenue from late payment and default penalties",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "4200",
                accountName: "Processing Fee Income",
                accountType: AccountType.REVENUE,
                accountCategory: AccountCategory.PROCESSING_FEE_INCOME,
                description: "Fees charged for loan application processing",
                isActive: true,
                balance: 0,
            },

            // EXPENSES (5000-5999)
            {
                accountCode: "5000",
                accountName: "Bad Debt Expense",
                accountType: AccountType.EXPENSE,
                accountCategory: AccountCategory.BAD_DEBT_EXPENSE,
                description: "Write-off of uncollectible loans",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "5100",
                accountName: "Staff Salaries and Wages",
                accountType: AccountType.EXPENSE,
                accountCategory: AccountCategory.OPERATING_EXPENSE,
                description: "Salaries paid to staff members",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "5110",
                accountName: "Rent Expense",
                accountType: AccountType.EXPENSE,
                accountCategory: AccountCategory.OPERATING_EXPENSE,
                description: "Office and branch rental costs",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "5120",
                accountName: "Utilities Expense",
                accountType: AccountType.EXPENSE,
                accountCategory: AccountCategory.OPERATING_EXPENSE,
                description:
                    "Electricity, water, internet and other utilities",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "5130",
                accountName: "Marketing and Advertising",
                accountType: AccountType.EXPENSE,
                accountCategory: AccountCategory.OPERATING_EXPENSE,
                description: "Costs for marketing campaigns and promotions",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "5140",
                accountName: "Transportation and Fuel",
                accountType: AccountType.EXPENSE,
                accountCategory: AccountCategory.OPERATING_EXPENSE,
                description: "Vehicle expenses and field officer transport",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "5150",
                accountName: "Office Supplies and Materials",
                accountType: AccountType.EXPENSE,
                accountCategory: AccountCategory.OPERATING_EXPENSE,
                description: "Stationery, printing, and office supplies",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "5160",
                accountName: "IT and Software Expenses",
                accountType: AccountType.EXPENSE,
                accountCategory: AccountCategory.OPERATING_EXPENSE,
                description: "Technology, software licenses, and maintenance",
                isActive: true,
                balance: 0,
            },
            {
                accountCode: "5200",
                accountName: "Waived Penalties",
                accountType: AccountType.EXPENSE,
                accountCategory: AccountCategory.WAIVED_PENALTIES,
                description: "Penalties waived for borrowers",
                isActive: true,
                balance: 0,
            },
        ];

        // Bulk create all accounts
        await ChartOfAccount.bulkCreate(accounts);

        console.log(`Successfully seeded ${accounts.length} accounts!`);

        // Log summary by type
        const typeSummary = accounts.reduce(
            (acc, account) => {
                acc[account.accountType] = (acc[account.accountType] || 0) + 1;
                return acc;
            },
            {} as Record<string, number>
        );

        console.log("\nAccounts by Type:");
        Object.entries(typeSummary).forEach(([type, count]) => {
            console.log(`  - ${type}: ${count}`);
        });

        // Log account structure
        console.log("\nChart of Accounts Structure:");
        console.log("  ASSETS (1000-1999):");
        accounts
            .filter((a) => a.accountType === AccountType.ASSET)
            .forEach((a) => console.log(`    ${a.accountCode} - ${a.accountName}`));

        console.log("\n  LIABILITIES (2000-2999):");
        accounts
            .filter((a) => a.accountType === AccountType.LIABILITY)
            .forEach((a) => console.log(`    ${a.accountCode} - ${a.accountName}`));

        console.log("\n  EQUITY (3000-3999):");
        accounts
            .filter((a) => a.accountType === AccountType.EQUITY)
            .forEach((a) => console.log(`    ${a.accountCode} - ${a.accountName}`));

        console.log("\n  REVENUE (4000-4999):");
        accounts
            .filter((a) => a.accountType === AccountType.REVENUE)
            .forEach((a) => console.log(`    ${a.accountCode} - ${a.accountName}`));

        console.log("\n  EXPENSES (5000-5999):");
        accounts
            .filter((a) => a.accountType === AccountType.EXPENSE)
            .forEach((a) => console.log(`    ${a.accountCode} - ${a.accountName}`));

        return accounts;
    } catch (error) {
        console.error("Error seeding chart of accounts:", error);
        throw error;
    }
};

// Run seeder if executed directly
if (require.main === module) {
    seedChartOfAccounts()
        .then(() => {
            console.log(
                "Chart of accounts seeding completed successfully!"
            );
            process.exit(0);
        })
        .catch((error) => {
            console.error("Chart of accounts seeding failed:", error);
            process.exit(1);
        });
}
