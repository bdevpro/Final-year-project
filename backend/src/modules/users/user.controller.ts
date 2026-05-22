import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import userService from "./user.service";

export class UserController {
    // Get all users with filtering and pagination
    getAll = asyncHandler(async (req: Request, res: Response) => {
        const { page = 1, limit = 10, role, status, search } = req.query;

        const result = await userService.getAllUsers({
            page: Number(page),
            limit: Number(limit),
            role: role as string,
            status: status as string,
            search: search as string,
        });

        res.status(200).json({
            success: true,
            data: result.users,
            pagination: result.pagination,
        });
    });

    // Get user by ID
    getById = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const user = await userService.getUserById(id);

        res.status(200).json({
            success: true,
            data: { user },
        });
    });

    // Create new user (Admin only)
    create = asyncHandler(async (req: Request, res: Response) => {
        const user = await userService.createUser(req.body);

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: user,
        });
    });

    // Update user
    update = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const user = await userService.updateUser(id, req.body);

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: user,
        });
    });

    // Delete user
    delete = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await userService.deleteUser(id);

        res.status(200).json({
            success: true,
            message: "User deleted successfully",
        });
    });

    // Get user statistics
    getStats = asyncHandler(async (req: Request, res: Response) => {
        const stats = await userService.getUserStats();

        res.status(200).json({
            success: true,
            data: stats,
        });
    });

    // Toggle user status (activate/deactivate)
    toggleStatus = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const user = await userService.toggleUserStatus(id);

        res.status(200).json({
            success: true,
            message: `User ${user?.isActive ? 'activated' : 'deactivated'} successfully`,
            data: user,
        });
    });
}

export default new UserController();
