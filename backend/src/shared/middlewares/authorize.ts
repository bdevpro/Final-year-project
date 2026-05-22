import { Request, Response, NextFunction } from "express";
import { UserRole } from "../constants/roles";
import { ApiError } from "../utils/ApiError";

export const authorize = (...allowedRoles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            throw ApiError.unauthorized("Authentication required");
        }

        if (!allowedRoles.includes(req.user.role)) {
            throw ApiError.forbidden("Insufficient permissions");
        }

        next();
    };
};
