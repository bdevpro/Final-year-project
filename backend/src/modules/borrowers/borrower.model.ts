import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";
import { BorrowerStatus } from "../../shared/constants/status";

export interface BorrowerAttributes {
    id: string;
    userId?: string; // Link to User if borrower has account
    firstName: string;
    middleName?: string;
    lastName: string;
    email?: string;
    phone: string;
    nationalId: string;
    address?: string;
    employmentStatus?: string;
    monthlyIncome?: number;
    riskScore: number;
    status: BorrowerStatus;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface BorrowerCreationAttributes
    extends Optional<
        BorrowerAttributes,
        "id" | "userId" | "riskScore" | "status" | "createdAt" | "updatedAt"
    > {}

class Borrower
    extends Model<BorrowerAttributes, BorrowerCreationAttributes>
    implements BorrowerAttributes
{
    public id!: string;
    public userId?: string;
    public firstName!: string;
    public middleName?: string;
    public lastName!: string;
    public email?: string;
    public phone!: string;
    public nationalId!: string;
    public address?: string;
    public employmentStatus?: string;
    public monthlyIncome?: number;
    public riskScore!: number;
    public status!: BorrowerStatus;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;

    public get fullName(): string {
        return this.middleName
            ? `${this.firstName} ${this.middleName} ${this.lastName}`
            : `${this.firstName} ${this.lastName}`;
    }
}

Borrower.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: "users",
                key: "id",
            },
        },
        firstName: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        middleName: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        lastName: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: true,
            validate: {
                isEmail: true,
            },
        },
        phone: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        nationalId: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        address: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        employmentStatus: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        monthlyIncome: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        riskScore: {
            type: DataTypes.INTEGER,
            defaultValue: 50,
            validate: {
                min: 0,
                max: 100,
            },
        },
        status: {
            type: DataTypes.ENUM(...Object.values(BorrowerStatus)),
            defaultValue: BorrowerStatus.ACTIVE,
        },
    },
    {
        sequelize,
        tableName: "borrowers",
        timestamps: true,
    }
);

export default Borrower;
