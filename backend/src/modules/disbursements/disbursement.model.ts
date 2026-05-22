import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";

export enum DisbursementStatus {
    PENDING = "pending",
    APPROVED = "approved",
    COMPLETED = "completed",
    FAILED = "failed",
    CANCELLED = "cancelled",
}

export interface DisbursementAttributes {
    id: string;
    loanId: string;
    amount: number;
    disbursementDate: Date;
    disbursementMethod: "cash" | "bank_transfer" | "mobile_money" | "cheque";
    referenceNumber?: string;
    status: DisbursementStatus;
    approvedBy?: string;
    approvalDate?: Date;
    disbursedBy?: string;
    bankName?: string;
    accountNumber?: string;
    mobileMoneyProvider?: string;
    mobileMoneyNumber?: string;
    chequeNumber?: string;
    notes?: string;
    failureReason?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface DisbursementCreationAttributes
    extends Optional<
        DisbursementAttributes,
        | "id"
        | "referenceNumber"
        | "approvedBy"
        | "approvalDate"
        | "disbursedBy"
        | "bankName"
        | "accountNumber"
        | "mobileMoneyProvider"
        | "mobileMoneyNumber"
        | "chequeNumber"
        | "notes"
        | "failureReason"
        | "createdAt"
        | "updatedAt"
    > {}

class Disbursement
    extends Model<DisbursementAttributes, DisbursementCreationAttributes>
    implements DisbursementAttributes
{
    public id!: string;
    public loanId!: string;
    public amount!: number;
    public disbursementDate!: Date;
    public disbursementMethod!:
        | "cash"
        | "bank_transfer"
        | "mobile_money"
        | "cheque";
    public referenceNumber?: string;
    public status!: DisbursementStatus;
    public approvedBy?: string;
    public approvalDate?: Date;
    public disbursedBy?: string;
    public bankName?: string;
    public accountNumber?: string;
    public mobileMoneyProvider?: string;
    public mobileMoneyNumber?: string;
    public chequeNumber?: string;
    public notes?: string;
    public failureReason?: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Disbursement.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        loanId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: "loans",
                key: "id",
            },
        },
        amount: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
        },
        disbursementDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        disbursementMethod: {
            type: DataTypes.ENUM(
                "cash",
                "bank_transfer",
                "mobile_money",
                "cheque"
            ),
            allowNull: false,
        },
        referenceNumber: {
            type: DataTypes.STRING,
            allowNull: true,
            unique: true,
        },
        status: {
            type: DataTypes.ENUM(...Object.values(DisbursementStatus)),
            allowNull: false,
            defaultValue: DisbursementStatus.PENDING,
        },
        approvedBy: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: "users",
                key: "id",
            },
        },
        approvalDate: {
            type: DataTypes.DATE,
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
        bankName: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        accountNumber: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        mobileMoneyProvider: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        mobileMoneyNumber: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        chequeNumber: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        failureReason: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: "disbursements",
        timestamps: true,
        indexes: [
            { fields: ["loanId"] },
            { fields: ["status"] },
            { fields: ["disbursementDate"] },
            { fields: ["referenceNumber"] },
        ],
    }
);

export default Disbursement;
