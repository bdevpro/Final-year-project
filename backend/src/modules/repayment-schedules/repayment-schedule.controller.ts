import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import repaymentScheduleService from "./repayment-schedule.service";

// Generate repayment schedule
export const generateSchedule = asyncHandler(
    async (req: Request, res: Response) => {
        const schedules = await repaymentScheduleService.generateSchedule(
            req.body,
        );

        res.status(201).json({
            success: true,
            message: "Repayment schedule generated successfully",
            data: schedules,
        });
    },
);

// Get schedule for a loan
export const getScheduleByLoan = asyncHandler(
    async (req: Request, res: Response) => {
        const schedules = await repaymentScheduleService.getScheduleByLoanId(
            req.params.loanId,
        );

        res.json({
            success: true,
            data: schedules,
        });
    },
);

// Get specific installment
export const getInstallment = asyncHandler(
    async (req: Request, res: Response) => {
        const schedule = await repaymentScheduleService.getInstallment(
            req.params.id,
        );

        res.json({
            success: true,
            data: schedule,
        });
    },
);

// Get overdue installments
export const getOverdueInstallments = asyncHandler(
    async (req: Request, res: Response) => {
        const { loanId } = req.query;
        const schedules = await repaymentScheduleService.getOverdueInstallments(
            loanId as string,
        );

        res.json({
            success: true,
            data: schedules,
        });
    },
);

// Get upcoming installments
export const getUpcomingInstallments = asyncHandler(
    async (req: Request, res: Response) => {
        const { loanId, limit } = req.query;
        const schedules =
            await repaymentScheduleService.getUpcomingInstallments(
                loanId as string,
                limit ? parseInt(limit as string) : undefined,
            );

        res.json({
            success: true,
            data: schedules,
        });
    },
);
