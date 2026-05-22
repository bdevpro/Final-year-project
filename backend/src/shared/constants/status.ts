export enum BorrowerStatus {
    ACTIVE = "active",
    DEFAULTED = "defaulted",
    BLACKLISTED = "blacklisted",
}

export enum LoanApplicationStatus {
    DRAFT = "draft",
    SUBMITTED = "submitted",
    APPROVED = "approved",
    REJECTED = "rejected",
}

export enum LoanStatus {
    ACTIVE = "active",
    CLOSED = "closed",
    DEFAULTED = "defaulted",
}

export enum RepaymentScheduleStatus {
    PENDING = "pending",
    PAID = "paid",
    OVERDUE = "overdue",
    PARTIAL = "partial",
}

export enum InterestType {
    FLAT = "flat",
    REDUCING = "reducing",
}

export enum RepaymentFrequency {
    WEEKLY = "weekly",
    MONTHLY = "monthly",
}

export enum PaymentMethod {
    CASH = "cash",
    BANK_TRANSFER = "bank",
    MOBILE_MONEY = "mobile",
}
