import LedgerEntry, { TransactionType, EntryType } from "./ledger-entry.model";
import ChartOfAccount, { AccountCategory } from "./chart-of-account.model";
import { ApiError } from "../../shared/utils/ApiError";
import { Op, Transaction } from "sequelize";
import sequelize from "../../shared/database/connection";
import { v4 as uuidv4 } from "uuid";

interface CreateLedgerEntryParams {
    transactionType: TransactionType;
    amount: number;
    referenceType: string;
    referenceId: string;
    description: string;
    transactionDate?: Date;
    createdBy?: string;
    metadata?: object;
}

interface DoubleEntryParams {
    debitAccountCategory: AccountCategory;
    creditAccountCategory: AccountCategory;
    amount: number;
    transactionType: TransactionType;
    referenceType: string;
    referenceId: string;
    description: string;
    transactionDate?: Date;
    createdBy?: string;
    metadata?: object;
}

class AccountingService {
    // Get account by category
    private async getAccountByCategory(
        category: AccountCategory
    ): Promise<ChartOfAccount> {
        const account = await ChartOfAccount.findOne({
            where: { accountCategory: category, isActive: true },
        });

        if (!account) {
            throw new ApiError(
                404,
                `Account not found for category: ${category}`
            );
        }

        return account;
    }

    // Create double-entry transaction
    async createDoubleEntry(
        params: DoubleEntryParams,
        transaction?: Transaction
    ): Promise<{ debitEntry: LedgerEntry; creditEntry: LedgerEntry }> {
        const t = transaction || (await sequelize.transaction());

        try {
            // Get accounts
            const debitAccount = await this.getAccountByCategory(
                params.debitAccountCategory
            );
            const creditAccount = await this.getAccountByCategory(
                params.creditAccountCategory
            );

            // Generate unique transaction ID for grouping
            const transactionId = uuidv4();
            const transactionDate = params.transactionDate || new Date();

            // Create debit entry
            const debitEntry = await LedgerEntry.create(
                {
                    transactionId,
                    transactionType: params.transactionType,
                    accountId: debitAccount.id,
                    entryType: EntryType.DEBIT,
                    amount: params.amount,
                    referenceType: params.referenceType,
                    referenceId: params.referenceId,
                    description: params.description,
                    transactionDate,
                    createdBy: params.createdBy,
                    metadata: params.metadata,
                },
                { transaction: t }
            );

            // Create credit entry
            const creditEntry = await LedgerEntry.create(
                {
                    transactionId,
                    transactionType: params.transactionType,
                    accountId: creditAccount.id,
                    entryType: EntryType.CREDIT,
                    amount: params.amount,
                    referenceType: params.referenceType,
                    referenceId: params.referenceId,
                    description: params.description,
                    transactionDate,
                    createdBy: params.createdBy,
                    metadata: params.metadata,
                },
                { transaction: t }
            );

            // Update account balances
            await this.updateAccountBalance(
                debitAccount.id,
                params.amount,
                EntryType.DEBIT,
                t
            );
            await this.updateAccountBalance(
                creditAccount.id,
                params.amount,
                EntryType.CREDIT,
                t
            );

            if (!transaction) {
                await t.commit();
            }

            return { debitEntry, creditEntry };
        } catch (error) {
            if (!transaction) {
                await t.rollback();
            }
            throw error;
        }
    }

    // Update account balance
    private async updateAccountBalance(
        accountId: string,
        amount: number,
        entryType: EntryType,
        transaction: Transaction
    ): Promise<void> {
        const account = await ChartOfAccount.findByPk(accountId, {
            transaction,
        });

        if (!account) {
            throw new ApiError(404, "Account not found");
        }

        // For assets and expenses: debit increases balance, credit decreases
        // For liabilities, equity, revenue: credit increases balance, debit decreases
        let balanceChange = amount;

        if (
            account.accountType === "asset" ||
            account.accountType === "expense"
        ) {
            balanceChange = entryType === EntryType.DEBIT ? amount : -amount;
        } else {
            // liability, equity, revenue
            balanceChange = entryType === EntryType.CREDIT ? amount : -amount;
        }

        await account.update(
            {
                balance: account.balance + balanceChange,
            },
            { transaction }
        );
    }

