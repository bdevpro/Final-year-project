import User, { UserCreationAttributes } from "./user.model";
import { ApiError } from "../../shared/utils/ApiError";
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
} from "../../shared/utils/jwt";
import { UserRole } from "../../shared/constants/roles";

export class AuthService {
    // Register new user
    async register(userData: UserCreationAttributes) {
        // Check if user already exists
        const existingUser = await User.findOne({
            where: { email: userData.email },
        });
        if (existingUser) {
            throw ApiError.conflict("Email already registered");
        }

        // Create user
        const user = await User.create(userData);

        // Generate tokens
        const accessToken = generateAccessToken({
            id: user.id,
            email: user.email,
            role: user.role,
        });

        const refreshToken = generateRefreshToken({
            id: user.id,
            email: user.email,
            role: user.role,
        });

        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
            accessToken,
            refreshToken,
        };
    }

    // Login user
    async login(email: string, password: string) {
        // Find user
        const user = await User.findOne({ where: { email } });
        if (!user) {
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check if active
        if (!user.isActive) {
            throw ApiError.forbidden("Account is deactivated");
        }

        // Verify password
        const isValidPassword = await user.comparePassword(password);
        if (!isValidPassword) {
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Update last login
        user.lastLoginAt = new Date();
        await user.save();

        // Generate tokens
        const accessToken = generateAccessToken({
            id: user.id,
            email: user.email,
            role: user.role,
        });

        const refreshToken = generateRefreshToken({
            id: user.id,
            email: user.email,
            role: user.role,
        });

        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                lastLoginAt: user.lastLoginAt,
            },
            accessToken,
            refreshToken,
        };
    }

    // Refresh access token
    async refreshToken(refreshToken: string) {
        try {
            const decoded = verifyRefreshToken(refreshToken);

            // Verify user still exists and is active
            const user = await User.findByPk(decoded.id);
            if (!user || !user.isActive) {
                throw ApiError.unauthorized("Invalid refresh token");
            }

            // Generate new access token
            const accessToken = generateAccessToken({
                id: user.id,
                email: user.email,
                role: user.role,
            });

            return { accessToken };
        } catch (error) {
            throw ApiError.unauthorized("Invalid or expired refresh token");
        }
    }

    // Get user profile
    async getProfile(userId: string) {
        const user = await User.findByPk(userId, {
            attributes: { exclude: ["password"] },
        });

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        return user;
    }

    // Update user profile
    async updateProfile(
        userId: string,
        updates: Partial<UserCreationAttributes>
    ) {
        const user = await User.findByPk(userId);
        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Prevent updating sensitive fields
        delete (updates as any).password;
        delete (updates as any).role;
        delete (updates as any).isActive;

        await user.update(updates);

        return {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            middleName: user.middleName,
            lastName: user.lastName,
            phone: user.phone,
            role: user.role,
        };
    }

    // Change password
    async changePassword(
        userId: string,
        currentPassword: string,
        newPassword: string
    ) {
        const user = await User.findByPk(userId);
        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Verify current password
        const isValidPassword = await user.comparePassword(currentPassword);
        if (!isValidPassword) {
            throw ApiError.unauthorized("Current password is incorrect");
        }

        // Update to new password
        user.password = newPassword;
        await user.save();

        return { message: "Password changed successfully" };
    }
}

export default new AuthService();
