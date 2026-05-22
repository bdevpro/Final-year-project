import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";

// Transaction types representing loan lifecycle events
export enum TransactionType {
    LOAN_DISBURSEMENT = "loan_disbursement",
    PRINCIPAL_PAYMENT = "principal_payment",
    INTEREST_PAYMENT = "interest_payment",
    PENALTY_PAYMENT = "penalty_payment",
    PENALTY_APPLIED = "penalty_applied",
    PENALTY_WAIVED = "penalty_waived",
    PROCESSING_FEE = "processing_fee",
    LOAN_WRITEOFF = "loan_writeoff",
    LOAN_REVERSAL = "loan_reversal",
    ADJUSTMENT = "adjustment",
}

// Entry type for double-entry bookkeeping
export enum EntryType {
    DEBIT = "debit",
    CREDIT = "credit",
}

export interface LedgerEntryAttributes {
    id: string;
    transactionId: string; // Groups related entries (debit & credit)
    transactionType: TransactionType;
    accountId: string; // Reference to chart of accounts
    entryType: EntryType; // Debit or Credit
    amount: number;
    referenceType: string; // Type of related entity (loan, payment, penalty)
    referenceId: string; // ID of related entity
    description: string;
    transactionDate: Date;
    createdBy?: string; // User who created this entry
    metadata?: object; // Additional context (JSON)
    createdAt?: Date;
    updatedAt?: Date;
}

export interface LedgerEntryCreationAttributes
    extends Optional<
        LedgerEntryAttributes,
        "id" | "createdBy" | "metadata" | "createdAt" | "updatedAt"
    > {}

class LedgerEntry
    extends Model<LedgerEntryAttributes, LedgerEntryCreationAttributes>
    implements LedgerEntryAttributes
{
    public id!: string;
    public transactionId!: string;
    public transactionType!: TransactionType;
    public accountId!: string;
    public entryType!: EntryType;
    public amount!: number;
    public referenceType!: string;
    public referenceId!: string;
    public description!: string;
    public transactionDate!: Date;
    public createdBy?: string;
    public metadata?: object;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

LedgerEntry.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        transactionId: {
            type: DataTypes.UUID,
            allowNull: false,
            comment:
                "Groups debit and credit entries for double-entry bookkeeping",
        },
        transactionType: {
            type: DataTypes.ENUM(...Object.values(TransactionType)),
            allowNull: false,
            comment:
                "Type of transaction (disbursement, payment, penalty, etc.)",
        },
        accountId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: "chart_of_accounts",
                key: "id",
            },
            comment: "Reference to chart of accounts",
        },
        entryType: {
            type: DataTypes.ENUM(...Object.values(EntryType)),
            allowNull: false,
            comment: "Debit or Credit",
        },
        amount: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            comment: "Amount for this entry (always positive)",
        },
        referenceType: {
            type: DataTypes.STRING(50),
            allowNull: false,
            comment:
                "Type of related entity (loan, payment, penalty, disbursement)",
        },
        referenceId: {
            type: DataTypes.UUID,
            allowNull: false,
            comment: "ID of the related entity",
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: false,
            comment: "Description of the transaction",
        },
        transactionDate: {
            type: DataTypes.DATE,
            allowNull: false,
            comment: "Date when the transaction occurred",
        },
        createdBy: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: "users",
                key: "id",
            },
            comment: "User who created this entry",
        },
        metadata: {
            type: DataTypes.JSON,
            allowNull: true,
            comment: "Additional context in JSON format",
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
        tableName: "ledger_entries",
        timestamps: true,
        indexes: [
            { fields: ["transactionId"] },
            { fields: ["accountId"] },
            { fields: ["transactionType"] },
            { fields: ["entryType"] },
            { fields: ["referenceType", "referenceId"] },
            { fields: ["transactionDate"] },
            { fields: ["createdBy"] },
        ],
    }
);

export default LedgerEntry;
