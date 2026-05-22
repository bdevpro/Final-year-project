import { Op } from "sequelize";
import User from "../auth/user.model";
import { ApiError } from "../../shared/utils/ApiError";
import { UserRole } from "../../shared/constants/roles";

interface GetAllUsersParams {
    page: number;
    limit: number;
    role?: string;
    status?: string;
    search?: string;
}

interface CreateUserData {
    email: string;
    password: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    phone?: string;
    role: UserRole;
    isActive?: boolean;
}

interface UpdateUserData {
    email?: string;
    firstName?: string;
    middleName?: string;
    lastName?: string;
    phone?: string;
    role?: UserRole;
    isActive?: boolean;
}

export class UserService {
    // Get all users with filtering and pagination
    async getAllUsers(params: GetAllUsersParams) {
        const { page, limit, role, status, search } = params;
        const offset = (page - 1) * limit;

        const where: any = {};

        // Filter by role
        if (role && role !== "all") {
            where.role = role;
        }

        // Filter by status
        if (status === "active") {
            where.isActive = true;
        } else if (status === "inactive") {
            where.isActive = false;
        }

        // Search by name or email
        if (search) {
            where[Op.or] = [
                { firstName: { [Op.like]: `%${search}%` } },
                { lastName: { [Op.like]: `%${search}%` } },
                { email: { [Op.like]: `%${search}%` } },
            ];
        }

        const { count, rows: users } = await User.findAndCountAll({
            where,
            attributes: { exclude: ["password"] },
            limit,
            offset,
            order: [["createdAt", "DESC"]],
        });

        return {
            users,
            pagination: {
                total: count,
                page,
                pages: Math.ceil(count / limit),
                limit,
            },
        };
    }

    // Get user by ID
    async getUserById(id: string) {
        const user = await User.findByPk(id, {
            attributes: { exclude: ["password"] },
        });

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        return user;
    }

    // Create new user
    async createUser(data: CreateUserData) {
        // Check if email already exists
        const existingUser = await User.findOne({
            where: { email: data.email },
        });

        if (existingUser) {
            throw ApiError.conflict("Email already in use");
        }

        // Create user
        const user = await User.create(data);

        // Return user without password
        const userWithoutPassword = await User.findByPk(user.id, {
            attributes: { exclude: ["password"] },
        });

        return userWithoutPassword;
    }

    // Update user
    async updateUser(id: string, data: UpdateUserData) {
        const user = await User.findByPk(id);

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Check if email is being changed and if it's already in use
        if (data.email && data.email !== user.email) {
            const existingUser = await User.findOne({
                where: { email: data.email },
            });

            if (existingUser) {
                throw ApiError.conflict("Email already in use");
            }
        }

        // Update user
        await user.update(data);

        // Return updated user without password
        const updatedUser = await User.findByPk(id, {
            attributes: { exclude: ["password"] },
        });

        return updatedUser;
    }

    // Delete user
    async deleteUser(id: string) {
        const user = await User.findByPk(id);

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Prevent deleting the last admin
        if (user.role === UserRole.ADMIN) {
            const adminCount = await User.count({
                where: { role: UserRole.ADMIN },
            });

            if (adminCount === 1) {
                throw ApiError.badRequest(
                    "Cannot delete the last administrator"
                );
            }
        }

        await user.destroy();
    }

    // Get user statistics
    async getUserStats() {
        const total = await User.count();
        const active = await User.count({ where: { isActive: true } });
        const inactive = await User.count({ where: { isActive: false } });

        const admins = await User.count({ where: { role: UserRole.ADMIN } });
        const loanOfficers = await User.count({
            where: { role: UserRole.LOAN_OFFICER },
        });
        const financeOfficers = await User.count({
            where: { role: UserRole.FINANCE_OFFICER },
        });
        const accountants = await User.count({
            where: { role: UserRole.ACCOUNTANT },
        });
        const auditors = await User.count({
            where: { role: UserRole.AUDITOR },
        });

        const staff = loanOfficers + financeOfficers + accountants + auditors;

        return {
            total,
            active,
            inactive,
            admins,
            staff,
            byRole: {
                admins,
                loanOfficers,
                financeOfficers,
                accountants,
                auditors,
            },
        };
    }

    // Toggle user status
    async toggleUserStatus(id: string) {
        const user = await User.findByPk(id);

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Prevent deactivating the last admin
        if (user.isActive && user.role === UserRole.ADMIN) {
            const activeAdminCount = await User.count({
                where: { role: UserRole.ADMIN, isActive: true },
            });

            if (activeAdminCount === 1) {
                throw ApiError.badRequest(
                    "Cannot deactivate the last active administrator"
                );
            }
        }

        user.isActive = !user.isActive;
        await user.save();

        // Return user without password
        const updatedUser = await User.findByPk(id, {
            attributes: { exclude: ["password"] },
        });

        return updatedUser;
    }
}

export default new UserService();
