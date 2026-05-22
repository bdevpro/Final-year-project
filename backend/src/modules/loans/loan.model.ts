import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";

export enum LoanStatus {
    PENDING_DISBURSEMENT = "pending_disbursement",
    ACTIVE = "active",
    COMPLETED = "completed",
    DEFAULTED = "defaulted",
    WRITTEN_OFF = "written_off",
}

export enum DisbursementMethod {
    CASH = "cash",
    BANK_TRANSFER = "bank_transfer",
    MOBILE_MONEY = "mobile_money",
    CHEQUE = "cheque",
}

export interface LoanAttributes {
    id: string;
    loanApplicationId: string;
    borrowerId: string;
    loanProductId: string;
    principalAmount: number;
    interestRate: number;
    interestType: "flat" | "reducing";
    tenure: number;
    tenureType: "daily" | "weekly" | "monthly";
    totalInterest: number;
    totalPayable: number;
    status: LoanStatus;

    disbursedAmount: number;
    disbursementDate?: Date;
    disbursementMethod?: DisbursementMethod;
    disbursementReference?: string;
    disbursedBy?: string;
    disbursementNotes?: string;

    totalPaid: number;
    totalOutstanding: number;
    nextPaymentDate?: Date;
    nextPaymentAmount?: number;

    startDate: Date;
    expectedEndDate: Date;
    actualEndDate?: Date;

    approvedBy: string;
    approvalDate: Date;
    notes?: string;

    createdAt?: Date;
    updatedAt?: Date;
}

export interface LoanCreationAttributes
    extends Optional<
        LoanAttributes,
        | "id"
        | "disbursedAmount"
        | "disbursementDate"
        | "disbursementMethod"
        | "disbursementReference"
        | "disbursedBy"
        | "disbursementNotes"
        | "totalPaid"
        | "totalOutstanding"
        | "nextPaymentDate"
        | "nextPaymentAmount"
        | "actualEndDate"
        | "notes"
        | "createdAt"
        | "updatedAt"
    > {}

class Loan
    extends Model<LoanAttributes, LoanCreationAttributes>
    implements LoanAttributes
{
    public id!: string;
    public loanApplicationId!: string;
    public borrowerId!: string;
    public loanProductId!: string;
    public principalAmount!: number;
    public interestRate!: number;
    public interestType!: "flat" | "reducing";
    public tenure!: number;
    public tenureType!: "daily" | "weekly" | "monthly";
    public totalInterest!: number;
    public totalPayable!: number;
    public status!: LoanStatus;

    public disbursedAmount!: number;
    public disbursementDate?: Date;
    public disbursementMethod?: DisbursementMethod;
    public disbursementReference?: string;
    public disbursedBy?: string;
    public disbursementNotes?: string;

    public totalPaid!: number;
    public totalOutstanding!: number;
    public nextPaymentDate?: Date;
    public nextPaymentAmount?: number;

    public startDate!: Date;
    public expectedEndDate!: Date;
    public actualEndDate?: Date;

    public approvedBy!: string;
    public approvalDate!: Date;
    public notes?: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;

    // Calculate days overdue
    public get daysOverdue(): number {
        if (!this.nextPaymentDate || this.status !== LoanStatus.ACTIVE) {
            return 0;
        }
        const today = new Date();
        const diffTime = today.getTime() - this.nextPaymentDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 0;
    }

    // Check if loan is overdue
    public get isOverdue(): boolean {
        return this.daysOverdue > 0;
    }

    // Calculate outstanding percentage
    public get outstandingPercentage(): number {
        if (this.totalPayable === 0) return 0;
        return (this.totalOutstanding / this.totalPayable) * 100;
    }
}

Loan.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        loanApplicationId: {
            type: DataTypes.UUID,
            allowNull: false,
            unique: true,
            references: {
                model: "loan_applications",
                key: "id",
            },
        },
        borrowerId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: "borrowers",
                key: "id",
            },
        },
        loanProductId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: "loan_products",
                key: "id",
            },
        },
        principalAmount: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
        },
        interestRate: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
        },
        interestType: {
            type: DataTypes.ENUM("flat", "reducing"),
            allowNull: false,
        },
        tenure: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        tenureType: {
            type: DataTypes.ENUM("daily", "weekly", "monthly"),
            allowNull: false,
        },
        totalInterest: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
        },
        totalPayable: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM(...Object.values(LoanStatus)),
            allowNull: false,
            defaultValue: LoanStatus.PENDING_DISBURSEMENT,
        },
        disbursedAmount: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        disbursementDate: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        disbursementMethod: {
            type: DataTypes.ENUM(...Object.values(DisbursementMethod)),
            allowNull: true,
        },
        disbursementReference: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        disbursedBy: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: "users",
                key: "id",
            },
        },
        disbursementNotes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        totalPaid: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        totalOutstanding: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        nextPaymentDate: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        nextPaymentAmount: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: true,
        },
        startDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        expectedEndDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        actualEndDate: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        approvedBy: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: "users",
                key: "id",
            },
        },
        approvalDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: "loans",
        timestamps: true,
        indexes: [
            { fields: ["borrowerId"] },
            { fields: ["loanProductId"] },
            { fields: ["status"] },
            { fields: ["nextPaymentDate"] },
        ],
    }
);

export default Loan;
