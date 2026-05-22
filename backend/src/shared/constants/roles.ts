export enum UserRole {
    ADMIN = "ADMIN",
    LOAN_OFFICER = "LOAN_OFFICER",
    FINANCE_OFFICER = "FINANCE_OFFICER",
    BORROWER = "BORROWER",
    AUDITOR = "AUDITOR",
    ACCOUNTANT = "ACCOUNTANT",
}

export const ROLES = Object.values(UserRole);
