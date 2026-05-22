import Borrower, { BorrowerCreationAttributes } from "./borrower.model";
import BorrowerDocument, {
    DocumentType,
    DocumentStatus,
} from "./borrower-document.model";
import { ApiError } from "../../shared/utils/ApiError";
import { BorrowerStatus } from "../../shared/constants/status";
import { Op } from "sequelize";
import { UploadedFile } from "express-fileupload";
import { uploadFile, deleteFile } from "../../shared/utils/fileUpload";

export class BorrowerService {
    // Create borrower
    async createBorrower(borrowerData: BorrowerCreationAttributes) {
        // Check if national ID already exists
        const existingBorrower = await Borrower.findOne({
            where: { nationalId: borrowerData.nationalId },
        });

        if (existingBorrower) {
            throw ApiError.conflict(
                "Borrower with this National ID already exists"
            );
        }

        // Calculate initial risk score based on income
        if (borrowerData.monthlyIncome) {
            borrowerData.riskScore = this.calculateRiskScore(
                borrowerData.monthlyIncome
            );
        }

        const borrower = await Borrower.create(borrowerData);
        return borrower;
    }

    // Get all borrowers with pagination and filters
    async getAllBorrowers(
        page = 1,
        limit = 20,
        status?: BorrowerStatus,
        search?: string
    ) {
        const offset = (page - 1) * limit;
        const where: any = {};

        if (status) {
            where.status = status;
        }

        if (search) {
            where[Op.or] = [
                { firstName: { [Op.like]: `%${search}%` } },
                { lastName: { [Op.like]: `%${search}%` } },
                { nationalId: { [Op.like]: `%${search}%` } },
                { phone: { [Op.like]: `%${search}%` } },
            ];
        }

        const { rows: borrowers, count: total } =
            await Borrower.findAndCountAll({
                where,
                limit,
                offset,
                order: [["createdAt", "DESC"]],
            });

        return {
            borrowers,
            pagination: {
                total,
                page,
                pages: Math.ceil(total / limit),
                limit,
            },
        };
    }

    // Get borrower by ID
    async getBorrowerById(id: string) {
        const borrower = await Borrower.findByPk(id);

        if (!borrower) {
            throw ApiError.notFound("Borrower not found");
        }

        return borrower;
    }

    // Update borrower
    async updateBorrower(
        id: string,
        updates: Partial<BorrowerCreationAttributes>
    ) {
        const borrower = await this.getBorrowerById(id);

        // If updating monthly income, recalculate risk score
        if (updates.monthlyIncome !== undefined) {
            updates.riskScore = this.calculateRiskScore(updates.monthlyIncome);
        }

        await borrower.update(updates);
        return borrower;
    }

    // Delete borrower (soft delete by marking as blacklisted)
    async deleteBorrower(id: string) {
        const borrower = await this.getBorrowerById(id);
        await borrower.update({ status: BorrowerStatus.BLACKLISTED });
        return { message: "Borrower deactivated successfully" };
    }

    // Get borrower statistics
    async getBorrowerStats() {
        const total = await Borrower.count();
        const active = await Borrower.count({
            where: { status: BorrowerStatus.ACTIVE },
        });
        const defaulted = await Borrower.count({
            where: { status: BorrowerStatus.DEFAULTED },
        });
        const blacklisted = await Borrower.count({
            where: { status: BorrowerStatus.BLACKLISTED },
        });

        return {
            total,
            active,
            defaulted,
            blacklisted,
        };
    }

    // Simple risk score calculation
    private calculateRiskScore(monthlyIncome: number): number {
        // Simple algorithm: Higher income = lower risk
        if (monthlyIncome >= 5000) return 80; // Low risk
        if (monthlyIncome >= 3000) return 60; // Medium-low risk
        if (monthlyIncome >= 1500) return 40; // Medium-high risk
        return 20; // High risk
    }

    // Upload document for borrower
    async uploadDocument(
        borrowerId: string,
        documentType: DocumentType,
        file: UploadedFile,
        uploadedBy?: string
    ) {
        // Check if borrower exists
        await this.getBorrowerById(borrowerId);

        // Upload file
        const { filePath, fileName } = await uploadFile(file, borrowerId);

        // Create document record
        const document = await BorrowerDocument.create({
            borrowerId,
            documentType,
            fileName,
            filePath,
            fileSize: file.size,
            mimeType: file.mimetype,
            uploadedBy,
        });

        return document;
    }

    // Get borrower documents
    async getBorrowerDocuments(borrowerId: string) {
        await this.getBorrowerById(borrowerId);

        return await BorrowerDocument.findAll({
            where: { borrowerId },
            order: [["createdAt", "DESC"]],
        });
    }

    // Get document by ID
    async getDocumentById(documentId: string) {
        const document = await BorrowerDocument.findByPk(documentId);

        if (!document) {
            throw ApiError.notFound("Document not found");
        }

        return document;
    }

    // Verify document
    async verifyDocument(
        documentId: string,
        verifiedBy: string,
        approved: boolean,
        rejectionReason?: string
    ) {
        const document = await this.getDocumentById(documentId);

        await document.update({
            status: approved
                ? DocumentStatus.VERIFIED
                : DocumentStatus.REJECTED,
            verifiedBy,
            verifiedAt: new Date(),
            rejectionReason: approved ? undefined : rejectionReason,
        });

        return document;
    }

    // Delete document
    async deleteDocument(documentId: string) {
        const document = await this.getDocumentById(documentId);

        // Delete physical file
        deleteFile(document.filePath);

        // Delete database record
        await document.destroy();

        return { message: "Document deleted successfully" };
    }

    // Check if borrower has required documents
    async checkKYCStatus(borrowerId: string) {
        const documents = await BorrowerDocument.findAll({
            where: { borrowerId },
        });

        const requiredDocTypes = [
            DocumentType.NATIONAL_ID,
            DocumentType.PROOF_OF_INCOME,
        ];
        const verifiedDocs = documents.filter(
            doc => doc.status === DocumentStatus.VERIFIED
        );

        const hasAllRequired = requiredDocTypes.every(type =>
            verifiedDocs.some(doc => doc.documentType === type)
        );

        return {
            isComplete: hasAllRequired,
            totalDocuments: documents.length,
            verifiedDocuments: verifiedDocs.length,
            pendingDocuments: documents.filter(
                doc => doc.status === DocumentStatus.PENDING
            ).length,
            rejectedDocuments: documents.filter(
                doc => doc.status === DocumentStatus.REJECTED
            ).length,
            requiredDocuments: requiredDocTypes,
            uploadedDocTypes: documents.map(doc => doc.documentType),
        };
    }
}

export default new BorrowerService();
