export enum PaymentStatus {
    PENDING = "pending",
    COMPLETED = "completed",
    FAILED = "failed",
    REVERSED = "reversed",
    PAID = "paid",
    PARTIAL = "partial",
}

export enum PaymentMethod {
    CASH = "cash",
    BANK_TRANSFER = "bank_transfer",
    MOBILE_MONEY = "mobile_money",
    CHEQUE = "cheque",
    CARD = "card",
}
