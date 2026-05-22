import { Request, Response } from "express";
import penaltyService from "./penalty.service";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { ApiError } from "../../shared/utils/ApiError";
import { validationResult } from "express-validator";
import { PenaltyStatus, PenaltyType } from "./penalty.model";

class PenaltyController {
    // Calculate penalty
    calculatePenalty = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { loanId, daysOverdue, repaymentScheduleId } = req.body;

        const penaltyAmount = await penaltyService.calculatePenalty({
            loanId,
            daysOverdue,
            repaymentScheduleId,
        });

        res.status(200).json({
            success: true,
            data: {
                penaltyAmount,
                loanId,
                daysOverdue,
            },
        });
    });

    // Apply penalty
    applyPenalty = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const userId = req.user!.id;
        const penaltyData = req.body;

        const penalty = await penaltyService.applyPenalty(penaltyData, userId);

        res.status(201).json({
            success: true,
            message: "Penalty applied successfully",
            data: penalty,
        });
    });

    // Detect and apply overdue penalties
    detectOverduePenalties = asyncHandler(
        async (req: Request, res: Response) => {
            const result =
                await penaltyService.detectAndApplyOverduePenalties();

            res.status(200).json({
                success: true,
                message: "Overdue penalties detection completed",
                data: result,
            });
        }
    );

    // Waive penalty
    waivePenalty = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { penaltyId } = req.params;
        const { reason } = req.body;
        const userId = req.user!.id;

        const penalty = await penaltyService.waivePenalty(
            penaltyId,
            reason,
            userId
        );

        res.status(200).json({
            success: true,
            message: "Penalty waived successfully",
            data: penalty,
        });
    });

    // Mark penalty as paid
    markPenaltyAsPaid = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { penaltyId } = req.params;

        const penalty = await penaltyService.markPenaltyAsPaid(penaltyId);

        res.status(200).json({
            success: true,
            message: "Penalty marked as paid",
            data: penalty,
        });
    });

    // Get all penalties
    getAllPenalties = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { loanId, status, penaltyType, startDate, endDate, page, limit } =
            req.query;

        const filters: any = {
            page: page ? parseInt(page as string) : 1,
            limit: limit ? parseInt(limit as string) : 20,
        };

        if (loanId) filters.loanId = loanId as string;
        if (status) filters.status = status as PenaltyStatus;
        if (penaltyType) filters.penaltyType = penaltyType as PenaltyType;
        if (startDate) filters.startDate = new Date(startDate as string);
        if (endDate) filters.endDate = new Date(endDate as string);

        const result = await penaltyService.getAllPenalties(filters);

        res.status(200).json({
            success: true,
            data: result.penalties,
            pagination: {
                page: filters.page,
                limit: filters.limit,
                total: result.total,
                pages: result.pages,
            },
        });
    });

    // Get penalties by loan
    getPenaltiesByLoan = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { loanId } = req.params;

        const penalties = await penaltyService.getPenaltiesByLoan(loanId);

        res.status(200).json({
            success: true,
            data: penalties,
        });
    });

    // Get penalty by ID
    getPenaltyById = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { penaltyId } = req.params;

        const penalty = await penaltyService.getPenaltyById(penaltyId);

        res.status(200).json({
            success: true,
            data: penalty,
        });
    });

    // Get penalty statistics
    getPenaltyStatistics = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new ApiError(400, "Validation failed");
        }

        const { startDate, endDate } = req.query;

        const filters: any = {};
        if (startDate) filters.startDate = new Date(startDate as string);
        if (endDate) filters.endDate = new Date(endDate as string);

        const statistics = await penaltyService.getPenaltyStatistics(filters);

        res.status(200).json({
            success: true,
            data: statistics,
        });
    });

    // Get loans with pending penalties
    getLoansWithPendingPenalties = asyncHandler(
        async (req: Request, res: Response) => {
            const loans = await penaltyService.getLoansWithPendingPenalties();

            res.status(200).json({
                success: true,
                data: loans,
            });
        }
    );
}

export default new PenaltyController();
