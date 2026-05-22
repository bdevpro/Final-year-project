import { Request, Response } from "express";
import accountingService from "./accounting.service";
import ChartOfAccount, {
    AccountType,
    AccountCategory,
} from "./chart-of-account.model";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { ApiError } from "../../shared/utils/ApiError";
import { validationResult } from "express-validator";
import { TransactionType, EntryType } from "./ledger-entry.model";

class AccountingController {
    // Create chart of account
    createChartOfAccount = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const account = await ChartOfAccount.create(req.body);

        res.status(201).json({
            success: true,
            message: "Chart of account created successfully",
            data: account,
        });
    });

    // Get all chart of accounts
    getAllChartOfAccounts = asyncHandler(
        async (req: Request, res: Response) => {
            const { accountType, isActive } = req.query;

            const where: any = {};
            if (accountType) where.accountType = accountType;
            if (isActive !== undefined) where.isActive = isActive === "true";

            const accounts = await ChartOfAccount.findAll({
                where,
                order: [["accountCode", "ASC"]],
            });

            res.status(200).json({
                success: true,
                data: accounts,
            });
        }
    );

    // Get chart of account by ID
    getChartOfAccountById = asyncHandler(
        async (req: Request, res: Response) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                throw new ApiError(400, "Validation failed");
            }

            const { accountId } = req.params;

            const account = await ChartOfAccount.findByPk(accountId);

            if (!account) {
                throw new ApiError(404, "Account not found");
            }

            res.status(200).json({
                success: true,
                data: account,
            });
        }
    );

    // Update chart of account
    updateChartOfAccount = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { accountId } = req.params;

        const account = await ChartOfAccount.findByPk(accountId);

        if (!account) {
            throw new ApiError(404, "Account not found");
        }

        await account.update(req.body);

        res.status(200).json({
            success: true,
            message: "Account updated successfully",
            data: account,
        });
    });

    // Get ledger entries
    getLedgerEntries = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const {
            accountId,
            transactionType,
            entryType,
            referenceType,
            referenceId,
            startDate,
            endDate,
            page,
            limit,
        } = req.query;

        const filters: any = {
            page: page ? parseInt(page as string) : 1,
            limit: limit ? parseInt(limit as string) : 50,
        };

        if (accountId) filters.accountId = accountId as string;
        if (transactionType)
            filters.transactionType = transactionType as TransactionType;
        if (entryType) filters.entryType = entryType as EntryType;
        if (referenceType) filters.referenceType = referenceType as string;
        if (referenceId) filters.referenceId = referenceId as string;
        if (startDate) filters.startDate = new Date(startDate as string);
        if (endDate) filters.endDate = new Date(endDate as string);

        const result = await accountingService.getLedgerEntries(filters);

        res.status(200).json({
            success: true,
            data: result.entries,
            pagination: {
                page: filters.page,
                limit: filters.limit,
                total: result.total,
                pages: result.pages,
            },
        });
    });

    // Get account balance
    getAccountBalance = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { accountId } = req.params;

        const balance = await accountingService.getAccountBalance(accountId);

        res.status(200).json({
            success: true,
            data: {
                accountId,
                balance,
            },
        });
    });

    // Get trial balance
    getTrialBalance = asyncHandler(async (req: Request, res: Response) => {
        const trialBalance = await accountingService.getTrialBalance();

        res.status(200).json({
            success: true,
            data: trialBalance,
        });
    });

    // Get financial summary
    getFinancialSummary = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { startDate, endDate } = req.query;

        const filters: any = {};
        if (startDate) filters.startDate = new Date(startDate as string);
        if (endDate) filters.endDate = new Date(endDate as string);

        const summary = await accountingService.getFinancialSummary(filters);

        res.status(200).json({
            success: true,
            data: summary,
        });
    });

    // Verify double-entry balance
    verifyDoubleEntryBalance = asyncHandler(
        async (req: Request, res: Response) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                throw new ApiError(400, "Validation failed");
            }

            const { transactionId } = req.params;

            const result = await accountingService.verifyDoubleEntryBalance(
                transactionId
            );

            res.status(200).json({
                success: true,
                data: result,
            });
        }
    );

    // Initialize default chart of accounts
    initializeChartOfAccounts = asyncHandler(
        async (req: Request, res: Response) => {
            // Check if accounts already exist
            const existingAccounts = await ChartOfAccount.count();

            if (existingAccounts > 0) {
                throw new ApiError(
                    400,
                    "Chart of accounts already initialized"
                );
            }

            // Create default accounts
            const defaultAccounts = [
                // Assets
                {
                    accountCode: "1000",
                    accountName: "Cash",
                    accountType: AccountType.ASSET,
                    accountCategory: AccountCategory.CASH,
                    description: "Cash on hand",
                },
                {
                    accountCode: "1100",
                    accountName: "Bank Accounts",
                    accountType: AccountType.ASSET,
                    accountCategory: AccountCategory.BANK,
                    description: "Bank account balances",
                },
                {
                    accountCode: "1200",
                    accountName: "Loans Receivable",
                    accountType: AccountType.ASSET,
                    accountCategory: AccountCategory.LOANS_RECEIVABLE,
                    description: "Outstanding loan principal",
                },
                {
                    accountCode: "1300",
                    accountName: "Accrued Interest Receivable",
                    accountType: AccountType.ASSET,
                    accountCategory: AccountCategory.ACCRUED_INTEREST,
                    description: "Interest and penalties due",
                },

                // Liabilities
                {
                    accountCode: "2000",
                    accountName: "Borrower Deposits",
                    accountType: AccountType.LIABILITY,
                    accountCategory: AccountCategory.BORROWER_DEPOSITS,
                    description: "Security deposits from borrowers",
                },
                {
                    accountCode: "2100",
                    accountName: "Accrued Expenses",
                    accountType: AccountType.LIABILITY,
                    accountCategory: AccountCategory.ACCRUED_EXPENSES,
                    description: "Operating expenses payable",
                },

                // Equity
                {
                    accountCode: "3000",
                    accountName: "Capital",
                    accountType: AccountType.EQUITY,
                    accountCategory: AccountCategory.CAPITAL,
                    description: "Initial capital investment",
                },
                {
                    accountCode: "3100",
                    accountName: "Retained Earnings",
                    accountType: AccountType.EQUITY,
                    accountCategory: AccountCategory.RETAINED_EARNINGS,
                    description: "Accumulated profits/losses",
                },

                // Revenue
                {
                    accountCode: "4000",
                    accountName: "Interest Income",
                    accountType: AccountType.REVENUE,
                    accountCategory: AccountCategory.INTEREST_INCOME,
                    description: "Interest earned on loans",
                },
                {
                    accountCode: "4100",
                    accountName: "Penalty Income",
                    accountType: AccountType.REVENUE,
                    accountCategory: AccountCategory.PENALTY_INCOME,
                    description: "Late payment penalties",
                },
                {
                    accountCode: "4200",
                    accountName: "Processing Fee Income",
                    accountType: AccountType.REVENUE,
                    accountCategory: AccountCategory.PROCESSING_FEE_INCOME,
                    description: "Loan processing fees",
                },

                // Expenses
                {
                    accountCode: "5000",
                    accountName: "Bad Debt Expense",
                    accountType: AccountType.EXPENSE,
                    accountCategory: AccountCategory.BAD_DEBT_EXPENSE,
                    description: "Loan write-offs",
                },
                {
                    accountCode: "5100",
                    accountName: "Operating Expenses",
                    accountType: AccountType.EXPENSE,
                    accountCategory: AccountCategory.OPERATING_EXPENSE,
                    description: "General operating costs",
                },
                {
                    accountCode: "5200",
                    accountName: "Waived Penalties",
                    accountType: AccountType.EXPENSE,
                    accountCategory: AccountCategory.WAIVED_PENALTIES,
                    description: "Penalties waived for borrowers",
                },
            ];

            const accounts = await ChartOfAccount.bulkCreate(defaultAccounts);

            res.status(201).json({
                success: true,
                message: "Chart of accounts initialized successfully",
                data: {
                    accountsCreated: accounts.length,
                    accounts,
                },
            });
        }
    );
}

export default new AccountingController();
