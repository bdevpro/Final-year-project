import { Op } from "sequelize";
import Loan, { LoanStatus } from "../loans/loan.model";
import Payment, { PaymentStatus } from "../payments/payment.model";
import RepaymentSchedule, {
    RepaymentStatus,
} from "../repayment-schedules/repayment-schedule.model";
import Penalty from "../penalties/penalty.model";
import LedgerEntry from "../accounting/ledger-entry.model";
import ChartOfAccount from "../accounting/chart-of-account.model";
import Borrower from "../borrowers/borrower.model";
import LoanProduct from "../loan-products/loan-product.model";
import sequelize from "../../shared/database/connection";
import {
    AccountType,
    AccountCategory,
    TransactionType,
} from "../../shared/constants/accounting.constants";

// Type definitions for report data
export interface PortfolioReportData {
    totalLoans: number;
    activeLoans: number;
    totalDisbursed: number;
    totalOutstanding: number;
    totalPrincipalOutstanding: number;
    totalInterestOutstanding: number;
    totalPenaltyOutstanding: number;
    loansByStatus: {
        status: LoanStatus;
        count: number;
        totalAmount: number;
    }[];
    loansByProduct: {
        productId: string;
        productName: string;
        count: number;
        totalAmount: number;
    }[];
    averageLoanAmount: number;
    averageInterestRate: number;
}

export interface RepaymentPerformanceData {
    totalScheduledPayments: number;
    paidPayments: number;
    partialPayments: number;
    missedPayments: number;
    onTimePaymentRate: number;
    latePaymentRate: number;
    averageDaysLate: number;
    totalCollected: number;
    collectionRate: number;
    portfolioAtRisk30: number; // PAR 30
    portfolioAtRisk60: number; // PAR 60
    portfolioAtRisk90: number; // PAR 90
}

export interface DefaultRateData {
    totalLoans: number;
    defaultedLoans: number;
    defaultRate: number;
    totalDefaultedAmount: number;
    averageDefaultAmount: number;
    defaultsByProduct: {
        productId: string;
        productName: string;
        count: number;
        rate: number;
    }[];
    agingAnalysis: {
        range: string;
        count: number;
        amount: number;
    }[];
}

export interface RevenueReportData {
    totalRevenue: number;
    interestIncome: number;
    penaltyIncome: number;
    processingFees: number;
    otherFees: number;
    revenueByMonth: {
        month: string;
        interestIncome: number;
        penaltyIncome: number;
        processingFees: number;
        total: number;
    }[];
    revenueByProduct: {
        productId: string;
        productName: string;
        interestIncome: number;
        penaltyIncome: number;
        total: number;
    }[];
}

export interface CashFlowReportData {
    totalInflows: number;
    totalOutflows: number;
    netCashFlow: number;
    loanDisbursements: number;
    principalCollected: number;
    interestCollected: number;
    penaltyCollected: number;
    feesCollected: number;
    cashFlowByMonth: {
        month: string;
        inflows: number;
        outflows: number;
        netCashFlow: number;
    }[];
}

interface DateRange {
    startDate?: Date;
    endDate?: Date;
}

