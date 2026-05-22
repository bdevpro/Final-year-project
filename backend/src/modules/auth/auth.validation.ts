import { body } from "express-validator";
import { UserRole } from "../../shared/constants/roles";

export const registerValidation = [
    body("email")
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),
    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters long"),
    body("firstName").trim().notEmpty().withMessage("First name is required"),
    body("lastName").trim().notEmpty().withMessage("Last name is required"),
    body("role")
        .optional()
        .isIn(Object.values(UserRole))
        .withMessage("Invalid role"),
    body("phone")
        .optional()
        .isMobilePhone("any")
        .withMessage("Invalid phone number"),
];

export const loginValidation = [
    body("email")
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
];
