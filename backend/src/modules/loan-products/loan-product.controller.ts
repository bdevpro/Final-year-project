import { Request, Response } from "express";
import { validationResult } from "express-validator";
import loanProductService from "./loan-product.service";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { ApiError } from "../../shared/utils/ApiError";

export class LoanProductController {
    // Create loan product
    createLoanProduct = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const product = await loanProductService.createLoanProduct(req.body);

        res.status(201).json({
            success: true,
            message: "Loan product created successfully",
            data: product,
        });
    });

    // Get all loan products
    getAllLoanProducts = asyncHandler(async (req: Request, res: Response) => {
        const activeOnly = req.query.active === "true";
        const products = await loanProductService.getAllLoanProducts(
            activeOnly
        );

        res.status(200).json({
            success: true,
            data: products,
        });
    });

    // Get loan product by ID
    getLoanProductById = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const product = await loanProductService.getLoanProductById(
            req.params.id
        );

        res.status(200).json({
            success: true,
            data: product,
        });
    });

    // Update loan product
    updateLoanProduct = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const product = await loanProductService.updateLoanProduct(
            req.params.id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Loan product updated successfully",
            data: product,
        });
    });

    // Delete loan product
    deleteLoanProduct = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const result = await loanProductService.deleteLoanProduct(
            req.params.id
        );

        res.status(200).json({
            success: true,
            data: result,
        });
    });
}

export default new LoanProductController();