class ReportService {
    /**
     * Get portfolio overview report
     */
    async getPortfolioReport(
        dateRange?: DateRange
    ): Promise<PortfolioReportData> {
        const whereClause: any = {};
        if (dateRange?.startDate || dateRange?.endDate) {
            whereClause.disbursementDate = {};
            if (dateRange.startDate) {
                whereClause.disbursementDate[Op.gte] = dateRange.startDate;
            }
            if (dateRange.endDate) {
                whereClause.disbursementDate[Op.lte] = dateRange.endDate;
            }
            // Only include loans with disbursement date when filtering by date
            whereClause.disbursementDate[Op.ne] = null;
        }

        // Get total loans and basic stats
        const loans = await Loan.findAll({
            where: whereClause,
            include: [{ model: LoanProduct, as: "loanProduct" }],
        });

        const totalLoans = loans.length;
        const activeLoans = loans.filter(
            loan =>
                loan.status === LoanStatus.ACTIVE ||
                loan.status === LoanStatus.PENDING_DISBURSEMENT
        ).length;

        // Use disbursedAmount for total disbursed (only count actually disbursed loans)
        const totalDisbursed = loans.reduce(
            (sum, loan) => sum + (Number(loan.disbursedAmount) || 0),
            0
        );
        const totalOutstanding = loans.reduce(
            (sum, loan) => sum + (Number(loan.totalOutstanding) || 0),
            0
        );
        // Note: Detailed breakdown not available in current model
        const totalPrincipalOutstanding = 0; // Would need calculation from repayment schedules
        const totalInterestOutstanding = 0; // Would need calculation from repayment schedules
        const totalPenaltyOutstanding = 0; // Would need calculation from penalties

        // Loans by status
        const loansByStatus = Object.values(LoanStatus).map(status => {
            const statusLoans = loans.filter(loan => loan.status === status);
            return {
                status,
                count: statusLoans.length,
                totalAmount: statusLoans.reduce(
                    (sum, loan) => sum + Number(loan.principalAmount),
                    0
                ),
            };
        });

        // Loans by product
        const productMap = new Map<
            string,
            { productName: string; count: number; totalAmount: number }
        >();
        loans.forEach((loan: any) => {
            if (loan.loanProduct) {
                const existing = productMap.get(loan.loanProductId) || {
                    productName: loan.loanProduct.name,
                    count: 0,
                    totalAmount: 0,
                };
                existing.count++;
                existing.totalAmount += Number(loan.principalAmount);
                productMap.set(loan.loanProductId, existing);
            }
        });

        const loansByProduct = Array.from(productMap.entries()).map(
            ([productId, data]) => ({
                productId,
                ...data,
            })
        );

        const averageLoanAmount =
            totalLoans > 0 ? totalDisbursed / totalLoans : 0;
        const averageInterestRate =
            totalLoans > 0
                ? loans.reduce(
                      (sum, loan) => sum + Number(loan.interestRate),
                      0
                  ) / totalLoans
                : 0;

        return {
            totalLoans,
            activeLoans,
            totalDisbursed,
            totalOutstanding,
            totalPrincipalOutstanding,
            totalInterestOutstanding,
            totalPenaltyOutstanding,
            loansByStatus: loansByStatus.filter(item => item.count > 0),
            loansByProduct,
            averageLoanAmount,
            averageInterestRate,
        };
    }

