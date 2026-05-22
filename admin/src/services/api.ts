/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "../lib/api";
import type {
    User,
    Borrower,
    Loan,
    Payment,
    LoanProduct,
    DashboardStats,
    ApiResponse,
    PaginatedResponse,
    RepaymentSchedule,
    Disbursement,
} from "../types";

// Auth services
export const authService = {
    login: async (email: string, password: string) => {
        const response = await api.post<
            ApiResponse<{
                user: User;
                accessToken: string;
                refreshToken: string;
            }>
        >("/auth/login", { email, password });
        return response.data;
    },

    register: async (userData: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        phone?: string;
        role?: string;
    }) => {
        const response = await api.post<ApiResponse<User>>(
            "/auth/register",
            userData,
        );
        return response.data;
    },

    getCurrentUser: async () => {
        const response = await api.get<ApiResponse<User>>("/auth/profile");
        return response.data;
    },

    updateProfile: async (userData: {
        firstName?: string;
        middleName?: string;
        lastName?: string;
        phone?: string;
        email?: string;
    }) => {
        const response = await api.put<ApiResponse<User>>(
            "/auth/profile",
            userData,
        );
        return response.data;
    },

    changePassword: async (passwordData: {
        currentPassword: string;
        newPassword: string;
    }) => {
        const response = await api.put<ApiResponse<{ message: string }>>(
            "/auth/change-password",
            passwordData,
        );
        return response.data;
    },

    logout: async () => {
        // JWT tokens are stateless, so we just need to clear them from localStorage
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
    },
};

// Dashboard services
export const dashboardService = {
    getStats: async () => {
        const response = await api.get<ApiResponse<DashboardStats>>(
            "/reports/dashboard-summary",
        );
        return response.data;
    },
};

// Borrower services
export const borrowerService = {
    getAll: async (params?: {
        page?: number;
        limit?: number;
        status?: string;
        search?: string;
    }) => {
        const response = await api.get<PaginatedResponse<Borrower>>(
            "/borrowers",
            {
                params,
            },
        );
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<ApiResponse<{ borrower: Borrower }>>(
            `/borrowers/${id}`,
        );
        return response.data;
    },

    create: async (data: Partial<Borrower>) => {
        const response = await api.post<ApiResponse<Borrower>>(
            "/borrowers",
            data,
        );
        return response.data;
    },

    update: async (id: string, data: Partial<Borrower>) => {
        const response = await api.put<ApiResponse<Borrower>>(
            `/borrowers/${id}`,
            data,
        );
        return response.data;
    },

    delete: async (id: string) => {
        const response = await api.delete(`/borrowers/${id}`);
        return response.data;
    },

    getStats: async () => {
        const response = await api.get<
            ApiResponse<{
                total: number;
                active: number;
                defaulted: number;
                blacklisted: number;
            }>
        >("/borrowers/stats");
        return response.data;
    },

    uploadDocument: async (borrowerId: string, formData: FormData) => {
        const response = await api.post(
            `/borrowers/${borrowerId}/documents`,
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            },
        );
        return response.data;
    },

    getDocuments: async (borrowerId: string) => {
        const response = await api.get(`/borrowers/${borrowerId}/documents`);
        return response.data;
    },

    downloadDocument: async (documentId: string) => {
        const response = await api.get(
            `/borrowers/documents/${documentId}/download`,
            {
                responseType: "blob",
            },
        );
        return response.data;
    },

    deleteDocument: async (documentId: string) => {
        const response = await api.delete(`/borrowers/documents/${documentId}`);
        return response.data;
    },
};

// Loan services
export const loanService = {
    getAll: async (params?: {
        page?: number;
        limit?: number;
        status?: string;
        borrowerId?: string;
    }) => {
        const response = await api.get<PaginatedResponse<Loan>>("/loans", {
            params,
        });
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<ApiResponse<{ loan: Loan }>>(
            `/loans/${id}`,
        );
        return response.data;
    },

    create: async (data: Partial<Loan>) => {
        const response = await api.post<ApiResponse<Loan>>("/loans", data);
        return response.data;
    },

    update: async (id: string, data: Partial<Loan>) => {
        const response = await api.put<ApiResponse<Loan>>(`/loans/${id}`, data);
        return response.data;
    },

    getStatistics: async () => {
        const response = await api.get<
            ApiResponse<{
                totalLoans: number;
                activeLoans: number;
                completedLoans: number;
                defaultedLoans: number;
                totalDisbursed: number;
                totalCollected: number;
                totalOutstanding: number;
            }>
        >("/loans/statistics");
        return response.data;
    },

    disburse: async (
        id: string,
        data: {
            amount: number;
            disbursementMethod: string;
            disbursementReference?: string;
            disbursementNotes?: string;
        },
    ) => {
        const response = await api.post<ApiResponse<Loan>>(
            `/loans/${id}/disburse`,
            data,
        );
        return response.data;
    },

    updateStatus: async (
        id: string,
        data: {
            status: string;
            notes?: string;
        },
    ) => {
        const response = await api.patch<ApiResponse<Loan>>(
            `/loans/${id}/status`,
            data,
        );
        return response.data;
    },
};

