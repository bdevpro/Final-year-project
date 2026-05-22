// Account types following standard accounting principles
export enum AccountType {
    ASSET = "asset",
    LIABILITY = "liability",
    EQUITY = "equity",
    REVENUE = "revenue",
    EXPENSE = "expense",
}

// Specific account categories
export enum AccountCategory {
    // Assets
    CASH = "cash",
    BANK = "bank",
    LOANS_RECEIVABLE = "loans_receivable",
    ACCRUED_INTEREST = "accrued_interest",

    // Liabilities
    BORROWER_DEPOSITS = "borrower_deposits",
    ACCRUED_EXPENSES = "accrued_expenses",

    // Equity
    CAPITAL = "capital",
    RETAINED_EARNINGS = "retained_earnings",

    // Revenue
    INTEREST_INCOME = "interest_income",
    PENALTY_INCOME = "penalty_income",
    FEE_INCOME = "fee_income",
    PROCESSING_FEE_INCOME = "processing_fee_income",

    // Expenses
    BAD_DEBT_EXPENSE = "bad_debt_expense",
    OPERATING_EXPENSE = "operating_expense",
    WAIVED_PENALTIES = "waived_penalties",
}

// Transaction types representing loan lifecycle events
export enum TransactionType {
    LOAN_DISBURSEMENT = "loan_disbursement",
    PRINCIPAL_PAYMENT = "principal_payment",
    INTEREST_PAYMENT = "interest_payment",
    PENALTY_PAYMENT = "penalty_payment",
    PENALTY_APPLIED = "penalty_applied",
    PENALTY_WAIVED = "penalty_waived",
    PROCESSING_FEE = "processing_fee",
    LOAN_WRITEOFF = "loan_writeoff",
    LOAN_REVERSAL = "loan_reversal",
    ADJUSTMENT = "adjustment",
}

// Entry type for double-entry bookkeeping
export enum EntryType {
    DEBIT = "debit",
    CREDIT = "credit",
}
