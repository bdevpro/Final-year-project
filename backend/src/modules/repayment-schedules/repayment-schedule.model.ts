import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";

export enum RepaymentStatus {
    PENDING = "pending",
    PAID = "paid",
    OVERDUE = "overdue",
    PARTIALLY_PAID = "partially_paid",
    WAIVED = "waived",
}

export interface RepaymentScheduleAttributes {
    id: string;
    loanId: string;
    installmentNumber: number;
    dueDate: Date;
    principalAmount: number;
    interestAmount: number;
    totalAmount: number;
    paidAmount: number;
    outstandingAmount: number;
    status: RepaymentStatus;
    paidDate?: Date;
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface RepaymentScheduleCreationAttributes
    extends Optional<
        RepaymentScheduleAttributes,
        | "id"
        | "paidAmount"
        | "outstandingAmount"
        | "paidDate"
        | "notes"
        | "createdAt"
        | "updatedAt"
    > {}

class RepaymentSchedule
    extends Model<
        RepaymentScheduleAttributes,
        RepaymentScheduleCreationAttributes
    >
    implements RepaymentScheduleAttributes
{
    public id!: string;
    public loanId!: string;
    public installmentNumber!: number;
    public dueDate!: Date;
    public principalAmount!: number;
    public interestAmount!: number;
    public totalAmount!: number;
    public paidAmount!: number;
    public outstandingAmount!: number;
    public status!: RepaymentStatus;
    public paidDate?: Date;
    public notes?: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;

    // Check if overdue
    public get isOverdue(): boolean {
        if (
            this.status === RepaymentStatus.PAID ||
            this.status === RepaymentStatus.WAIVED
        ) {
            return false;
        }
        return new Date() > this.dueDate;
    }

    // Days overdue
    public get daysOverdue(): number {
        if (!this.isOverdue) return 0;
        const today = new Date();
        const diffTime = today.getTime() - this.dueDate.getTime();
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
}

RepaymentSchedule.init(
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
        installmentNumber: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        dueDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        principalAmount: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
        },
        interestAmount: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
        },
        totalAmount: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
        },
        paidAmount: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        outstandingAmount: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        status: {
            type: DataTypes.ENUM(...Object.values(RepaymentStatus)),
            defaultValue: RepaymentStatus.PENDING,
        },
        paidDate: {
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
        tableName: "repayment_schedules",
        timestamps: true,
        indexes: [
            { fields: ["loanId"] },
            { fields: ["status"] },
            { fields: ["dueDate"] },
            { unique: true, fields: ["loanId", "installmentNumber"] },
        ],
    }
);

export default RepaymentSchedule;
