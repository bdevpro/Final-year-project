export enum LoanStatus {
    PENDING_DISBURSEMENT = "pending_disbursement",
    ACTIVE = "active",
    OVERDUE = "overdue",
    COMPLETED = "completed",
    DEFAULTED = "defaulted",
    WRITTEN_OFF = "written_off",
    RESCHEDULED = "rescheduled",
}

export enum RepaymentFrequency {
    DAILY = "daily",
    WEEKLY = "weekly",
    BIWEEKLY = "biweekly",
    MONTHLY = "monthly",
    QUARTERLY = "quarterly",
}

export enum InterestType {
    FLAT = "flat",
    REDUCING = "reducing",
}
