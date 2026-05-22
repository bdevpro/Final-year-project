import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";
import {
    InterestType,
    RepaymentFrequency,
} from "../../shared/constants/status";

export interface LoanProductAttributes {
    id: string;
    name: string;
    description?: string;
    minAmount: number;
    maxAmount: number;
    interestRate: number;
    interestType: InterestType;
    tenureMin: number; // Minimum tenure in months
    tenureMax: number; // Maximum tenure in months
    repaymentFrequency: RepaymentFrequency;
    penaltyRate: number; // Percentage per day
    processingFee: number; // Percentage
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface LoanProductCreationAttributes
    extends Optional<
        LoanProductAttributes,
        "id" | "description" | "isActive" | "createdAt" | "updatedAt"
    > {}

class LoanProduct
    extends Model<LoanProductAttributes, LoanProductCreationAttributes>
    implements LoanProductAttributes
{
    public id!: string;
    public name!: string;
    public description?: string;
    public minAmount!: number;
    public maxAmount!: number;
    public interestRate!: number;
    public interestType!: InterestType;
    public tenureMin!: number;
    public tenureMax!: number;
    public repaymentFrequency!: RepaymentFrequency;
    public penaltyRate!: number;
    public processingFee!: number;
    public isActive!: boolean;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

LoanProduct.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        minAmount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                min: 0,
            },
        },
        maxAmount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                min: 0,
            },
        },
        interestRate: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            comment: "Annual interest rate percentage",
            validate: {
                min: 0,
                max: 100,
            },
        },
        interestType: {
            type: DataTypes.ENUM(...Object.values(InterestType)),
            allowNull: false,
        },
        tenureMin: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: "Minimum tenure in months",
            validate: {
                min: 1,
            },
        },
        tenureMax: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: "Maximum tenure in months",
            validate: {
                min: 1,
            },
        },
        repaymentFrequency: {
            type: DataTypes.ENUM(...Object.values(RepaymentFrequency)),
            allowNull: false,
        },
        penaltyRate: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0.5,
            comment: "Penalty percentage per day on overdue amount",
        },
        processingFee: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 2.0,
            comment: "Processing fee as percentage of loan amount",
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
    },
    {
        sequelize,
        tableName: "loan_products",
        timestamps: true,
        validate: {
            maxAmountGreaterThanMin(this: LoanProduct) {
                if (this.maxAmount <= this.minAmount) {
                    throw new Error(
                        "Maximum amount must be greater than minimum amount"
                    );
                }
            },
            tenureMaxGreaterThanMin(this: LoanProduct) {
                if (this.tenureMax < this.tenureMin) {
                    throw new Error(
                        "Maximum tenure must be greater than or equal to minimum tenure"
                    );
                }
            },
        },
    }
);

export default LoanProduct;
