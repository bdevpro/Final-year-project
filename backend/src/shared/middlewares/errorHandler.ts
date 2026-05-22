import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            stack:
                process.env.NODE_ENV === "development" ? err.stack : undefined,
        });
    }

    // Handle Sequelize errors
    if (
        err.name === "SequelizeValidationError" ||
        err.name === "SequelizeUniqueConstraintError"
    ) {
        return res.status(400).json({
            success: false,
            message: err.message,
            errors: (err as any).errors?.map((e: any) => ({
                field: e.path,
                message: e.message,
            })),
        });
    }

    // Handle JWT errors
    if (err.name === "JsonWebTokenError") {
        return res.status(401).json({
            success: false,
            message: "Invalid token",
        });
    }

    if (err.name === "TokenExpiredError") {
        return res.status(401).json({
            success: false,
            message: "Token expired",
        });
    }

    // Default error
    console.error("Unhandled Error:", err);
    return res.status(500).json({
        success: false,
        message: "Internal server error",
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
};
