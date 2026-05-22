import LedgerEntry, {
    TransactionType,
    EntryType,
} from "../../../modules/accounting/ledger-entry.model";
import ChartOfAccount from "../../../modules/accounting/chart-of-account.model";
import Loan from "../../../modules/loans/loan.model";
import Payment from "../../../modules/payments/payment.model";
import Disbursement from "../../../modules/disbursements/disbursement.model";
import Penalty from "../../../modules/penalties/penalty.model";
import { v4 as uuidv4 } from "uuid";

/**
 * Seed ledger entries for double-entry bookkeeping
 * Creates entries for disbursements, payments, and penalties
 */
export const seedLedgerEntries = async () => {
    try {
        console.log("Starting ledger entry seeding...");

        // Check if ledger entries already exist
        const existingCount = await LedgerEntry.count();
        if (existingCount > 0) {
            console.log(
                `${existingCount} ledger entries already exist. Skipping seeding.`
            );
            return;
        }

        // Fetch chart of accounts
        const accounts = await ChartOfAccount.findAll();
        const accountMap = new Map(
            accounts.map((a) => [a.accountCode, a.id])
        );

        // Get required account IDs
        const cashBankId = accountMap.get("1100"); // Cash in Bank - Operating
        const disbursementBankId = accountMap.get("1110"); // Disbursement Account
        const loansReceivablePrincipalId = accountMap.get("1200");
        const loansReceivableInterestId = accountMap.get("1210");
        const loansReceivablePenaltiesId = accountMap.get("1220");
        const interestIncomeId = accountMap.get("4000");
        const penaltyIncomeId = accountMap.get("4100");
        const processingFeeIncomeId = accountMap.get("4200");

        if (
            !cashBankId ||
            !disbursementBankId ||
            !loansReceivablePrincipalId ||
            !loansReceivableInterestId ||
            !interestIncomeId
        ) {
            throw new Error(
                "Required chart of accounts not found. Please seed chart of accounts first."
            );
        }

        const entries: any[] = [];

        // 1. Create ledger entries for disbursements
        console.log("Creating disbursement ledger entries...");
        const disbursements = await Disbursement.findAll({
            where: { status: "completed" },
        });

        for (const disbursement of disbursements) {
            const transactionId = uuidv4();
            const amount = Number(disbursement.amount);

            // Debit: Loans Receivable (Asset increases)
            entries.push({
                transactionId,
                transactionType: TransactionType.LOAN_DISBURSEMENT,
                accountId: loansReceivablePrincipalId,
                entryType: EntryType.DEBIT,
                amount,
                referenceType: "disbursement",
                referenceId: disbursement.id,
                description: `Loan disbursed - ${disbursement.referenceNumber}`,
                transactionDate: disbursement.disbursementDate,
                createdBy: disbursement.disbursedBy,
            });

            // Credit: Bank Account (Asset decreases)
            entries.push({
                transactionId,
                transactionType: TransactionType.LOAN_DISBURSEMENT,
                accountId: disbursementBankId,
                entryType: EntryType.CREDIT,
                amount,
                referenceType: "disbursement",
                referenceId: disbursement.id,
                description: `Loan disbursement payment - ${disbursement.referenceNumber}`,
                transactionDate: disbursement.disbursementDate,
                createdBy: disbursement.disbursedBy,
            });
        }

        // 2. Create ledger entries for payments
        console.log("Creating payment ledger entries...");
        const payments = await Payment.findAll({
            where: { status: "completed" },
        });

        for (const payment of payments) {
            const transactionId = uuidv4();
            const principalPaid = Number(payment.principalPaid);
            const interestPaid = Number(payment.interestPaid);
            const penaltyPaid = Number(payment.penaltyPaid);

            // Debit: Bank Account (Asset increases)
            entries.push({
                transactionId,
                transactionType: TransactionType.PRINCIPAL_PAYMENT,
                accountId: cashBankId,
                entryType: EntryType.DEBIT,
                amount: principalPaid + interestPaid + penaltyPaid,
                referenceType: "payment",
                referenceId: payment.id,
                description: `Payment received - ${payment.transactionReference}`,
                transactionDate: payment.paymentDate,
                createdBy: payment.receivedBy,
            });

            // Credit: Loans Receivable - Principal (Asset decreases)
            if (principalPaid > 0) {
                entries.push({
                    transactionId,
                    transactionType: TransactionType.PRINCIPAL_PAYMENT,
                    accountId: loansReceivablePrincipalId,
                    entryType: EntryType.CREDIT,
                    amount: principalPaid,
                    referenceType: "payment",
                    referenceId: payment.id,
                    description: `Principal payment - ${payment.transactionReference}`,
                    transactionDate: payment.paymentDate,
                    createdBy: payment.receivedBy,
                });
            }

            // Credit: Loans Receivable - Interest (Asset decreases)
            // Debit: Interest Income (Revenue increases - but recorded as credit in double-entry)
            if (interestPaid > 0) {
                entries.push({
                    transactionId,
                    transactionType: TransactionType.INTEREST_PAYMENT,
                    accountId: loansReceivableInterestId,
                    entryType: EntryType.CREDIT,
                    amount: interestPaid,
                    referenceType: "payment",
                    referenceId: payment.id,
                    description: `Interest payment - ${payment.transactionReference}`,
                    transactionDate: payment.paymentDate,
                    createdBy: payment.receivedBy,
                });

                // Record interest income (Revenue accounts increase with credits)
                entries.push({
                    transactionId: uuidv4(),
                    transactionType: TransactionType.INTEREST_PAYMENT,
                    accountId: interestIncomeId,
                    entryType: EntryType.CREDIT,
                    amount: interestPaid,
                    referenceType: "payment",
                    referenceId: payment.id,
                    description: `Interest income recognized - ${payment.transactionReference}`,
                    transactionDate: payment.paymentDate,
                    createdBy: payment.receivedBy,
                });
            }

            // Credit: Penalties Receivable (if penalties paid)
            if (penaltyPaid > 0 && loansReceivablePenaltiesId && penaltyIncomeId) {
                entries.push({
                    transactionId,
                    transactionType: TransactionType.PENALTY_PAYMENT,
                    accountId: loansReceivablePenaltiesId,
                    entryType: EntryType.CREDIT,
                    amount: penaltyPaid,
                    referenceType: "payment",
                    referenceId: payment.id,
                    description: `Penalty payment - ${payment.transactionReference}`,
                    transactionDate: payment.paymentDate,
                    createdBy: payment.receivedBy,
                });

                // Record penalty income
                entries.push({
                    transactionId: uuidv4(),
                    transactionType: TransactionType.PENALTY_PAYMENT,
                    accountId: penaltyIncomeId,
                    entryType: EntryType.CREDIT,
                    amount: penaltyPaid,
                    referenceType: "payment",
                    referenceId: payment.id,
                    description: `Penalty income recognized - ${payment.transactionReference}`,
                    transactionDate: payment.paymentDate,
                    createdBy: payment.receivedBy,
                });
            }
        }

        // 3. Create ledger entries for penalties applied
        console.log("Creating penalty ledger entries...");
        const appliedPenalties = await Penalty.findAll({
            where: { status: "applied" },
        });

        for (const penalty of appliedPenalties) {
            if (!loansReceivablePenaltiesId || !penaltyIncomeId) continue;

            const transactionId = uuidv4();
            const amount = Number(penalty.amount);

            // Debit: Penalties Receivable (Asset increases)
            entries.push({
                transactionId,
                transactionType: TransactionType.PENALTY_APPLIED,
                accountId: loansReceivablePenaltiesId,
                entryType: EntryType.DEBIT,
                amount,
                referenceType: "penalty",
                referenceId: penalty.id,
                description: `Penalty applied - ${penalty.reason}`,
                transactionDate: penalty.appliedAt,
                createdBy: penalty.appliedBy,
            });

            // Credit: Penalty Income (Revenue increases)
            entries.push({
                transactionId,
                transactionType: TransactionType.PENALTY_APPLIED,
                accountId: penaltyIncomeId,
                entryType: EntryType.CREDIT,
                amount,
                referenceType: "penalty",
                referenceId: penalty.id,
                description: `Penalty income accrued - ${penalty.reason}`,
                transactionDate: penalty.appliedAt,
                createdBy: penalty.appliedBy,
            });
        }

        if (entries.length === 0) {
            console.log("No ledger entries to seed.");
            return;
        }

        // Bulk create all ledger entries
        await LedgerEntry.bulkCreate(entries);

        console.log(
            `Successfully seeded ${entries.length} ledger entries!`
        );

        // Log summary by transaction type
        const typeSummary = entries.reduce(
            (acc, entry) => {
                acc[entry.transactionType] =
                    (acc[entry.transactionType] || 0) + 1;
                return acc;
            },
            {} as Record<string, number>
        );

        console.log("\nLedger Entries by Transaction Type:");
        Object.entries(typeSummary).forEach(([type, count]) => {
            console.log(`  - ${type}: ${count}`);
        });

        // Log summary by entry type
        const entryTypeSummary = entries.reduce(
            (acc, entry) => {
                acc[entry.entryType] = (acc[entry.entryType] || 0) + 1;
                return acc;
            },
            {} as Record<string, number>
        );

        console.log("\nLedger Entries by Entry Type:");
        Object.entries(entryTypeSummary).forEach(([type, count]) => {
            console.log(`  - ${type}: ${count}`);
        });

        // Financial summary
        const totalDebits = entries
            .filter((e) => e.entryType === EntryType.DEBIT)
            .reduce((sum, e) => sum + e.amount, 0);

        const totalCredits = entries
            .filter((e) => e.entryType === EntryType.CREDIT)
            .reduce((sum, e) => sum + e.amount, 0);

        console.log("\nDouble-Entry Validation:");
        console.log(`  - Total Debits: ${totalDebits.toFixed(2)}`);
        console.log(`  - Total Credits: ${totalCredits.toFixed(2)}`);
        console.log(
            `  - Difference: ${Math.abs(totalDebits - totalCredits).toFixed(2)}`
        );
        console.log(
            `  - Balanced: ${Math.abs(totalDebits - totalCredits) < 0.01 ? "✓ Yes" : "✗ No"}`
        );

        return entries;
    } catch (error) {
        console.error("Error seeding ledger entries:", error);
        throw error;
    }
};

// Run seeder if executed directly
if (require.main === module) {
    seedLedgerEntries()
        .then(() => {
            console.log("Ledger entry seeding completed successfully!");
            process.exit(0);
        })
        .catch((error) => {
            console.error("Ledger entry seeding failed:", error);
            process.exit(1);
        });
}
