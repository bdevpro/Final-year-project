import { Router } from "express";
import userController from "./user.controller";
import { authenticate } from "../../shared/middlewares/authenticate";
import { authorize } from "../../shared/middlewares/authorize";
import { UserRole } from "../../shared/constants/roles";
import { createUserValidation, updateUserValidation } from "./user.validation";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get user statistics (Admin only)
router.get("/stats", authorize(UserRole.ADMIN), userController.getStats);

// Get all users (Admin only)
router.get("/", authorize(UserRole.ADMIN), userController.getAll);

// Get user by ID (Admin only)
router.get("/:id", authorize(UserRole.ADMIN), userController.getById);

// Create new user (Admin only)
router.post(
    "/",
    authorize(UserRole.ADMIN),
    createUserValidation,
    userController.create
);

// Update user (Admin only)
router.put(
    "/:id",
    authorize(UserRole.ADMIN),
    updateUserValidation,
    userController.update
);

// Toggle user status (Admin only)
router.patch(
    "/:id/toggle-status",
    authorize(UserRole.ADMIN),
    userController.toggleStatus
);

// Delete user (Admin only)
router.delete("/:id", authorize(UserRole.ADMIN), userController.delete);

export default router;