    /**
     * Get repayment performance report
     */
    async getRepaymentPerformanceReport(
        dateRange?: DateRange
    ): Promise<RepaymentPerformanceData> {
        const whereClause: any = {};
        if (dateRange?.startDate || dateRange?.endDate) {
            whereClause.dueDate = {};
            if (dateRange.startDate) {
                whereClause.dueDate[Op.gte] = dateRange.startDate;
            }
            if (dateRange.endDate) {
                whereClause.dueDate[Op.lte] = dateRange.endDate;
            }
        }

        const schedules = await RepaymentSchedule.findAll({
            where: whereClause,
            include: [
                {
                    model: Loan,
                    as: "loan",
                },
            ],
        });

        const totalScheduledPayments = schedules.length;
        const paidPayments = schedules.filter(
            s => s.status === RepaymentStatus.PAID
        ).length;
        const partialPayments = schedules.filter(
            s => s.status === RepaymentStatus.PARTIALLY_PAID
        ).length;
        const missedPayments = schedules.filter(
            s =>
                s.status === RepaymentStatus.PENDING &&
                new Date(s.dueDate) < new Date()
        ).length;

        // Calculate on-time and late payment rates
        const paidSchedules = schedules.filter(
            s =>
                s.status === RepaymentStatus.PAID ||
                s.status === RepaymentStatus.PARTIALLY_PAID
        );
        const onTimePayments = paidSchedules.filter(s => {
            if (!s.paidDate) return false;
            return new Date(s.paidDate) <= new Date(s.dueDate);
        }).length;

        const onTimePaymentRate =
            paidSchedules.length > 0
                ? (onTimePayments / paidSchedules.length) * 100
                : 0;
        const latePaymentRate = 100 - onTimePaymentRate;

        // Calculate average days late
        const latePayments = paidSchedules.filter(s => {
            if (!s.paidDate) return false;
            return new Date(s.paidDate) > new Date(s.dueDate);
        });

        const totalDaysLate = latePayments.reduce((sum, s) => {
            if (!s.paidDate) return sum;
            const daysLate = Math.floor(
                (new Date(s.paidDate).getTime() -
                    new Date(s.dueDate).getTime()) /
                    (1000 * 60 * 60 * 24)
            );
            return sum + daysLate;
        }, 0);

        const averageDaysLate =
            latePayments.length > 0 ? totalDaysLate / latePayments.length : 0;

        // Total collected
        const totalCollected = schedules.reduce(
            (sum, s) => sum + Number(s.paidAmount || 0),
            0
        );

        // Collection rate (collected vs scheduled)
        const totalScheduled = schedules.reduce(
            (sum, s) => sum + Number(s.totalAmount),
            0
        );
        const collectionRate =
            totalScheduled > 0 ? (totalCollected / totalScheduled) * 100 : 0;

        // Portfolio at Risk (PAR) - loans with overdue payments
        const activeLoans = await Loan.findAll({
            where: {
                status: {
                    [Op.in]: [
                        LoanStatus.ACTIVE,
                        LoanStatus.PENDING_DISBURSEMENT,
                    ],
                },
            },
        });

        const par30Loans = activeLoans.filter(loan => {
            const overdueSchedules = schedules.filter(
                s =>
                    s.loanId === loan.id &&
                    s.status === RepaymentStatus.PENDING &&
                    new Date(s.dueDate) < new Date() &&
                    Math.floor(
                        (new Date().getTime() - new Date(s.dueDate).getTime()) /
                            (1000 * 60 * 60 * 24)
                    ) >= 30
            );
            return overdueSchedules.length > 0;
        });

        const par60Loans = activeLoans.filter(loan => {
            const overdueSchedules = schedules.filter(
                s =>
                    s.loanId === loan.id &&
                    s.status === RepaymentStatus.PENDING &&
                    new Date(s.dueDate) < new Date() &&
                    Math.floor(
                        (new Date().getTime() - new Date(s.dueDate).getTime()) /
                            (1000 * 60 * 60 * 24)
                    ) >= 60
            );
            return overdueSchedules.length > 0;
        });

        const par90Loans = activeLoans.filter(loan => {
            const overdueSchedules = schedules.filter(
                s =>
                    s.loanId === loan.id &&
                    s.status === RepaymentStatus.PENDING &&
                    new Date(s.dueDate) < new Date() &&
                    Math.floor(
                        (new Date().getTime() - new Date(s.dueDate).getTime()) /
                            (1000 * 60 * 60 * 24)
                    ) >= 90
            );
            return overdueSchedules.length > 0;
        });

        const totalActiveOutstanding = activeLoans.reduce(
            (sum, loan) => sum + (Number(loan.totalOutstanding) || 0),
            0
        );

        const par30Outstanding = par30Loans.reduce(
            (sum, loan) => sum + (Number(loan.totalOutstanding) || 0),
            0
        );
        const par60Outstanding = par60Loans.reduce(
            (sum, loan) => sum + (Number(loan.totalOutstanding) || 0),
            0
        );
        const par90Outstanding = par90Loans.reduce(
            (sum, loan) => sum + (Number(loan.totalOutstanding) || 0),
            0
        );

        const portfolioAtRisk30 =
            totalActiveOutstanding > 0
                ? (par30Outstanding / totalActiveOutstanding) * 100
                : 0;
        const portfolioAtRisk60 =
            totalActiveOutstanding > 0
                ? (par60Outstanding / totalActiveOutstanding) * 100
                : 0;
        const portfolioAtRisk90 =
            totalActiveOutstanding > 0
                ? (par90Outstanding / totalActiveOutstanding) * 100
                : 0;

        return {
            totalScheduledPayments,
            paidPayments,
            partialPayments,
            missedPayments,
            onTimePaymentRate,
            latePaymentRate,
            averageDaysLate,
            totalCollected,
            collectionRate,
            portfolioAtRisk30,
            portfolioAtRisk60,
            portfolioAtRisk90,
        };
    }

