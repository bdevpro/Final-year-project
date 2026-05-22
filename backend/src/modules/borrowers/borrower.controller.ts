import { Request, Response } from "express";
import { validationResult } from "express-validator";
import borrowerService from "./borrower.service";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { ApiError } from "../../shared/utils/ApiError";
import { BorrowerStatus } from "../../shared/constants/status";
import { DocumentType } from "./borrower-document.model";
import { UploadedFile } from "express-fileupload";
import { getFilePath } from "../../shared/utils/fileUpload";

export class BorrowerController {
    // Create borrower
    createBorrower = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const borrower = await borrowerService.createBorrower(req.body);

        res.status(201).json({
            success: true,
            message: "Borrower created successfully",
            data: borrower,
        });
    });

    // Get all borrowers
    getAllBorrowers = asyncHandler(async (req: Request, res: Response) => {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const status = req.query.status as BorrowerStatus;
        const search = req.query.search as string;

        const result = await borrowerService.getAllBorrowers(
            page,
            limit,
            status,
            search
        );

        res.status(200).json({
            success: true,
            data: result,
        });
    });

    // Get borrower by ID
    getBorrowerById = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const borrower = await borrowerService.getBorrowerById(req.params.id);

        res.status(200).json({
            success: true,
            data: borrower,
        });
    });

    // Update borrower
    updateBorrower = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const borrower = await borrowerService.updateBorrower(
            req.params.id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Borrower updated successfully",
            data: borrower,
        });
    });

    // Delete borrower
    deleteBorrower = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const result = await borrowerService.deleteBorrower(req.params.id);

        res.status(200).json({
            success: true,
            data: result,
        });
    });

    // Get borrower statistics
    getBorrowerStats = asyncHandler(async (req: Request, res: Response) => {
        const stats = await borrowerService.getBorrowerStats();

        res.status(200).json({
            success: true,
            data: stats,
        });
    });

    // Upload document
    uploadDocument = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const { documentType } = req.body;

        if (!req.files || !req.files.document) {
            throw ApiError.badRequest("No file uploaded");
        }

        if (!Object.values(DocumentType).includes(documentType)) {
            throw ApiError.badRequest("Invalid document type");
        }

        const file = req.files.document as UploadedFile;
        const document = await borrowerService.uploadDocument(
            id,
            documentType,
            file,
            req.user?.id
        );

        res.status(201).json({
            status: "success",
            message: "Document uploaded successfully",
            data: document,
        });
    });

    // Get borrower documents
    getBorrowerDocuments = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;

        const documents = await borrowerService.getBorrowerDocuments(id);

        res.status(200).json({
            status: "success",
            data: documents,
        });
    });

    // Download document
    downloadDocument = asyncHandler(async (req: Request, res: Response) => {
        const { documentId } = req.params;

        const document = await borrowerService.getDocumentById(documentId);
        const filePath = getFilePath(document.filePath);

        res.download(filePath, document.fileName);
    });

    // Verify document
    verifyDocument = asyncHandler(async (req: Request, res: Response) => {
        const { documentId } = req.params;
        const { approved, rejectionReason } = req.body;

        if (typeof approved !== "boolean") {
            throw ApiError.badRequest("Approved field must be a boolean");
        }

        if (!approved && !rejectionReason) {
            throw ApiError.badRequest(
                "Rejection reason is required when rejecting a document"
            );
        }

        const document = await borrowerService.verifyDocument(
            documentId,
            req.user!.id,
            approved,
            rejectionReason
        );

        res.status(200).json({
            status: "success",
            message: `Document ${
                approved ? "verified" : "rejected"
            } successfully`,
            data: document,
        });
    });

    // Delete document
    deleteDocument = asyncHandler(async (req: Request, res: Response) => {
        const { documentId } = req.params;

        const result = await borrowerService.deleteDocument(documentId);

        res.status(200).json({
            status: "success",
            message: result.message,
        });
    });

    // Check KYC status
    checkKYCStatus = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;

        const kycStatus = await borrowerService.checkKYCStatus(id);

        res.status(200).json({
            status: "success",
            data: kycStatus,
        });
    });
}

export default new BorrowerController();