    // Record loan disbursement
    async recordLoanDisbursement(
        loanId: string,
        amount: number,
        userId?: string
    ): Promise<void> {
        await this.createDoubleEntry({
            debitAccountCategory: AccountCategory.LOANS_RECEIVABLE,
            creditAccountCategory: AccountCategory.CASH,
            amount,
            transactionType: TransactionType.LOAN_DISBURSEMENT,
            referenceType: "loan",
            referenceId: loanId,
            description: `Loan disbursement for loan ${loanId}`,
            createdBy: userId,
            metadata: { loanId },
        });
    }

    // Record principal payment
    async recordPrincipalPayment(
        paymentId: string,
        loanId: string,
        amount: number,
        userId?: string
    ): Promise<void> {
        await this.createDoubleEntry({
            debitAccountCategory: AccountCategory.CASH,
            creditAccountCategory: AccountCategory.LOANS_RECEIVABLE,
            amount,
            transactionType: TransactionType.PRINCIPAL_PAYMENT,
            referenceType: "payment",
            referenceId: paymentId,
            description: `Principal payment for loan ${loanId}`,
            createdBy: userId,
            metadata: { paymentId, loanId },
        });
    }

    // Record interest payment
    async recordInterestPayment(
        paymentId: string,
        loanId: string,
        amount: number,
        userId?: string
    ): Promise<void> {
        await this.createDoubleEntry({
            debitAccountCategory: AccountCategory.CASH,
            creditAccountCategory: AccountCategory.INTEREST_INCOME,
            amount,
            transactionType: TransactionType.INTEREST_PAYMENT,
            referenceType: "payment",
            referenceId: paymentId,
            description: `Interest payment for loan ${loanId}`,
            createdBy: userId,
            metadata: { paymentId, loanId },
        });
    }

    // Record penalty applied
    async recordPenaltyApplied(
        penaltyId: string,
        loanId: string,
        amount: number,
        userId?: string
    ): Promise<void> {
        await this.createDoubleEntry({
            debitAccountCategory: AccountCategory.ACCRUED_INTEREST,
            creditAccountCategory: AccountCategory.PENALTY_INCOME,
            amount,
            transactionType: TransactionType.PENALTY_APPLIED,
            referenceType: "penalty",
            referenceId: penaltyId,
            description: `Penalty applied for loan ${loanId}`,
            createdBy: userId,
            metadata: { penaltyId, loanId },
        });
    }

    // Record penalty payment
    async recordPenaltyPayment(
        paymentId: string,
        loanId: string,
        amount: number,
        userId?: string
    ): Promise<void> {
        await this.createDoubleEntry({
            debitAccountCategory: AccountCategory.CASH,
            creditAccountCategory: AccountCategory.ACCRUED_INTEREST,
            amount,
            transactionType: TransactionType.PENALTY_PAYMENT,
            referenceType: "payment",
            referenceId: paymentId,
            description: `Penalty payment for loan ${loanId}`,
            createdBy: userId,
            metadata: { paymentId, loanId },
        });
    }

    // Record penalty waived
    async recordPenaltyWaived(
        penaltyId: string,
        loanId: string,
        amount: number,
        userId?: string
    ): Promise<void> {
        await this.createDoubleEntry({
            debitAccountCategory: AccountCategory.WAIVED_PENALTIES,
            creditAccountCategory: AccountCategory.ACCRUED_INTEREST,
            amount,
            transactionType: TransactionType.PENALTY_WAIVED,
            referenceType: "penalty",
            referenceId: penaltyId,
            description: `Penalty waived for loan ${loanId}`,
            createdBy: userId,
            metadata: { penaltyId, loanId },
        });
    }