    /**
     * Get default rate report
     */
    async getDefaultRateReport(
        dateRange?: DateRange
    ): Promise<DefaultRateData> {
        const whereClause: any = {};
        if (dateRange?.startDate || dateRange?.endDate) {
            whereClause.disbursementDate = {};
            if (dateRange.startDate) {
                whereClause.disbursementDate[Op.gte] = dateRange.startDate;
            }
            if (dateRange.endDate) {
                whereClause.disbursementDate[Op.lte] = dateRange.endDate;
            }
        }

        const allLoans = await Loan.findAll({
            where: whereClause,
            include: [{ model: LoanProduct, as: "loanProduct" }],
        });

        const defaultedLoans = allLoans.filter(
            loan =>
                loan.status === LoanStatus.DEFAULTED ||
                loan.status === LoanStatus.WRITTEN_OFF
        );

        const totalLoans = allLoans.length;
        const defaultedCount = defaultedLoans.length;
        const defaultRate =
            totalLoans > 0 ? (defaultedCount / totalLoans) * 100 : 0;

        const totalDefaultedAmount = defaultedLoans.reduce(
            (sum, loan) => sum + Number(loan.totalOutstanding),
            0
        );
        const averageDefaultAmount =
            defaultedCount > 0 ? totalDefaultedAmount / defaultedCount : 0;

        // Defaults by product
        const productMap = new Map<
            string,
            { productName: string; count: number; totalCount: number }
        >();

        allLoans.forEach((loan: any) => {
            if (loan.loanProduct) {
                const existing = productMap.get(loan.loanProductId) || {
                    productName: loan.loanProduct.productName,
                    count: 0,
                    totalCount: 0,
                };
                existing.totalCount++;
                if (
                    loan.status === LoanStatus.DEFAULTED ||
                    loan.status === LoanStatus.WRITTEN_OFF
                ) {
                    existing.count++;
                }
                productMap.set(loan.loanProductId, existing);
            }
        });

        const defaultsByProduct = Array.from(productMap.entries()).map(
            ([productId, data]) => ({
                productId,
                productName: data.productName,
                count: data.count,
                rate:
                    data.totalCount > 0
                        ? (data.count / data.totalCount) * 100
                        : 0,
            })
        );

        // Aging analysis for defaulted loans
        const agingRanges = [
            { range: "0-30 days", min: 0, max: 30 },
            { range: "31-60 days", min: 31, max: 60 },
            { range: "61-90 days", min: 61, max: 90 },
            { range: "91-180 days", min: 91, max: 180 },
            { range: "181-365 days", min: 181, max: 365 },
            { range: "365+ days", min: 366, max: Infinity },
        ];

        const agingAnalysis = agingRanges.map(({ range, min, max }) => {
            const loansInRange = defaultedLoans.filter(loan => {
                if (!loan.expectedEndDate) return false;
                const daysOverdue = Math.floor(
                    (new Date().getTime() -
                        new Date(loan.expectedEndDate).getTime()) /
                        (1000 * 60 * 60 * 24)
                );
                return daysOverdue >= min && daysOverdue <= max;
            });

            return {
                range,
                count: loansInRange.length,
                amount: loansInRange.reduce(
                    (sum, loan) => sum + Number(loan.totalOutstanding),
                    0
                ),
            };
        });

        return {
            totalLoans,
            defaultedLoans: defaultedCount,
            defaultRate,
            totalDefaultedAmount,
            averageDefaultAmount,
            defaultsByProduct,
            agingAnalysis,
        };
    }

