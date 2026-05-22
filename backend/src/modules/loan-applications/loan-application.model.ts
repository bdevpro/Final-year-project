import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";
import { LoanApplicationStatus } from "../../shared/constants/status";

export interface LoanApplicationAttributes {
    id: string;
    borrowerId: string;
    loanProductId: string;
    requestedAmount: number;
    tenure: number; // in months
    purpose?: string;
    status: LoanApplicationStatus;
    reviewedBy?: string; // User ID of loan officer
    reviewNotes?: string;
    reviewedAt?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface LoanApplicationCreationAttributes
    extends Optional<
        LoanApplicationAttributes,
        | "id"
        | "status"
        | "reviewedBy"
        | "reviewNotes"
        | "reviewedAt"
        | "createdAt"
        | "updatedAt"
    > {}

class LoanApplication
    extends Model<LoanApplicationAttributes, LoanApplicationCreationAttributes>
    implements LoanApplicationAttributes
{
    public id!: string;
    public borrowerId!: string;
    public loanProductId!: string;
    public requestedAmount!: number;
    public tenure!: number;
    public purpose?: string;
    public status!: LoanApplicationStatus;
    public reviewedBy?: string;
    public reviewNotes?: string;
    public reviewedAt?: Date;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
    interestRate: any;
    interestType: any;
    tenureType: any;
}

LoanApplication.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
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
        requestedAmount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                min: 0,
            },
        },
        tenure: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: "Loan tenure in months",
            validate: {
                min: 1,
            },
        },
        purpose: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        status: {
            type: DataTypes.ENUM(...Object.values(LoanApplicationStatus)),
            defaultValue: LoanApplicationStatus.DRAFT,
        },
        reviewedBy: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: "users",
                key: "id",
            },
        },
        reviewNotes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        reviewedAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: "loan_applications",
        timestamps: true,
    }
);

export default LoanApplication;
