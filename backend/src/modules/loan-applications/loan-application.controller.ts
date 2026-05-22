import { Request, Response } from "express";
import { validationResult } from "express-validator";
import loanApplicationService from "./loan-application.service";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { ApiError } from "../../shared/utils/ApiError";
import { LoanApplicationStatus } from "../../shared/constants/status";

export class LoanApplicationController {
    // Create application
    createApplication = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const application = await loanApplicationService.createApplication(
            req.body
        );

        res.status(201).json({
            success: true,
            message: "Loan application created successfully",
            data: application,
        });
    });

    // Submit application
    submitApplication = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const application = await loanApplicationService.submitApplication(
            req.params.id
        );

        res.status(200).json({
            success: true,
            message: "Application submitted for review",
            data: application,
        });
    });

    // Review application (approve/reject)
    reviewApplication = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const { action, reviewNotes } = req.body;
        const reviewerId = req.user!.id;

        const application = await loanApplicationService.reviewApplication(
            req.params.id,
            action,
            reviewerId,
            reviewNotes
        );

        res.status(200).json({
            success: true,
            message: `Application ${action}d successfully`,
            data: application,
        });
    });

    // Get all applications
    getAllApplications = asyncHandler(async (req: Request, res: Response) => {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const status = req.query.status as LoanApplicationStatus;
        const borrowerId = req.query.borrowerId as string;

        const result = await loanApplicationService.getAllApplications(
            page,
            limit,
            status,
            borrowerId
        );

        res.status(200).json({
            success: true,
            data: result,
        });
    });

    // Get application by ID
    getApplicationById = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const application = await loanApplicationService.getApplicationById(
            req.params.id
        );

        res.status(200).json({
            success: true,
            data: application,
        });
    });

    // Get application statistics
    getApplicationStats = asyncHandler(async (req: Request, res: Response) => {
        const stats = await loanApplicationService.getApplicationStats();

        res.status(200).json({
            success: true,
            data: stats,
        });
    });
}

export default new LoanApplicationController();