    /**
     * Get revenue report
     */
    async getRevenueReport(dateRange?: DateRange): Promise<RevenueReportData> {
        const whereClause: any = {};
        if (dateRange?.startDate || dateRange?.endDate) {
            whereClause.transactionDate = {};
            if (dateRange.startDate) {
                whereClause.transactionDate[Op.gte] = dateRange.startDate;
            }
            if (dateRange.endDate) {
                whereClause.transactionDate[Op.lte] = dateRange.endDate;
            }
        }

        // Get revenue accounts from ledger entries
        const revenueAccounts = await ChartOfAccount.findAll({
            where: {
                accountType: AccountType.REVENUE,
            },
        });

        const accountIds = revenueAccounts.map(acc => acc.id);

        const ledgerEntries = await LedgerEntry.findAll({
            where: {
                accountId: { [Op.in]: accountIds },
                ...whereClause,
            },
            include: [
                {
                    model: ChartOfAccount,
                    as: "account",
                },
            ],
        });

        // Calculate total revenue by category
        let interestIncome = 0;
        let penaltyIncome = 0;
        let processingFees = 0;
        let otherFees = 0;

        ledgerEntries.forEach((entry: any) => {
            const amount = Number(entry.amount);
            const account = entry.account;

            if (!account) return;

            // Credit entries increase revenue
            if (entry.entryType === "credit") {
                if (
                    account.accountCategory === AccountCategory.INTEREST_INCOME
                ) {
                    interestIncome += amount;
                } else if (
                    account.accountCategory === AccountCategory.PENALTY_INCOME
                ) {
                    penaltyIncome += amount;
                } else if (
                    account.accountCategory === AccountCategory.FEE_INCOME
                ) {
                    processingFees += amount;
                } else {
                    otherFees += amount;
                }
            }
        });

        const totalRevenue =
            interestIncome + penaltyIncome + processingFees + otherFees;

        // Revenue by month
        const monthlyRevenueMap = new Map<
            string,
            {
                interestIncome: number;
                penaltyIncome: number;
                processingFees: number;
                total: number;
            }
        >();

        ledgerEntries.forEach((entry: any) => {
            const date = new Date(entry.transactionDate);
            const monthKey = `${date.getFullYear()}-${String(
                date.getMonth() + 1
            ).padStart(2, "0")}`;

            const existing = monthlyRevenueMap.get(monthKey) || {
                interestIncome: 0,
                penaltyIncome: 0,
                processingFees: 0,
                total: 0,
            };

            const amount = Number(entry.amount);
            const account = entry.account;

            if (account && entry.entryType === "credit") {
                if (
                    account.accountCategory === AccountCategory.INTEREST_INCOME
                ) {
                    existing.interestIncome += amount;
                } else if (
                    account.accountCategory === AccountCategory.PENALTY_INCOME
                ) {
                    existing.penaltyIncome += amount;
                } else if (
                    account.accountCategory === AccountCategory.FEE_INCOME
                ) {
                    existing.processingFees += amount;
                }
                existing.total += amount;
            }

            monthlyRevenueMap.set(monthKey, existing);
        });

        const revenueByMonth = Array.from(monthlyRevenueMap.entries())
            .map(([month, data]) => ({
                month,
                ...data,
            }))
            .sort((a, b) => a.month.localeCompare(b.month));

        // Revenue by product (from loans)
        const loans = await Loan.findAll({
            include: [{ model: LoanProduct, as: "loanProduct" }],
        });

        const productRevenueMap = new Map<
            string,
            {
                productName: string;
                interestIncome: number;
                penaltyIncome: number;
                total: number;
            }
        >();

        // We'll use payments to calculate revenue by product
        const payments = await Payment.findAll({
            where: dateRange
                ? {
                      paymentDate: {
                          ...(dateRange.startDate && {
                              [Op.gte]: dateRange.startDate,
                          }),
                          ...(dateRange.endDate && {
                              [Op.lte]: dateRange.endDate,
                          }),
                      },
                  }
                : {},
            include: [
                {
                    model: Loan,
                    as: "loan",
                    include: [{ model: LoanProduct, as: "loanProduct" }],
                },
            ],
        });

        payments.forEach((payment: any) => {
            if (payment.loan?.loanProduct) {
                const productId = payment.loan.loanProductId;
                const existing = productRevenueMap.get(productId) || {
                    productName: payment.loan.loanProduct.productName,
                    interestIncome: 0,
                    penaltyIncome: 0,
                    total: 0,
                };

                existing.interestIncome += Number(payment.interestPaid || 0);
                existing.penaltyIncome += Number(payment.penaltyPaid || 0);
                existing.total +=
                    Number(payment.interestPaid || 0) +
                    Number(payment.penaltyPaid || 0);

                productRevenueMap.set(productId, existing);
            }
        });

        const revenueByProduct = Array.from(productRevenueMap.entries()).map(
            ([productId, data]) => ({
                productId,
                ...data,
            })
        );

        return {
            totalRevenue,
            interestIncome,
            penaltyIncome,
            processingFees,
            otherFees,
            revenueByMonth,
            revenueByProduct,
        };
    }

