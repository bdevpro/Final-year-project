import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";

export enum NotificationType {
    EMAIL = "email",
    SMS = "sms",
    PUSH = "push",
    IN_APP = "in_app",
}

export enum NotificationCategory {
    LOAN_APPLICATION = "loan_application",
    LOAN_APPROVAL = "loan_approval",
    LOAN_DISBURSEMENT = "loan_disbursement",
    PAYMENT_DUE = "payment_due",
    PAYMENT_RECEIVED = "payment_received",
    PAYMENT_OVERDUE = "payment_overdue",
    PENALTY_APPLIED = "penalty_applied",
    LOAN_COMPLETED = "loan_completed",
    LOAN_DEFAULTED = "loan_defaulted",
    SYSTEM = "system",
}

export enum NotificationStatus {
    PENDING = "pending",
    SENT = "sent",
    FAILED = "failed",
    READ = "read",
}

export interface NotificationAttributes {
    id: string;
    userId: string;
    type: NotificationType;
    category: NotificationCategory;
    subject: string;
    message: string;
    status: NotificationStatus;
    sentAt?: Date;
    readAt?: Date;
    failureReason?: string;
    metadata?: object; // Additional context like loanId, paymentId, etc.
    createdAt?: Date;
    updatedAt?: Date;
}

export interface NotificationCreationAttributes
    extends Optional<
        NotificationAttributes,
        | "id"
        | "status"
        | "sentAt"
        | "readAt"
        | "failureReason"
        | "metadata"
        | "createdAt"
        | "updatedAt"
    > {}

class Notification
    extends Model<NotificationAttributes, NotificationCreationAttributes>
    implements NotificationAttributes
{
    public id!: string;
    public userId!: string;
    public type!: NotificationType;
    public category!: NotificationCategory;
    public subject!: string;
    public message!: string;
    public status!: NotificationStatus;
    public sentAt?: Date;
    public readAt?: Date;
    public failureReason?: string;
    public metadata?: object;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;

    // Check if notification is unread
    public get isUnread(): boolean {
        return !this.readAt;
    }

    // Mark as read
    public async markAsRead(): Promise<void> {
        this.readAt = new Date();
        this.status = NotificationStatus.READ;
        await this.save();
    }
}

Notification.init(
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
            onDelete: "CASCADE",
        },
        type: {
            type: DataTypes.ENUM(...Object.values(NotificationType)),
            allowNull: false,
        },
        category: {
            type: DataTypes.ENUM(...Object.values(NotificationCategory)),
            allowNull: false,
        },
        subject: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM(...Object.values(NotificationStatus)),
            allowNull: false,
            defaultValue: NotificationStatus.PENDING,
        },
        sentAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        readAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        failureReason: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        metadata: {
            type: DataTypes.JSON,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: "notifications",
        timestamps: true,
        indexes: [
            {
                fields: ["userId"],
            },
            {
                fields: ["status"],
            },
            {
                fields: ["category"],
            },
            {
                fields: ["createdAt"],
            },
        ],
    }
);

export default Notification;
