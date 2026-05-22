import { Request, Response } from "express";
import { validationResult } from "express-validator";
import authService from "./auth.service";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { ApiError } from "../../shared/utils/ApiError";

export class AuthController {
    // Register
    register = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const result = await authService.register(req.body);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result,
        });
    });

    // Login
    login = asyncHandler(async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw ApiError.badRequest(errors.array()[0].msg);
        }

        const { email, password } = req.body;
        const result = await authService.login(email, password);

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
        });
    });

    // Refresh token
    refreshToken = asyncHandler(async (req: Request, res: Response) => {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            throw ApiError.badRequest("Refresh token is required");
        }

        const result = await authService.refreshToken(refreshToken);

        res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            data: result,
        });
    });

    // Get profile
    getProfile = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const profile = await authService.getProfile(userId);

        res.status(200).json({
            success: true,
            data: profile,
        });
    });

    // Update profile
    updateProfile = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const updates = req.body;

        const updatedProfile = await authService.updateProfile(userId, updates);

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: updatedProfile,
        });
    });

    // Change password
    changePassword = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            throw ApiError.badRequest(
                "Current password and new password are required"
            );
        }

        if (newPassword.length < 6) {
            throw ApiError.badRequest(
                "New password must be at least 6 characters long"
            );
        }

        await authService.changePassword(userId, currentPassword, newPassword);

        res.status(200).json({
            success: true,
            message: "Password changed successfully",
        });
    });
}

export default new AuthController();
