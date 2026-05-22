import Disbursement, {
    DisbursementStatus,
} from "../../../modules/disbursements/disbursement.model";
import Loan, { LoanStatus } from "../../../modules/loans/loan.model";
import User from "../../../modules/auth/user.model";

/**
 * Seed disbursements for disbursed loans
 */
export const seedDisbursements = async () => {
    try {
        console.log("Starting disbursement seeding...");

        // Fetch loans that have been disbursed (not pending disbursement)
        const disbursedLoans = await Loan.findAll({
            where: {
                status: [
                    LoanStatus.ACTIVE,
                    LoanStatus.COMPLETED,
                    LoanStatus.DEFAULTED,
                ],
            },
        });

        if (disbursedLoans.length === 0) {
            console.log(
                "No disbursed loans found. Please create and disburse loans first."
            );
            return;
        }

        // Get finance officers for disbursement operations
        const financeOfficers = await User.findAll({
            where: {
                role: ["FINANCE_OFFICER", "ADMIN"],
            },
        });

        if (financeOfficers.length === 0) {
            console.log(
                "Warning: No finance officers found. Using system for disbursements."
            );
        }

        // Check if disbursements already exist
        const existingCount = await Disbursement.count();
        if (existingCount > 0) {
            console.log(
                `${existingCount} disbursements already exist. Skipping seeding.`
            );
            return;
        }

        const disbursements = [];
        const now = new Date();

        // Bank names for bank transfers
        const banks = [
            "First Bank",
            "United Bank",
            "Standard Bank",
            "Equity Bank",
            "KCB Bank",
            "Barclays Bank",
            "Stanbic Bank",
            "GTBank",
        ];

        // Mobile money providers
        const mobileProviders = [
            "M-Pesa",
            "MTN Mobile Money",
            "Airtel Money",
            "Tigo Pesa",
        ];

        // Create disbursement records for each disbursed loan
        for (const loan of disbursedLoans) {
            // Most disbursements should be completed
            const statusRand = Math.random();
            let status: DisbursementStatus;
            if (statusRand < 0.85) {
                status = DisbursementStatus.COMPLETED;
            } else if (statusRand < 0.9) {
                status = DisbursementStatus.PENDING;
            } else if (statusRand < 0.95) {
                status = DisbursementStatus.APPROVED;
            } else {
                status = DisbursementStatus.FAILED;
            }

            const amount = Number(loan.principalAmount);
            const disbursementDate =
                loan.disbursementDate ||
                new Date(
                    now.getTime() -
                        Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)
                );
            const disbursementMethod = (loan.disbursementMethod ||
                "bank_transfer") as
                | "bank_transfer"
                | "mobile_money"
                | "cheque"
                | "cash";

            // Generate reference number
            const referenceNumber = `DISB-${disbursementDate.getFullYear()}${String(
                disbursementDate.getMonth() + 1
            ).padStart(2, "0")}${String(disbursementDate.getDate()).padStart(
                2,
                "0"
            )}-${Math.floor(Math.random() * 100000)}`;

            // Assign officers
            const approvedBy =
                financeOfficers.length > 0
                    ? financeOfficers[
                          Math.floor(Math.random() * financeOfficers.length)
                      ].id
                    : undefined;

            const approvalDate =
                status !== DisbursementStatus.PENDING
                    ? new Date(disbursementDate.getTime() - 24 * 60 * 60 * 1000) // 1 day before disbursement
                    : undefined;

            const disbursedBy =
                status === DisbursementStatus.COMPLETED &&
                financeOfficers.length > 0
                    ? financeOfficers[
                          Math.floor(Math.random() * financeOfficers.length)
                      ].id
                    : undefined;

            // Method-specific details
            let bankName: string | undefined;
            let accountNumber: string | undefined;
            let mobileMoneyProvider: string | undefined;
            let mobileMoneyNumber: string | undefined;
            let chequeNumber: string | undefined;
            let notes: string | undefined;
            let failureReason: string | undefined;

            switch (disbursementMethod) {
                case "bank_transfer":
                    bankName = banks[Math.floor(Math.random() * banks.length)];
                    accountNumber = `${
                        Math.floor(Math.random() * 9000000000) + 1000000000
                    }`;
                    notes = `Bank transfer to ${bankName} account ${accountNumber}`;
                    break;

                case "mobile_money":
                    mobileMoneyProvider =
                        mobileProviders[
                            Math.floor(Math.random() * mobileProviders.length)
                        ];
                    mobileMoneyNumber = `+2547${
                        Math.floor(Math.random() * 90000000) + 10000000
                    }`;
                    notes = `Mobile money transfer via ${mobileMoneyProvider} to ${mobileMoneyNumber}`;
                    break;

                case "cheque":
                    chequeNumber = `CHQ-${
                        Math.floor(Math.random() * 900000) + 100000
                    }`;
                    notes = `Cheque payment - Cheque No: ${chequeNumber}`;
                    break;

                case "cash":
                    notes = "Cash disbursement at branch office";
                    break;
            }

            // Add failure reason for failed disbursements
            if (status === DisbursementStatus.FAILED) {
                const failureReasons = [
                    "Insufficient funds in disbursement account",
                    "Invalid account details provided",
                    "Bank transfer rejected by recipient bank",
                    "Mobile money transfer failed - network error",
                    "Borrower could not be reached for cash collection",
                    "Account frozen or closed",
                ];
                failureReason =
                    failureReasons[
                        Math.floor(Math.random() * failureReasons.length)
                    ];
            }

            const disbursement = {
                loanId: loan.id,
                amount,
                disbursementDate,
                disbursementMethod,
                referenceNumber,
                status,
                approvedBy,
                approvalDate,
                disbursedBy,
                bankName,
                accountNumber,
                mobileMoneyProvider,
                mobileMoneyNumber,
                chequeNumber,
                notes,
                failureReason,
            };

            disbursements.push(disbursement);
        }

        if (disbursements.length === 0) {
            console.log("No disbursements to seed.");
            return;
        }

        // Bulk create all disbursements
        await Disbursement.bulkCreate(disbursements);

        console.log(
            `Successfully seeded ${disbursements.length} disbursements!`
        );

        // Log summary by status
        const statusSummary = disbursements.reduce((acc, disb) => {
            acc[disb.status] = (acc[disb.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        console.log("\nDisbursements by Status:");
        Object.entries(statusSummary).forEach(([status, count]) => {
            console.log(`  - ${status}: ${count}`);
        });

        // Log summary by method
        const methodSummary = disbursements.reduce((acc, disb) => {
            acc[disb.disbursementMethod] =
                (acc[disb.disbursementMethod] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        console.log("\nDisbursements by Method:");
        Object.entries(methodSummary).forEach(([method, count]) => {
            console.log(`  - ${method}: ${count}`);
        });

        // Calculate financial summary
        const totalDisbursed = disbursements
            .filter(d => d.status === DisbursementStatus.COMPLETED)
            .reduce((sum, disb) => sum + disb.amount, 0);

        const totalPending = disbursements
            .filter(
                d =>
                    d.status === DisbursementStatus.PENDING ||
                    d.status === DisbursementStatus.APPROVED
            )
            .reduce((sum, disb) => sum + disb.amount, 0);

        const totalFailed = disbursements
            .filter(d => d.status === DisbursementStatus.FAILED)
            .reduce((sum, disb) => sum + disb.amount, 0);

        console.log("\nFinancial Summary:");
        console.log(
            `  - Total Disbursed (Completed): ${totalDisbursed.toFixed(2)}`
        );
        console.log(`  - Total Pending/Approved: ${totalPending.toFixed(2)}`);
        console.log(`  - Total Failed: ${totalFailed.toFixed(2)}`);

        return disbursements;
    } catch (error) {
        console.error("Error seeding disbursements:", error);
        throw error;
    }
};

// Run seeder if executed directly
if (require.main === module) {
    seedDisbursements()
        .then(() => {
            console.log("Disbursement seeding completed successfully!");
            process.exit(0);
        })
        .catch(error => {
            console.error("Disbursement seeding failed:", error);
            process.exit(1);
        });
}
