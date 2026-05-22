// Database model associations
import User from "../../modules/auth/user.model";
import Borrower from "../../modules/borrowers/borrower.model";
import BorrowerDocument from "../../modules/borrowers/borrower-document.model";
import LoanProduct from "../../modules/loan-products/loan-product.model";
import LoanApplication from "../../modules/loan-applications/loan-application.model";
import Loan from "../../modules/loans/loan.model";
import RepaymentSchedule from "../../modules/repayment-schedules/repayment-schedule.model";
import Payment from "../../modules/payments/payment.model";
import Disbursement from "../../modules/disbursements/disbursement.model";
import Penalty from "../../modules/penalties/penalty.model";
import ChartOfAccount from "../../modules/accounting/chart-of-account.model";
import LedgerEntry from "../../modules/accounting/ledger-entry.model";
import Notification from "../../modules/notifications/notification.model";
import AuditLog from "../../modules/audit-logs/audit-log.model";

export const setupAssociations = () => {
    // User <-> Borrower (One-to-One)
    User.hasOne(Borrower, {
        foreignKey: "userId",
        as: "borrowerProfile",
    });
    Borrower.belongsTo(User, {
        foreignKey: "userId",
        as: "user",
    });

    // Borrower <-> BorrowerDocument (One-to-Many)
    Borrower.hasMany(BorrowerDocument, {
        foreignKey: "borrowerId",
        as: "documents",
    });
    BorrowerDocument.belongsTo(Borrower, {
        foreignKey: "borrowerId",
        as: "borrower",
    });

    // User <-> BorrowerDocument (uploader relationship)
    User.hasMany(BorrowerDocument, {
        foreignKey: "uploadedBy",
        as: "uploadedDocuments",
    });
    BorrowerDocument.belongsTo(User, {
        foreignKey: "uploadedBy",
        as: "uploader",
    });

    // User <-> BorrowerDocument (verifier relationship)
    User.hasMany(BorrowerDocument, {
        foreignKey: "verifiedBy",
        as: "verifiedDocuments",
    });
    BorrowerDocument.belongsTo(User, {
        foreignKey: "verifiedBy",
        as: "verifier",
    });

    // Borrower <-> LoanApplication (One-to-Many)
    Borrower.hasMany(LoanApplication, {
        foreignKey: "borrowerId",
        as: "loanApplications",
    });
    LoanApplication.belongsTo(Borrower, {
        foreignKey: "borrowerId",
        as: "borrower",
    });

    // LoanProduct <-> LoanApplication (One-to-Many)
    LoanProduct.hasMany(LoanApplication, {
        foreignKey: "loanProductId",
        as: "applications",
    });
    LoanApplication.belongsTo(LoanProduct, {
        foreignKey: "loanProductId",
        as: "loanProduct",
    });

    // User <-> LoanApplication (reviewer relationship)
    User.hasMany(LoanApplication, {
        foreignKey: "reviewedBy",
        as: "reviewedApplications",
    });
    LoanApplication.belongsTo(User, {
        foreignKey: "reviewedBy",
        as: "reviewer",
    });

    // LoanApplication <-> Loan (One-to-One)
    LoanApplication.hasOne(Loan, {
        foreignKey: "loanApplicationId",
        as: "loan",
    });
    Loan.belongsTo(LoanApplication, {
        foreignKey: "loanApplicationId",
        as: "application",
    });

    // Borrower <-> Loan (One-to-Many)
    Borrower.hasMany(Loan, {
        foreignKey: "borrowerId",
        as: "loans",
    });
    Loan.belongsTo(Borrower, {
        foreignKey: "borrowerId",
        as: "borrower",
    });

    // LoanProduct <-> Loan (One-to-Many)
    LoanProduct.hasMany(Loan, {
        foreignKey: "loanProductId",
        as: "loans",
    });
    Loan.belongsTo(LoanProduct, {
        foreignKey: "loanProductId",
        as: "loanProduct",
    });

    // User <-> Loan (approver and disburser relationships)
    User.hasMany(Loan, {
        foreignKey: "approvedBy",
        as: "approvedLoans",
    });
    User.hasMany(Loan, {
        foreignKey: "disbursedBy",
        as: "disbursedLoans",
    });

    // Loan <-> RepaymentSchedule (One-to-Many)
    Loan.hasMany(RepaymentSchedule, {
        foreignKey: "loanId",
        as: "repaymentSchedule",
    });
    RepaymentSchedule.belongsTo(Loan, {
        foreignKey: "loanId",
        as: "loan",
    });

    // Loan <-> Payment (One-to-Many)
    Loan.hasMany(Payment, {
        foreignKey: "loanId",
        as: "payments",
    });
    Payment.belongsTo(Loan, {
        foreignKey: "loanId",
        as: "loan",
    });

    // Borrower <-> Payment (One-to-Many)
    Borrower.hasMany(Payment, {
        foreignKey: "borrowerId",
        as: "payments",
    });
    Payment.belongsTo(Borrower, {
        foreignKey: "borrowerId",
        as: "borrower",
    });

    // User <-> Payment (receiver and verifier relationships)
    User.hasMany(Payment, {
        foreignKey: "receivedBy",
        as: "receivedPayments",
    });
    User.hasMany(Payment, {
        foreignKey: "verifiedBy",
        as: "verifiedPayments",
    });
    Payment.belongsTo(User, {
        foreignKey: "receivedBy",
        as: "receiver",
    });
    Payment.belongsTo(User, {
        foreignKey: "verifiedBy",
        as: "verifier",
    });

    // Loan <-> Disbursement (One-to-Many)
    Loan.hasMany(Disbursement, {
        foreignKey: "loanId",
        as: "disbursements",
    });
    Disbursement.belongsTo(Loan, {
        foreignKey: "loanId",
        as: "loan",
    });

    // User <-> Disbursement (approver and disburser relationships)
    User.hasMany(Disbursement, {
        foreignKey: "approvedBy",
        as: "approvedDisbursements",
    });
    User.hasMany(Disbursement, {
        foreignKey: "disbursedBy",
        as: "executedDisbursements",
    });
    Disbursement.belongsTo(User, {
        foreignKey: "approvedBy",
        as: "approver",
    });
    Disbursement.belongsTo(User, {
        foreignKey: "disbursedBy",
        as: "disburser",
    });

    // Loan <-> Penalty (One-to-Many)
    Loan.hasMany(Penalty, {
        foreignKey: "loanId",
        as: "penalties",
    });
    Penalty.belongsTo(Loan, {
        foreignKey: "loanId",
        as: "loan",
    });

    // RepaymentSchedule <-> Penalty (One-to-Many)
    RepaymentSchedule.hasMany(Penalty, {
        foreignKey: "repaymentScheduleId",
        as: "penalties",
    });
    Penalty.belongsTo(RepaymentSchedule, {
        foreignKey: "repaymentScheduleId",
        as: "repaymentSchedule",
    });

    // User <-> Penalty (applier and waiver relationships)
    User.hasMany(Penalty, {
        foreignKey: "appliedBy",
        as: "appliedPenalties",
    });
    User.hasMany(Penalty, {
        foreignKey: "waivedBy",
        as: "waivedPenalties",
    });

    // ChartOfAccount <-> ChartOfAccount (parent-child hierarchy)
    ChartOfAccount.hasMany(ChartOfAccount, {
        foreignKey: "parentAccountId",
        as: "subAccounts",
    });
    ChartOfAccount.belongsTo(ChartOfAccount, {
        foreignKey: "parentAccountId",
        as: "parentAccount",
    });

    // ChartOfAccount <-> LedgerEntry (One-to-Many)
    ChartOfAccount.hasMany(LedgerEntry, {
        foreignKey: "accountId",
        as: "ledgerEntries",
    });
    LedgerEntry.belongsTo(ChartOfAccount, {
        foreignKey: "accountId",
        as: "account",
    });

    // User <-> LedgerEntry (creator relationship)
    User.hasMany(LedgerEntry, {
        foreignKey: "createdBy",
        as: "createdLedgerEntries",
    });
    LedgerEntry.belongsTo(User, {
        foreignKey: "createdBy",
        as: "creator",
    });

    // User <-> Notification (One-to-Many)
    User.hasMany(Notification, {
        foreignKey: "userId",
        as: "notifications",
    });
    Notification.belongsTo(User, {
        foreignKey: "userId",
        as: "user",
    });

    // User <-> AuditLog (One-to-Many)
    User.hasMany(AuditLog, {
        foreignKey: "userId",
        as: "auditLogs",
    });
    AuditLog.belongsTo(User, {
        foreignKey: "userId",
        as: "user",
    });
};
