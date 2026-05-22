import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import loanService from "./loan.service";
import { LoanStatus } from "./loan.model";

// Create loan from approved application
export const createLoan = asyncHandler(async (req: Request, res: Response) => {
    const loan = await loanService.createLoan({
        ...req.body,
        userId: req.user!.id,
    });

    res.status(201).json({
        success: true,
        message: "Loan created successfully",
        data: loan,
    });
});

// Disburse a loan
export const disburseLoan = asyncHandler(
    async (req: Request, res: Response) => {
        const loan = await loanService.disburseLoan(req.params.id, {
            ...req.body,
            userId: req.user!.id,
        });

        res.json({
            success: true,
            message: "Loan disbursed successfully",
            data: loan,
        });
    }
);

// Get loan by ID
export const getLoan = asyncHandler(async (req: Request, res: Response) => {
    const loan = await loanService.getLoanById(req.params.id);

    res.json({
        success: true,
        data: loan,
    });
});

// Get all loans with filters
export const getAllLoans = asyncHandler(async (req: Request, res: Response) => {
    const { status, borrowerId, page, limit } = req.query;

    const result = await loanService.getAllLoans({
        status: status as LoanStatus,
        borrowerId: borrowerId as string,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
    });

    res.json({
        success: true,
        data: result.loans,
        pagination: {
            total: result.total,
            pages: result.pages,
            page: page ? parseInt(page as string) : 1,
            limit: limit ? parseInt(limit as string) : 20,
        },
    });
});

// Get loans by borrower
export const getLoansByBorrower = asyncHandler(
    async (req: Request, res: Response) => {
        const loans = await loanService.getLoansByBorrower(
            req.params.borrowerId
        );

        res.json({
            success: true,
            data: loans,
        });
    }
);

// Update loan status
export const updateLoanStatus = asyncHandler(
    async (req: Request, res: Response) => {
        const { status, notes } = req.body;
        const loan = await loanService.updateLoanStatus(
            req.params.id,
            status,
            notes
        );

        res.json({
            success: true,
            message: "Loan status updated successfully",
            data: loan,
        });
    }
);

// Get overdue loans
export const getOverdueLoans = asyncHandler(
    async (req: Request, res: Response) => {
        const loans = await loanService.getOverdueLoans();

        res.json({
            success: true,
            data: loans,
        });
    }
);

// Get loan statistics
export const getLoanStatistics = asyncHandler(
    async (req: Request, res: Response) => {
        const stats = await loanService.getLoanStatistics();

        res.json({
            success: true,
            data: stats,
        });
    }
);
