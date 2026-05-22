import { Router } from "express";
import authController from "./auth.controller";
import { registerValidation, loginValidation } from "./auth.validation";
import { authenticate } from "../../shared/middlewares/authenticate";

const router = Router();

// Public routes
router.post("/register", registerValidation, authController.register);
router.post("/login", loginValidation, authController.login);
router.post("/refresh-token", authController.refreshToken);

// Protected routes
router.get("/profile", authenticate, authController.getProfile);
router.put("/profile", authenticate, authController.updateProfile);
router.put("/change-password", authenticate, authController.changePassword);

export default router;
