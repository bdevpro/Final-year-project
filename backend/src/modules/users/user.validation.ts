import { body } from "express-validator";
import { UserRole } from "../../shared/constants/roles";

export const createUserValidation = [
    body("email")
        .isEmail()
        .withMessage("Please provide a valid email address")
        .normalizeEmail(),
    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters long"),
    body("firstName")
        .trim()
        .notEmpty()
        .withMessage("First name is required")
        .isLength({ min: 2 })
        .withMessage("First name must be at least 2 characters long"),
    body("lastName")
        .trim()
        .notEmpty()
        .withMessage("Last name is required")
        .isLength({ min: 2 })
        .withMessage("Last name must be at least 2 characters long"),
    body("middleName").optional().trim(),
    body("phone")
        .optional()
        .isMobilePhone("any")
        .withMessage("Please provide a valid phone number"),
    body("role").isIn(Object.values(UserRole)).withMessage("Invalid user role"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
];

export const updateUserValidation = [
    body("email")
        .optional()
        .isEmail()
        .withMessage("Please provide a valid email address")
        .normalizeEmail(),
    body("firstName")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("First name cannot be empty")
        .isLength({ min: 2 })
        .withMessage("First name must be at least 2 characters long"),
    body("lastName")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Last name cannot be empty")
        .isLength({ min: 2 })
        .withMessage("Last name must be at least 2 characters long"),
    body("middleName").optional().trim(),
    body("phone")
        .optional()
        .isMobilePhone("any")
        .withMessage("Please provide a valid phone number"),
    body("role")
        .optional()
        .isIn(Object.values(UserRole))
        .withMessage("Invalid user role"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
];
