import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../shared/database/connection";

// Document types for KYC
export enum DocumentType {
    NATIONAL_ID = "NATIONAL_ID",
    PASSPORT = "PASSPORT",
    DRIVERS_LICENSE = "DRIVERS_LICENSE",
    UTILITY_BILL = "UTILITY_BILL",
    BANK_STATEMENT = "BANK_STATEMENT",
    EMPLOYMENT_LETTER = "EMPLOYMENT_LETTER",
    PROOF_OF_INCOME = "PROOF_OF_INCOME",
    BUSINESS_REGISTRATION = "BUSINESS_REGISTRATION",
    TAX_CERTIFICATE = "TAX_CERTIFICATE",
    OTHER = "OTHER",
}

// Document verification status
export enum DocumentStatus {
    PENDING = "PENDING",
    VERIFIED = "VERIFIED",
    REJECTED = "REJECTED",
}

export interface BorrowerDocumentAttributes {
    id: string;
    borrowerId: string;
    documentType: DocumentType;
    fileName: string;
    filePath: string;
    fileSize: number;
    mimeType: string;
    status: DocumentStatus;
    uploadedBy?: string;
    verifiedBy?: string;
    verifiedAt?: Date;
    rejectionReason?: string;
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface BorrowerDocumentCreationAttributes
    extends Optional<
        BorrowerDocumentAttributes,
        | "id"
        | "status"
        | "uploadedBy"
        | "verifiedBy"
        | "verifiedAt"
        | "rejectionReason"
        | "notes"
        | "createdAt"
        | "updatedAt"
    > {}

class BorrowerDocument
    extends Model<
        BorrowerDocumentAttributes,
        BorrowerDocumentCreationAttributes
    >
    implements BorrowerDocumentAttributes
{
    public id!: string;
    public borrowerId!: string;
    public documentType!: DocumentType;
    public fileName!: string;
    public filePath!: string;
    public fileSize!: number;
    public mimeType!: string;
    public status!: DocumentStatus;
    public uploadedBy?: string;
    public verifiedBy?: string;
    public verifiedAt?: Date;
    public rejectionReason?: string;
    public notes?: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

BorrowerDocument.init(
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
            onDelete: "CASCADE",
        },
        documentType: {
            type: DataTypes.ENUM(...Object.values(DocumentType)),
            allowNull: false,
        },
        fileName: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        filePath: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        fileSize: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        mimeType: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM(...Object.values(DocumentStatus)),
            defaultValue: DocumentStatus.PENDING,
        },
        uploadedBy: {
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
        verifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        rejectionReason: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: "borrower_documents",
        timestamps: true,
        indexes: [
            {
                fields: ["borrowerId"],
            },
            {
                fields: ["documentType"],
            },
            {
                fields: ["status"],
            },
        ],
    }
);

export default BorrowerDocument;
