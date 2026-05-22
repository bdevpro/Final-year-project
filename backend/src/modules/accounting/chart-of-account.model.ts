import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";

// Account types following standard accounting principles
export enum AccountType {
    ASSET = "asset",
    LIABILITY = "liability",
    EQUITY = "equity",
    REVENUE = "revenue",
    EXPENSE = "expense",
}

// Specific account categories
export enum AccountCategory {
    // Assets
    CASH = "cash",
    BANK = "bank",
    LOANS_RECEIVABLE = "loans_receivable",
    ACCRUED_INTEREST = "accrued_interest",

    // Liabilities
    BORROWER_DEPOSITS = "borrower_deposits",
    ACCRUED_EXPENSES = "accrued_expenses",

    // Equity
    CAPITAL = "capital",
    RETAINED_EARNINGS = "retained_earnings",

    // Revenue
    INTEREST_INCOME = "interest_income",
    PENALTY_INCOME = "penalty_income",
    PROCESSING_FEE_INCOME = "processing_fee_income",

    // Expenses
    BAD_DEBT_EXPENSE = "bad_debt_expense",
    OPERATING_EXPENSE = "operating_expense",
    WAIVED_PENALTIES = "waived_penalties",
}

export interface ChartOfAccountAttributes {
    id: string;
    accountCode: string;
    accountName: string;
    accountType: AccountType;
    accountCategory: AccountCategory;
    parentAccountId?: string;
    description?: string;
    isActive: boolean;
    balance: number; // Current balance for quick access
    createdAt?: Date;
    updatedAt?: Date;
}

export interface ChartOfAccountCreationAttributes
    extends Optional<
        ChartOfAccountAttributes,
        | "id"
        | "parentAccountId"
        | "description"
        | "isActive"
        | "balance"
        | "createdAt"
        | "updatedAt"
    > {}

class ChartOfAccount
    extends Model<ChartOfAccountAttributes, ChartOfAccountCreationAttributes>
    implements ChartOfAccountAttributes
{
    public id!: string;
    public accountCode!: string;
    public accountName!: string;
    public accountType!: AccountType;
    public accountCategory!: AccountCategory;
    public parentAccountId?: string;
    public description?: string;
    public isActive!: boolean;
    public balance!: number;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

ChartOfAccount.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        accountCode: {
            type: DataTypes.STRING(20),
            allowNull: false,
            unique: true,
            comment: "Unique account code (e.g., 1000, 2000, 3000)",
        },
        accountName: {
            type: DataTypes.STRING(100),
            allowNull: false,
            comment: "Account name (e.g., Cash on Hand, Loans Receivable)",
        },
        accountType: {
            type: DataTypes.ENUM(...Object.values(AccountType)),
            allowNull: false,
            comment:
                "Type of account: asset, liability, equity, revenue, expense",
        },
        accountCategory: {
            type: DataTypes.ENUM(...Object.values(AccountCategory)),
            allowNull: false,
            comment: "Specific category within the account type",
        },
        parentAccountId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: "chart_of_accounts",
                key: "id",
            },
            comment: "Parent account for hierarchical structure",
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
            allowNull: false,
        },
        balance: {
            type: DataTypes.DECIMAL(20, 2),
            defaultValue: 0,
            allowNull: false,
            comment:
                "Current balance (debit positive for assets/expenses, credit positive for liabilities/equity/revenue)",
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        updatedAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
    },
    {
        sequelize,
        tableName: "chart_of_accounts",
        timestamps: true,
        indexes: [
            { fields: ["accountCode"], unique: true },
            { fields: ["accountType"] },
            { fields: ["accountCategory"] },
            { fields: ["isActive"] },
        ],
    }
);

export default ChartOfAccount;
