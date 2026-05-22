// User types
export const UserRole = {
    ADMIN: "ADMIN",
    LOAN_OFFICER: "LOAN_OFFICER",
    FINANCE_OFFICER: "FINANCE_OFFICER",
    AUDITOR: "AUDITOR",
    BORROWER: "BORROWER",
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export interface User {
    id: string;
    email: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    phone?: string;
    role: UserRole;
    isActive: boolean;
    lastLoginAt?: string;
    createdAt: string;
    updatedAt: string;
}

// Borrower types
export const BorrowerStatus = {
    ACTIVE: "ACTIVE",
    DEFAULTED: "DEFAULTED",
    BLACKLISTED: "BLACKLISTED",
} as const;

export type BorrowerStatus =
    (typeof BorrowerStatus)[keyof typeof BorrowerStatus];

export interface Borrower {
    id: string;
    userId?: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    email?: string;
    phone: string;
    nationalId: string;
    address?: string;
    employmentStatus?: string;
    monthlyIncome?: number;
    riskScore: number;
    status: BorrowerStatus;
    createdAt: string;
    updatedAt: string;
}

// Loan types
export const LoanStatus = {
    PENDING_DISBURSEMENT: "pending_disbursement",
    ACTIVE: "active",
    COMPLETED: "completed",
    DEFAULTED: "defaulted",
    WRITTEN_OFF: "written_off",
} as const;

export type LoanStatus = (typeof LoanStatus)[keyof typeof LoanStatus];

export const RepaymentFrequency = {
    DAILY: "daily",
    WEEKLY: "weekly",
    MONTHLY: "monthly",
} as const;

export type RepaymentFrequency =
    (typeof RepaymentFrequency)[keyof typeof RepaymentFrequency];

export const InterestType = {
    FLAT: "flat",
    REDUCING: "reducing",
} as const;

export type InterestType = (typeof InterestType)[keyof typeof InterestType];

export const DisbursementMethod = {
    CASH: "cash",
    BANK_TRANSFER: "bank_transfer",
    MOBILE_MONEY: "mobile_money",
    CHEQUE: "cheque",
} as const;

export type DisbursementMethod =
    (typeof DisbursementMethod)[keyof typeof DisbursementMethod];

export interface LoanProduct {
    id: string;
    name: string;
    description?: string;
    minAmount: number;
    maxAmount: number;
    interestRate: number;
    interestType: InterestType;
    tenureMin: number;
    tenureMax: number;
    repaymentFrequency: RepaymentFrequency;
    processingFee: number;
    penaltyRate: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Loan {
    id: string;
    loanApplicationId: string;
    borrowerId: string;
    loanProductId: string;
    principalAmount: number;
    interestRate: number;
    interestType: InterestType;
    tenure: number;
    tenureType: RepaymentFrequency;
    totalInterest: number;
    totalPayable: number;
    status: LoanStatus;

    disbursedAmount: number;
    disbursementDate?: string;
    disbursementMethod?: DisbursementMethod;
    disbursementReference?: string;
    disbursedBy?: string;
    disbursementNotes?: string;

    totalPaid: number;
    totalOutstanding: number;
    nextPaymentDate?: string;
    nextPaymentAmount?: number;

    startDate: string;
    expectedEndDate: string;
    actualEndDate?: string;

    approvedBy: string;
    approvalDate: string;
    notes?: string;

    createdAt: string;
    updatedAt: string;

    borrower?: Borrower;
    loanProduct?: LoanProduct;
}

// Payment types
export const PaymentStatus = {
    PENDING: "PENDING",
    COMPLETED: "COMPLETED",
    FAILED: "FAILED",
    CANCELLED: "CANCELLED",
} as const;

export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const PaymentMethod = {
    CASH: "CASH",
    BANK_TRANSFER: "BANK_TRANSFER",
    MOBILE_MONEY: "MOBILE_MONEY",
    CARD: "CARD",
    CHECK: "CHECK",
} as const;

export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export interface Payment {
    id: string;
    loanId: string;
    amount: number;
    principalPaid: number;
    interestPaid: number;
    penaltyPaid: number;
    paymentMethod: PaymentMethod;
    status: PaymentStatus;
    transactionReference?: string;
    paymentDate: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
    loan?: Loan;
}

// Repayment Schedule types
export const RepaymentStatus = {
    PENDING: "pending",
    PAID: "paid",
    OVERDUE: "overdue",
    PARTIALLY_PAID: "partially_paid",
    WAIVED: "waived",
} as const;

export type RepaymentStatus =
    (typeof RepaymentStatus)[keyof typeof RepaymentStatus];

export interface RepaymentSchedule {
    id: string;
    loanId: string;
    installmentNumber: number;
    dueDate: string;
    principalAmount: number;
    interestAmount: number;
    totalAmount: number;
    paidAmount: number;
    outstandingAmount: number;
    status: RepaymentStatus;
    paidDate?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

// Disbursement types
export const DisbursementStatus = {
    PENDING: "pending",
    APPROVED: "approved",
    COMPLETED: "completed",
    FAILED: "failed",
    CANCELLED: "cancelled",
} as const;

export type DisbursementStatus =
    (typeof DisbursementStatus)[keyof typeof DisbursementStatus];

export interface Disbursement {
    id: string;
    loanId: string;
    amount: number;
    disbursementDate: string;
    disbursementMethod: "cash" | "bank_transfer" | "mobile_money" | "cheque";
    referenceNumber?: string;
    status: DisbursementStatus;
    approvedBy?: string;
    approvalDate?: string;
    disbursedBy?: string;
    bankName?: string;
    accountNumber?: string;
    mobileMoneyProvider?: string;
    mobileMoneyNumber?: string;
    chequeNumber?: string;
    notes?: string;
    failureReason?: string;
    createdAt: string;
    updatedAt: string;
    loan?: Loan;
    approver?: User;
    disburser?: User;
}

// Dashboard stats
export interface DashboardStats {
    totalLoans: number;
    activeLoans: number;
    totalDisbursed: number;
    totalCollected: number;
    totalOutstanding: number;
    defaultRate: number;
    activeBorrowers: number;
    pendingApplications: number;
}

// API response types
export interface ApiResponse<T> {
    [x: string]: unknown;
    status: string;
    data: T;
    message?: string;
}

export interface PaginatedResponse<T> {
    status: string;
    data: T[];
    pagination: {
        total: number;
        page: number;
        pages: number;
        limit: number;
    };
}
