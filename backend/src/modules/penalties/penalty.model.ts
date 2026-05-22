import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";

export enum PenaltyType {
    LATE_PAYMENT = "late_payment",
    MISSED_PAYMENT = "missed_payment",
    DEFAULT = "default",
    EARLY_SETTLEMENT = "early_settlement",
    OTHER = "other",
}

export enum PenaltyStatus {
    PENDING = "pending",
    APPLIED = "applied",
    WAIVED = "waived",
    PAID = "paid",
}

export interface PenaltyAttributes {
    id: string;
    loanId: string;
    repaymentScheduleId?: string;
    amount: number;
    penaltyType: PenaltyType;
    reason: string;
    daysOverdue?: number;
    penaltyRate?: number;
    status: PenaltyStatus;
    appliedAt: Date;
    appliedBy?: string;
    waivedAt?: Date;
    waivedBy?: string;
    waiverReason?: string;
    paidAt?: Date;
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface PenaltyCreationAttributes
    extends Optional<
        PenaltyAttributes,
        | "id"
        | "repaymentScheduleId"
        | "daysOverdue"
        | "penaltyRate"
        | "appliedBy"
        | "waivedAt"
        | "waivedBy"
        | "waiverReason"
        | "paidAt"
        | "notes"
        | "createdAt"
        | "updatedAt"
    > {}

class Penalty
    extends Model<PenaltyAttributes, PenaltyCreationAttributes>
    implements PenaltyAttributes
{
    public id!: string;
    public loanId!: string;
    public repaymentScheduleId?: string;
    public amount!: number;
    public penaltyType!: PenaltyType;
    public reason!: string;
    public daysOverdue?: number;
    public penaltyRate?: number;
    public status!: PenaltyStatus;
    public appliedAt!: Date;
    public appliedBy?: string;
    public waivedAt?: Date;
    public waivedBy?: string;
    public waiverReason?: string;
    public paidAt?: Date;
    public notes?: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Penalty.init(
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
        repaymentScheduleId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: "repayment_schedules",
                key: "id",
            },
        },
        amount: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
        },
        penaltyType: {
            type: DataTypes.ENUM(...Object.values(PenaltyType)),
            allowNull: false,
        },
        reason: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        daysOverdue: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        penaltyRate: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: true,
        },
        status: {
            type: DataTypes.ENUM(...Object.values(PenaltyStatus)),
            allowNull: false,
            defaultValue: PenaltyStatus.PENDING,
        },
        appliedAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        appliedBy: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: "users",
                key: "id",
            },
        },
        waivedAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        waivedBy: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: "users",
                key: "id",
            },
        },
        waiverReason: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        paidAt: {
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
        tableName: "penalties",
        timestamps: true,
        indexes: [
            { fields: ["loanId"] },
            { fields: ["repaymentScheduleId"] },
            { fields: ["status"] },
            { fields: ["penaltyType"] },
            { fields: ["appliedAt"] },
        ],
    }
);

export default Penalty;
