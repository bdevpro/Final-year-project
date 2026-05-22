import { Request, Response } from "express";
import { validationResult } from "express-validator";
import reportService from "./report.service";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { ApiError } from "../../shared/utils/ApiError";

/**
 * @desc    Get portfolio overview report
 * @route   GET /api/v1/reports/portfolio
 * @access  Private (Admin, Loan Officer, Accountant, Auditor)
 */
export const getPortfolioReport = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const { startDate, endDate } = req.query;

        const dateRange =
            startDate || endDate
                ? {
                      startDate: startDate
                          ? new Date(startDate as string)
                          : undefined,
                      endDate: endDate
                          ? new Date(endDate as string)
                          : undefined,
                  }
                : undefined;

        const report = await reportService.getPortfolioReport(dateRange);

        res.status(200).json({
            success: true,
            message: "Portfolio report retrieved successfully",
            data: report,
        });
    }
);

/**
 * @desc    Get repayment performance report
 * @route   GET /api/v1/reports/repayment-performance
 * @access  Private (Admin, Loan Officer, Accountant, Auditor)
 */
export const getRepaymentPerformanceReport = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const { startDate, endDate } = req.query;

        const dateRange =
            startDate || endDate
                ? {
                      startDate: startDate
                          ? new Date(startDate as string)
                          : undefined,
                      endDate: endDate
                          ? new Date(endDate as string)
                          : undefined,
                  }
                : undefined;

        const report = await reportService.getRepaymentPerformanceReport(
            dateRange
        );

        res.status(200).json({
            success: true,
            message: "Repayment performance report retrieved successfully",
            data: report,
        });
    }
);

/**
 * @desc    Get default rate report
 * @route   GET /api/v1/reports/default-rate
 * @access  Private (Admin, Loan Officer, Accountant, Auditor)
 */
export const getDefaultRateReport = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const { startDate, endDate } = req.query;

        const dateRange =
            startDate || endDate
                ? {
                      startDate: startDate
                          ? new Date(startDate as string)
                          : undefined,
                      endDate: endDate
                          ? new Date(endDate as string)
                          : undefined,
                  }
                : undefined;

        const report = await reportService.getDefaultRateReport(dateRange);

        res.status(200).json({
            success: true,
            message: "Default rate report retrieved successfully",
            data: report,
        });
    }
);

/**
 * @desc    Get revenue report
 * @route   GET /api/v1/reports/revenue
 * @access  Private (Admin, Accountant, Auditor)
 */
export const getRevenueReport = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const { startDate, endDate } = req.query;

        const dateRange =
            startDate || endDate
                ? {
                      startDate: startDate
                          ? new Date(startDate as string)
                          : undefined,
                      endDate: endDate
                          ? new Date(endDate as string)
                          : undefined,
                  }
                : undefined;

        const report = await reportService.getRevenueReport(dateRange);

        res.status(200).json({
            success: true,
            message: "Revenue report retrieved successfully",
            data: report,
        });
    }
);

/**
 * @desc    Get cash flow report
 * @route   GET /api/v1/reports/cash-flow
 * @access  Private (Admin, Accountant, Auditor)
 */
export const getCashFlowReport = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const { startDate, endDate } = req.query;

        const dateRange =
            startDate || endDate
                ? {
                      startDate: startDate
                          ? new Date(startDate as string)
                          : undefined,
                      endDate: endDate
                          ? new Date(endDate as string)
                          : undefined,
                  }
                : undefined;

        const report = await reportService.getCashFlowReport(dateRange);

        res.status(200).json({
            success: true,
            message: "Cash flow report retrieved successfully",
            data: report,
        });
    }
);

/**
 * @desc    Get comprehensive dashboard summary
 * @route   GET /api/v1/reports/dashboard
 * @access  Private (Admin, Loan Officer, Accountant, Auditor)
 */
export const getDashboardSummary = asyncHandler(
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const { startDate, endDate } = req.query;

        const dateRange =
            startDate || endDate
                ? {
                      startDate: startDate
                          ? new Date(startDate as string)
                          : undefined,
                      endDate: endDate
                          ? new Date(endDate as string)
                          : undefined,
                  }
                : undefined;

        const summary = await reportService.getDashboardSummary(dateRange);

        res.status(200).json({
            success: true,
            message: "Dashboard summary retrieved successfully",
            data: summary,
        });
    }
);
