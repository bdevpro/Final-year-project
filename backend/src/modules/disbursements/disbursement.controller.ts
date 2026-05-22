import { Request, Response } from "express";
import { validationResult } from "express-validator";
import disbursementService from "./disbursement.service";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { ApiError } from "../../shared/utils/ApiError";

class DisbursementController {
    // Create disbursement request
    createDisbursement = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const userId = req.user?.id;
        if (!userId) {
            throw new ApiError(401, "User not authenticated");
        }

        const disbursement = await disbursementService.createDisbursement(
            req.body,
            userId
        );

        res.status(201).json({
            success: true,
            message: "Disbursement request created successfully",
            data: disbursement,
        });
    });

    // Approve disbursement
    approveDisbursement = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const userId = req.user?.id;
        if (!userId) {
            throw new ApiError(401, "User not authenticated");
        }

        const { id } = req.params;
        const disbursement = await disbursementService.approveDisbursement(
            id,
            userId
        );

        res.status(200).json({
            success: true,
            message: "Disbursement approved successfully",
            data: disbursement,
        });
    });

    // Complete disbursement
    completeDisbursement = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const userId = req.user?.id;
        if (!userId) {
            throw new ApiError(401, "User not authenticated");
        }

        const { id } = req.params;
        const disbursement = await disbursementService.completeDisbursement(
            id,
            userId,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Disbursement completed successfully",
            data: disbursement,
        });
    });

    // Fail disbursement
    failDisbursement = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { id } = req.params;
        const { failureReason } = req.body;
        const disbursement = await disbursementService.failDisbursement(
            id,
            failureReason
        );

        res.status(200).json({
            success: true,
            message: "Disbursement marked as failed",
            data: disbursement,
        });
    });

    // Cancel disbursement
    cancelDisbursement = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { id } = req.params;
        const { reason } = req.body;
        const disbursement = await disbursementService.cancelDisbursement(
            id,
            reason
        );

        res.status(200).json({
            success: true,
            message: "Disbursement cancelled successfully",
            data: disbursement,
        });
    });

    // Get all disbursements
    getAllDisbursements = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { status, loanId, page, limit } = req.query;
        const result = await disbursementService.getAllDisbursements({
            status: status as any,
            loanId: loanId as string,
            page: page ? parseInt(page as string) : undefined,
            limit: limit ? parseInt(limit as string) : undefined,
        });

        res.status(200).json({
            success: true,
            message: "Disbursements retrieved successfully",
            data: result.disbursements,
            pagination: result.pagination,
        });
    });

    // Get disbursement by ID
    getDisbursementById = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { id } = req.params;
        const disbursement = await disbursementService.getDisbursementById(id);

        res.status(200).json({
            success: true,
            message: "Disbursement retrieved successfully",
            data: disbursement,
        });
    });

    // Get disbursement by loan ID
    getDisbursementByLoanId = asyncHandler(
        async (req: Request, res: Response) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                throw new ApiError(400, "Validation failed");
            }

            const { loanId } = req.params;
            const disbursement =
                await disbursementService.getDisbursementByLoanId(loanId);

            res.status(200).json({
                success: true,
                message: "Disbursement retrieved successfully",
                data: disbursement,
            });
        }
    );

    // Get disbursement statistics
    getDisbursementStats = asyncHandler(async (req: Request, res: Response) => {
        const stats = await disbursementService.getDisbursementStats();

        res.status(200).json({
            success: true,
            message: "Disbursement statistics retrieved successfully",
            data: stats,
        });
    });
}

export default new DisbursementController();