// Payment services
export const paymentService = {
    getAll: async (params?: {
        page?: number;
        limit?: number;
        loanId?: string;
        status?: string;
    }) => {
        const response = await api.get<{
            status: string;
            data: {
                [x: string]: any;
                payments: Payment[];
                total: number;
                pages: number;
            };
        }>("/payments", {
            params,
        });
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<ApiResponse<{ payment: Payment }>>(
            `/payments/${id}`,
        );
        return response.data;
    },

    getStatistics: async () => {
        const response = await api.get<
            ApiResponse<{
                totalPayments: number;
                totalAmount: number;
                totalPrincipal: number;
                totalInterest: number;
            }>
        >("/payments/statistics");
        return response.data;
    },

    create: async (data: Partial<Payment>) => {
        const response = await api.post<ApiResponse<Payment>>(
            "/payments",
            data,
        );
        return response.data;
    },

    verify: async (id: string) => {
        const response = await api.post<ApiResponse<Payment>>(
            `/payments/${id}/verify`,
        );
        return response.data;
    },

    reverse: async (id: string, reason: string) => {
        const response = await api.post<ApiResponse<Payment>>(
            `/payments/${id}/reverse`,
            { reason },
        );
        return response.data;
    },

    getRecent: async (limit: number = 5) => {
        const response = await api.get<{
            success: boolean;
            data: Payment[];
            pagination: {
                total: number;
                pages: number;
                page: number;
                limit: number;
            };
        }>("/payments", {
            params: { limit, page: 1 },
        });
        return response.data;
    },
};

// Loan Product services
export const loanProductService = {
    getAll: async (params?: { active?: boolean }) => {
        const response = await api.get<ApiResponse<LoanProduct[]>>(
            "/loan-products",
            { params },
        );
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<ApiResponse<LoanProduct>>(
            `/loan-products/${id}`,
        );
        return response.data;
    },

    create: async (data: Partial<LoanProduct>) => {
        const response = await api.post<ApiResponse<LoanProduct>>(
            "/loan-products",
            data,
        );
        return response.data;
    },

    update: async (id: string, data: Partial<LoanProduct>) => {
        const response = await api.put<ApiResponse<LoanProduct>>(
            `/loan-products/${id}`,
            data,
        );
        return response.data;
    },

    delete: async (id: string) => {
        const response = await api.delete<ApiResponse<{ message: string }>>(
            `/loan-products/${id}`,
        );
        return response.data;
    },
};

// Loan Application services
export const loanApplicationService = {
    getAll: async (params?: {
        page?: number;
        limit?: number;
        status?: string;
        borrowerId?: string;
    }) => {
        const response = await api.get<PaginatedResponse<any>>(
            "/loan-applications",
            {
                params,
            },
        );
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<ApiResponse<any>>(
            `/loan-applications/${id}`,
        );
        return response.data;
    },

    create: async (data: {
        borrowerId: string;
        loanProductId: string;
        requestedAmount: number;
        tenure: number;
        purpose?: string;
    }) => {
        const response = await api.post<ApiResponse<any>>(
            "/loan-applications",
            data,
        );
        return response.data;
    },

    submit: async (id: string) => {
        const response = await api.post<ApiResponse<any>>(
            `/loan-applications/${id}/submit`,
        );
        return response.data;
    },

    review: async (
        id: string,
        data: {
            action: "approve" | "reject";
            notes?: string;
        },
    ) => {
        const response = await api.post<ApiResponse<any>>(
            `/loan-applications/${id}/review`,
            data,
        );
        return response.data;
    },

    getStats: async () => {
        const response = await api.get<
            ApiResponse<{
                total: number;
                draft: number;
                submitted: number;
                approved: number;
                rejected: number;
                approvalRate: string;
            }>
        >("/loan-applications/stats");
        return response.data;
    },

    getRecent: async (limit: number = 5) => {
        const response = await api.get<PaginatedResponse<any>>(
            "/loan-applications",
            {
                params: { limit, page: 1 },
            },
        );
        return response.data;
    },
};

