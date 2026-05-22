import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";

export enum PaymentMethod {
    CASH = "cash",
    BANK_TRANSFER = "bank_transfer",
    MOBILE_MONEY = "mobile_money",
    CHEQUE = "cheque",
    CARD = "card",
}

export enum PaymentStatus {
    PENDING = "pending",
    COMPLETED = "completed",
    FAILED = "failed",
    REVERSED = "reversed",
}

export interface PaymentAttributes {
    id: string;
    loanId: string;
    borrowerId: string;
    amount: number;
    paymentMethod: PaymentMethod;
    paymentDate: Date;
    transactionReference?: string;
    status: PaymentStatus;

    // Allocation details
    principalPaid: number;
    interestPaid: number;
    penaltyPaid: number;

    // Processing details
    receivedBy?: string; // User ID who received payment
    verifiedBy?: string; // User ID who verified payment
    verificationDate?: Date;

    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface PaymentCreationAttributes
    extends Optional<
        PaymentAttributes,
        | "id"
        | "transactionReference"
        | "principalPaid"
        | "interestPaid"
        | "penaltyPaid"
        | "receivedBy"
        | "verifiedBy"
        | "verificationDate"
        | "notes"
        | "createdAt"
        | "updatedAt"
    > {}

class Payment
    extends Model<PaymentAttributes, PaymentCreationAttributes>
    implements PaymentAttributes
{
    public id!: string;
    public loanId!: string;
    public borrowerId!: string;
    public amount!: number;
    public paymentMethod!: PaymentMethod;
    public paymentDate!: Date;
    public transactionReference?: string;
    public status!: PaymentStatus;

    public principalPaid!: number;
    public interestPaid!: number;
    public penaltyPaid!: number;

    public receivedBy?: string;
    public verifiedBy?: string;
    public verificationDate?: Date;

    public notes?: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Payment.init(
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
        borrowerId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: "borrowers",
                key: "id",
            },
        },
        amount: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
        },
        paymentMethod: {
            type: DataTypes.ENUM(...Object.values(PaymentMethod)),
            allowNull: false,
        },
        paymentDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        transactionReference: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        status: {
            type: DataTypes.ENUM(...Object.values(PaymentStatus)),
            defaultValue: PaymentStatus.PENDING,
        },
        principalPaid: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        interestPaid: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        penaltyPaid: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        receivedBy: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: "users",
                key: "id",
            },
        },
        verifiedBy: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: "users",
                key: "id",
            },
        },
        verificationDate: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: "payments",
        timestamps: true,
        indexes: [
            { fields: ["loanId"] },
            { fields: ["borrowerId"] },
            { fields: ["status"] },
            { fields: ["paymentDate"] },
        ],
    }
);

export default Payment;
