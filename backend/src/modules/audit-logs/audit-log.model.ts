import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";

// Audit action types
export enum AuditAction {
    CREATE = "CREATE",
    UPDATE = "UPDATE",
    DELETE = "DELETE",
    LOGIN = "LOGIN",
    LOGOUT = "LOGOUT",
    LOGIN_FAILED = "LOGIN_FAILED",
    PASSWORD_CHANGE = "PASSWORD_CHANGE",
    PASSWORD_RESET = "PASSWORD_RESET",
    APPROVE = "APPROVE",
    REJECT = "REJECT",
    DISBURSE = "DISBURSE",
    PAYMENT = "PAYMENT",
    EXPORT = "EXPORT",
    IMPORT = "IMPORT",
    VIEW = "VIEW",
}

// Resource types being audited
export enum AuditResource {
    USER = "USER",
    BORROWER = "BORROWER",
    LOAN_PRODUCT = "LOAN_PRODUCT",
    LOAN_APPLICATION = "LOAN_APPLICATION",
    LOAN = "LOAN",
    PAYMENT = "PAYMENT",
    DISBURSEMENT = "DISBURSEMENT",
    REPAYMENT_SCHEDULE = "REPAYMENT_SCHEDULE",
    PENALTY = "PENALTY",
    NOTIFICATION = "NOTIFICATION",
    CHART_OF_ACCOUNT = "CHART_OF_ACCOUNT",
    LEDGER_ENTRY = "LEDGER_ENTRY",
    REPORT = "REPORT",
    SYSTEM = "SYSTEM",
}

export interface AuditLogAttributes {
    id: string;
    userId: string;
    action: AuditAction;
    resource: AuditResource;
    resourceId?: string;
    description: string;
    oldValues?: object;
    newValues?: object;
    ipAddress?: string;
    userAgent?: string;
    metadata?: object;
    createdAt?: Date;
}

interface AuditLogCreationAttributes
    extends Optional<AuditLogAttributes, "id" | "createdAt"> {}

class AuditLog
    extends Model<AuditLogAttributes, AuditLogCreationAttributes>
    implements AuditLogAttributes
{
    public id!: string;
    public userId!: string;
    public action!: AuditAction;
    public resource!: AuditResource;
    public resourceId?: string;
    public description!: string;
    public oldValues?: object;
    public newValues?: object;
    public ipAddress?: string;
    public userAgent?: string;
    public metadata?: object;
    public readonly createdAt!: Date;
}

AuditLog.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: "users",
                key: "id",
            },
        },
        action: {
            type: DataTypes.ENUM(...Object.values(AuditAction)),
            allowNull: false,
        },
        resource: {
            type: DataTypes.ENUM(...Object.values(AuditResource)),
            allowNull: false,
        },
        resourceId: {
            type: DataTypes.UUID,
            allowNull: true,
        },
        description: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        oldValues: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        newValues: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        ipAddress: {
            type: DataTypes.STRING(45), // IPv6 max length
            allowNull: true,
        },
        userAgent: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        metadata: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        sequelize,
        tableName: "audit_logs",
        timestamps: false, // Only createdAt, no updatedAt
        indexes: [
            {
                fields: ["userId"],
            },
            {
                fields: ["action"],
            },
            {
                fields: ["resource"],
            },
            {
                fields: ["resourceId"],
            },
            {
                fields: ["createdAt"],
            },
        ],
    }
);

export default AuditLog;