// User services
export const userService = {
    getAll: async (params?: {
        page?: number;
        limit?: number;
        role?: string;
        status?: string;
        search?: string;
    }) => {
        const response = await api.get<PaginatedResponse<User>>("/users", {
            params,
        });
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<ApiResponse<{ user: User }>>(
            `/users/${id}`,
        );
        return response.data;
    },

    create: async (data: {
        email: string;
        password: string;
        firstName: string;
        middleName?: string;
        lastName: string;
        phone?: string;
        role: string;
        isActive?: boolean;
    }) => {
        const response = await api.post<ApiResponse<User>>("/users", data);
        return response.data;
    },

    update: async (
        id: string,
        data: {
            email?: string;
            firstName?: string;
            middleName?: string;
            lastName?: string;
            phone?: string;
            role?: string;
            isActive?: boolean;
        },
    ) => {
        const response = await api.put<ApiResponse<User>>(`/users/${id}`, data);
        return response.data;
    },

    delete: async (id: string) => {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    },

    toggleStatus: async (id: string) => {
        const response = await api.patch<ApiResponse<User>>(
            `/users/${id}/toggle-status`,
        );
        return response.data;
    },

    getStats: async () => {
        const response = await api.get<
            ApiResponse<{
                total: number;
                active: number;
                inactive: number;
                admins: number;
                staff: number;
            }>
        >("/users/stats");
        return response.data;
    },
};

// Repayment Schedule services
export const repaymentScheduleService = {
    getByLoanId: async (loanId: string) => {
        const response = await api.get<ApiResponse<RepaymentSchedule[]>>(
            `/repayment-schedules/loan/${loanId}`,
        );
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<ApiResponse<RepaymentSchedule>>(
            `/repayment-schedules/${id}`,
        );
        return response.data;
    },

    getOverdue: async (loanId?: string) => {
        const response = await api.get<ApiResponse<RepaymentSchedule[]>>(
            "/repayment-schedules/overdue",
            {
                params: loanId ? { loanId } : undefined,
            },
        );
        return response.data;
    },

    getUpcoming: async (limit: number = 5) => {
        const response = await api.get<ApiResponse<RepaymentSchedule[]>>(
            "/repayment-schedules/upcoming",
            {
                params: { limit },
            },
        );
        return response.data;
    },
};

// Disbursement services
export const disbursementService = {
    getAll: async (params?: {
        page?: number;
        limit?: number;
        status?: string;
        loanId?: string;
    }) => {
        const response = await api.get<{
            status: string;
            data: {
                [x: string]: any;
                disbursements: Disbursement[];
                pagination: {
                    total: number;
                    page: number;
                    limit: number;
                    totalPages: number;
                };
            };
        }>("/disbursements", {
            params,
        });
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<ApiResponse<Disbursement>>(
            `/disbursements/${id}`,
        );
        return response.data;
    },

    getByLoanId: async (loanId: string) => {
        const response = await api.get<ApiResponse<Disbursement>>(
            `/disbursements/loan/${loanId}`,
        );
        return response.data;
    },

    getStats: async () => {
        const response = await api.get<
            ApiResponse<
                {
                    status: string;
                    count: number;
                    totalAmount: number;
                }[]
            >
        >("/disbursements/stats");
        return response.data;
    },

    create: async (data: {
        loanId: string;
        amount: number;
        disbursementDate: string;
        disbursementMethod: string;
        notes?: string;
    }) => {
        const response = await api.post<ApiResponse<Disbursement>>(
            "/disbursements",
            data,
        );
        return response.data;
    },

    approve: async (id: string) => {
        const response = await api.put<ApiResponse<Disbursement>>(
            `/disbursements/${id}/approve`,
        );
        return response.data;
    },

    complete: async (
        id: string,
        data: {
            disbursementMethod: string;
            bankName?: string;
            accountNumber?: string;
            mobileMoneyProvider?: string;
            mobileMoneyNumber?: string;
            chequeNumber?: string;
            notes?: string;
        },
    ) => {
        const response = await api.put<ApiResponse<Disbursement>>(
            `/disbursements/${id}/complete`,
            data,
        );
        return response.data;
    },

    fail: async (id: string, failureReason: string) => {
        const response = await api.put<ApiResponse<Disbursement>>(
            `/disbursements/${id}/fail`,
            { failureReason },
        );
        return response.data;
    },

    cancel: async (id: string, reason: string) => {
        const response = await api.put<ApiResponse<Disbursement>>(
            `/disbursements/${id}/cancel`,
            { reason },
        );
        return response.data;
    },
};