    // Record processing fee
    async recordProcessingFee(
        loanId: string,
        amount: number,
        userId?: string
    ): Promise<void> {
        await this.createDoubleEntry({
            debitAccountCategory: AccountCategory.CASH,
            creditAccountCategory: AccountCategory.PROCESSING_FEE_INCOME,
            amount,
            transactionType: TransactionType.PROCESSING_FEE,
            referenceType: "loan",
            referenceId: loanId,
            description: `Processing fee for loan ${loanId}`,
            createdBy: userId,
            metadata: { loanId },
        });
    }

    // Record loan write-off
    async recordLoanWriteOff(
        loanId: string,
        amount: number,
        userId?: string
    ): Promise<void> {
        await this.createDoubleEntry({
            debitAccountCategory: AccountCategory.BAD_DEBT_EXPENSE,
            creditAccountCategory: AccountCategory.LOANS_RECEIVABLE,
            amount,
            transactionType: TransactionType.LOAN_WRITEOFF,
            referenceType: "loan",
            referenceId: loanId,
            description: `Loan write-off for loan ${loanId}`,
            createdBy: userId,
            metadata: { loanId },
        });
    }

    // Get ledger entries with filters
    async getLedgerEntries(filters: {
        accountId?: string;
        transactionType?: TransactionType;
        entryType?: EntryType;
        referenceType?: string;
        referenceId?: string;
        startDate?: Date;
        endDate?: Date;
        page?: number;
        limit?: number;
    }): Promise<{
        entries: LedgerEntry[];
        total: number;
        pages: number;
    }> {
        const page = filters.page || 1;
        const limit = filters.limit || 50;
        const offset = (page - 1) * limit;

        const where: any = {};
        if (filters.accountId) where.accountId = filters.accountId;
        if (filters.transactionType)
            where.transactionType = filters.transactionType;
        if (filters.entryType) where.entryType = filters.entryType;
        if (filters.referenceType) where.referenceType = filters.referenceType;
        if (filters.referenceId) where.referenceId = filters.referenceId;

        if (filters.startDate || filters.endDate) {
            where.transactionDate = {};
            if (filters.startDate)
                where.transactionDate[Op.gte] = filters.startDate;
            if (filters.endDate)
                where.transactionDate[Op.lte] = filters.endDate;
        }

        const { rows: entries, count: total } =
            await LedgerEntry.findAndCountAll({
                where,
                include: [
                    {
                        model: ChartOfAccount,
                        as: "account",
                    },
                ],
                limit,
                offset,
                order: [
                    ["transactionDate", "DESC"],
                    ["createdAt", "DESC"],
                ],
            });

        return {
            entries,
            total,
            pages: Math.ceil(total / limit),
        };
    }

    // Get account balance
    async getAccountBalance(accountId: string): Promise<number> {
        const account = await ChartOfAccount.findByPk(accountId);

        if (!account) {
            throw new ApiError(404, "Account not found");
        }

        return account.balance;
    }

    // Get trial balance (summary of all account balances)
    async getTrialBalance(): Promise<any> {
        const accounts = await ChartOfAccount.findAll({
            where: { isActive: true },
            order: [["accountCode", "ASC"]],
        });

        const trialBalance = {
            assets: accounts.filter(a => a.accountType === "asset"),
            liabilities: accounts.filter(a => a.accountType === "liability"),
            equity: accounts.filter(a => a.accountType === "equity"),
            revenue: accounts.filter(a => a.accountType === "revenue"),
            expenses: accounts.filter(a => a.accountType === "expense"),
            totals: {
                totalAssets: 0,
                totalLiabilities: 0,
                totalEquity: 0,
                totalRevenue: 0,
                totalExpenses: 0,
            },
        };

        trialBalance.totals.totalAssets = trialBalance.assets.reduce(
            (sum, a) => sum + Number(a.balance),
            0
        );
        trialBalance.totals.totalLiabilities = trialBalance.liabilities.reduce(
            (sum, a) => sum + Number(a.balance),
            0
        );
        trialBalance.totals.totalEquity = trialBalance.equity.reduce(
            (sum, a) => sum + Number(a.balance),
            0
        );
        trialBalance.totals.totalRevenue = trialBalance.revenue.reduce(
            (sum, a) => sum + Number(a.balance),
            0
        );
        trialBalance.totals.totalExpenses = trialBalance.expenses.reduce(
            (sum, a) => sum + Number(a.balance),
            0
        );

        return trialBalance;
    }

