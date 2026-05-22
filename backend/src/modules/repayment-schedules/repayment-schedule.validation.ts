import { body, param } from "express-validator";

export const generateScheduleValidation = [
    body("loanId").isUUID().withMessage("Valid loan ID is required"),
];

export const getScheduleValidation = [
    param("loanId").isUUID().withMessage("Valid loan ID is required"),
];