// Report services
export const reportService = {
    getPortfolio: async (params?: { startDate?: string; endDate?: string }) => {
        const response = await api.get<ApiResponse<any>>("/reports/portfolio", {
            params,
        });
        return response.data;
    },

    getRepaymentPerformance: async (params?: {
        startDate?: string;
        endDate?: string;
    }) => {
        const response = await api.get<ApiResponse<any>>(
            "/reports/repayment-performance",
            { params },
        );
        return response.data;
    },

    getDefaultRate: async (params?: {
        startDate?: string;
        endDate?: string;
    }) => {
        const response = await api.get<ApiResponse<any>>(
            "/reports/default-rate",
            { params },
        );
        return response.data;
    },

    getRevenue: async (params?: { startDate?: string; endDate?: string }) => {
        const response = await api.get<ApiResponse<any>>("/reports/revenue", {
            params,
        });
        return response.data;
    },

    getCashFlow: async (params?: { startDate?: string; endDate?: string }) => {
        const response = await api.get<ApiResponse<any>>("/reports/cash-flow", {
            params,
        });
        return response.data;
    },

    getDashboard: async (params?: { startDate?: string; endDate?: string }) => {
        const response = await api.get<ApiResponse<any>>("/reports/dashboard", {
            params,
        });
        return response.data;
    },
};

// Accounting services
export const accountingService = {
    getAllAccounts: async (params?: {
        accountType?: string;
        isActive?: boolean;
    }) => {
        const response = await api.get<ApiResponse<any>>(
            "/accounting/chart-of-accounts",
            { params },
        );
        return response.data;
    },

    getAccountById: async (accountId: string) => {
        const response = await api.get<ApiResponse<any>>(
            `/accounting/chart-of-accounts/${accountId}`,
        );
        return response.data;
    },

    createAccount: async (accountData: {
        accountCode: string;
        accountName: string;
        accountType: string;
        accountCategory: string;
        parentAccountId?: string;
        description?: string;
        isActive?: boolean;
    }) => {
        const response = await api.post<ApiResponse<any>>(
            "/accounting/chart-of-accounts",
            accountData,
        );
        return response.data;
    },

    updateAccount: async (
        accountId: string,
        accountData: {
            accountCode?: string;
            accountName?: string;
            accountType?: string;
            accountCategory?: string;
            parentAccountId?: string;
            description?: string;
            isActive?: boolean;
        },
    ) => {
        const response = await api.put<ApiResponse<any>>(
            `/accounting/chart-of-accounts/${accountId}`,
            accountData,
        );
        return response.data;
    },

    getLedgerEntries: async (params?: {
        accountId?: string;
        transactionType?: string;
        entryType?: string;
        referenceType?: string;
        referenceId?: string;
        startDate?: string;
        endDate?: string;
        page?: number;
        limit?: number;
    }) => {
        const response = await api.get<ApiResponse<any>>(
            "/accounting/ledger-entries",
            { params },
        );
        return response.data;
    },

    getAccountBalance: async (accountId: string) => {
        const response = await api.get<ApiResponse<any>>(
            `/accounting/account-balance/${accountId}`,
        );
        return response.data;
    },

    getTrialBalance: async () => {
        const response = await api.get<ApiResponse<any>>(
            "/accounting/trial-balance",
        );
        return response.data;
    },

    getFinancialSummary: async (params?: {
        startDate?: string;
        endDate?: string;
    }) => {
        const response = await api.get<ApiResponse<any>>(
            "/accounting/financial-summary",
            { params },
        );
        return response.data;
    },

    verifyBalance: async (transactionId: string) => {
        const response = await api.get<ApiResponse<any>>(
            `/accounting/verify-balance/${transactionId}`,
        );
        return response.data;
    },
};