    // Get financial summary
    async getFinancialSummary(filters?: {
        startDate?: Date;
        endDate?: Date;
    }): Promise<any> {
        const where: any = {};
        if (filters?.startDate || filters?.endDate) {
            where.transactionDate = {};
            if (filters.startDate)
                where.transactionDate[Op.gte] = filters.startDate;
            if (filters.endDate)
                where.transactionDate[Op.lte] = filters.endDate;
        }

        const entries = await LedgerEntry.findAll({
            where,
            include: [
                {
                    model: ChartOfAccount,
                    as: "account",
                },
            ],
        });

        const summary = {
            totalDisbursed: 0,
            totalPrincipalCollected: 0,
            totalInterestCollected: 0,
            totalPenaltiesCollected: 0,
            totalPenaltiesWaived: 0,
            totalProcessingFees: 0,
            totalWriteOffs: 0,
            netRevenue: 0,
        };

        entries.forEach((entry: any) => {
            const amount = Number(entry.amount);

            switch (entry.transactionType) {
                case TransactionType.LOAN_DISBURSEMENT:
                    if (entry.entryType === EntryType.DEBIT) {
                        summary.totalDisbursed += amount;
                    }
                    break;
                case TransactionType.PRINCIPAL_PAYMENT:
                    if (entry.entryType === EntryType.CREDIT) {
                        summary.totalPrincipalCollected += amount;
                    }
                    break;
                case TransactionType.INTEREST_PAYMENT:
                    if (entry.entryType === EntryType.CREDIT) {
                        summary.totalInterestCollected += amount;
                    }
                    break;
                case TransactionType.PENALTY_PAYMENT:
                    if (entry.entryType === EntryType.CREDIT) {
                        summary.totalPenaltiesCollected += amount;
                    }
                    break;
                case TransactionType.PENALTY_WAIVED:
                    if (entry.entryType === EntryType.DEBIT) {
                        summary.totalPenaltiesWaived += amount;
                    }
                    break;
                case TransactionType.PROCESSING_FEE:
                    if (entry.entryType === EntryType.CREDIT) {
                        summary.totalProcessingFees += amount;
                    }
                    break;
                case TransactionType.LOAN_WRITEOFF:
                    if (entry.entryType === EntryType.DEBIT) {
                        summary.totalWriteOffs += amount;
                    }
                    break;
            }
        });

        summary.netRevenue =
            summary.totalInterestCollected +
            summary.totalPenaltiesCollected +
            summary.totalProcessingFees -
            summary.totalPenaltiesWaived -
            summary.totalWriteOffs;

        return summary;
    }

    // Verify double-entry balance
    async verifyDoubleEntryBalance(
        transactionId: string
    ): Promise<{ balanced: boolean; debitTotal: number; creditTotal: number }> {
        const entries = await LedgerEntry.findAll({
            where: { transactionId },
        });

        const debitTotal = entries
            .filter(e => e.entryType === EntryType.DEBIT)
            .reduce((sum, e) => sum + Number(e.amount), 0);

        const creditTotal = entries
            .filter(e => e.entryType === EntryType.CREDIT)
            .reduce((sum, e) => sum + Number(e.amount), 0);

        return {
            balanced: Math.abs(debitTotal - creditTotal) < 0.01, // Allow for rounding
            debitTotal,
            creditTotal,
        };
    }
}

export default new AccountingService();