    /**
     * Get cash flow report
     */
    async getCashFlowReport(
        dateRange?: DateRange
    ): Promise<CashFlowReportData> {
        const whereClause: any = {};
        if (dateRange?.startDate || dateRange?.endDate) {
            whereClause.transactionDate = {};
            if (dateRange.startDate) {
                whereClause.transactionDate[Op.gte] = dateRange.startDate;
            }
            if (dateRange.endDate) {
                whereClause.transactionDate[Op.lte] = dateRange.endDate;
            }
        }

        // Get cash and bank accounts
        const cashAccounts = await ChartOfAccount.findAll({
            where: {
                accountCategory: {
                    [Op.in]: [AccountCategory.CASH, AccountCategory.BANK],
                },
            },
        });

        const accountIds = cashAccounts.map(acc => acc.id);

        const ledgerEntries = await LedgerEntry.findAll({
            where: {
                accountId: { [Op.in]: accountIds },
                ...whereClause,
            },
            include: [
                {
                    model: ChartOfAccount,
                    as: "account",
                },
            ],
        });

        let totalInflows = 0;
        let totalOutflows = 0;
        let principalCollected = 0;
        let interestCollected = 0;
        let penaltyCollected = 0;
        let feesCollected = 0;
        let loanDisbursements = 0;

        ledgerEntries.forEach(entry => {
            const amount = Number(entry.amount);

            // Debit to cash account = inflow
            if (entry.entryType === "debit") {
                totalInflows += amount;

                // Categorize by transaction type
                switch (entry.transactionType) {
                    case TransactionType.PRINCIPAL_PAYMENT:
                        principalCollected += amount;
                        break;
                    case TransactionType.INTEREST_PAYMENT:
                        interestCollected += amount;
                        break;
                    case TransactionType.PENALTY_PAYMENT:
                        penaltyCollected += amount;
                        break;
                    case TransactionType.PROCESSING_FEE:
                        feesCollected += amount;
                        break;
                }
            }
            // Credit to cash account = outflow
            else if (entry.entryType === "credit") {
                totalOutflows += amount;

                if (
                    entry.transactionType === TransactionType.LOAN_DISBURSEMENT
                ) {
                    loanDisbursements += amount;
                }
            }
        });

        const netCashFlow = totalInflows - totalOutflows;

        // Cash flow by month
        const monthlyCashFlowMap = new Map<
            string,
            { inflows: number; outflows: number; netCashFlow: number }
        >();

        ledgerEntries.forEach(entry => {
            const date = new Date(entry.transactionDate);
            const monthKey = `${date.getFullYear()}-${String(
                date.getMonth() + 1
            ).padStart(2, "0")}`;

            const existing = monthlyCashFlowMap.get(monthKey) || {
                inflows: 0,
                outflows: 0,
                netCashFlow: 0,
            };

            const amount = Number(entry.amount);

            if (entry.entryType === "debit") {
                existing.inflows += amount;
            } else if (entry.entryType === "credit") {
                existing.outflows += amount;
            }

            existing.netCashFlow = existing.inflows - existing.outflows;

            monthlyCashFlowMap.set(monthKey, existing);
        });

        const cashFlowByMonth = Array.from(monthlyCashFlowMap.entries())
            .map(([month, data]) => ({
                month,
                ...data,
            }))
            .sort((a, b) => a.month.localeCompare(b.month));

        return {
            totalInflows,
            totalOutflows,
            netCashFlow,
            loanDisbursements,
            principalCollected,
            interestCollected,
            penaltyCollected,
            feesCollected,
            cashFlowByMonth,
        };
    }

    /**
     * Get comprehensive dashboard summary
     */
    async getDashboardSummary(dateRange?: DateRange) {
        const [portfolio, repayment, defaults, revenue, cashFlow] =
            await Promise.all([
                this.getPortfolioReport(dateRange),
                this.getRepaymentPerformanceReport(dateRange),
                this.getDefaultRateReport(dateRange),
                this.getRevenueReport(dateRange),
                this.getCashFlowReport(dateRange),
            ]);

        return {
            portfolio,
            repayment,
            defaults,
            revenue,
            cashFlow,
            generatedAt: new Date(),
        };
    }
}

export default new ReportService();
