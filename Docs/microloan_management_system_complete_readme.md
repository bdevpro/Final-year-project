# 🏦 Microloan Management System (Enterprise-Grade)

A production-ready **Microloan Management System** designed for microfinance institutions, cooperatives, and digital lenders, especially in **Africa-focused environments**. This system manages the full loan lifecycle: borrower onboarding, loan products, applications, approvals, disbursement, repayments, penalties, reporting, notifications, and audit logging.

This README is intentionally **Copilot-first**: every section is broken into **small, implementable tasks**, from start to finish.

---

## 📌 1. Architecture Decision

### ✅ Chosen Architecture: **Modular Monolith (Microservice-Ready)**

**Why?**
- Faster to build and reason about
- Easier debugging
- Ideal for a single-developer portfolio
- Can be split into microservices later with minimal refactor

Each module is isolated by:
- Domain folder
- Service layer
- Database models
- API routes

```
┌───────────────┐
│   Frontend    │  React + TS
└───────┬───────┘
        │ HTTP (REST)
┌───────▼───────────────────────────┐
│        Backend (Node + TS)         │
│  ┌──────── Auth Module ────────┐  │
│  ├──────── User Module ────────┤  │
│  ├──────── Borrower Module ────┤  │
│  ├──────── Loan Module ────────┤  │
│  ├──────── Repayment Module ───┤  │
│  ├──────── Accounting Module ──┤  │
│  ├──────── Notification Module ┤  │
│  ├──────── Reporting Module ───┤  │
│  └──────── Audit Module ───────┘  │
└───────────────────────────────────┘
                │
        ┌───────▼───────┐
        │   MySQL DB    │
        └───────────────┘
```

---

## 🛠️ 2. Tech Stack

### Backend
- Node.js + TypeScript
- Express
- Sequelize ORM
- MySQL
- JWT Authentication
- BullMQ (jobs / reminders)
- Docker

### Frontend
- React + TypeScript (Vite)
- Tailwind CSS
- React Query
- Axios

---

## 🧱 3. Folder Structure (Backend)

```
src/
 ├─ modules/
 │   ├─ auth/
 │   ├─ users/
 │   ├─ borrowers/
 │   ├─ loan-products/
 │   ├─ loans/
 │   ├─ repayments/
 │   ├─ penalties/
 │   ├─ accounting/
 │   ├─ notifications/
 │   ├─ reports/
 │   └─ audit-logs/
 ├─ shared/
 │   ├─ database/
 │   ├─ middlewares/
 │   ├─ utils/
 │   └─ constants/
 ├─ app.ts
 └─ server.ts
```

---

## 🔐 4. Auth & RBAC Module

### Responsibilities
- User registration & login
- JWT access & refresh tokens
- Role-based access control

### Roles
- Admin
- Loan Officer
- Finance Officer
- Borrower
- Auditor

### Tasks
- [ ] User model
- [ ] Role & permission tables
- [ ] Login / register APIs
- [ ] JWT middleware
- [ ] Role guards

---

## 👤 5. Borrower Management Module

### Database Schema: `borrowers`

| Field | Type |
|------|------|
| id | UUID |
| firstName | string |
| lastName | string |
| phone | string |
| email | string |
| nationalId | string |
| address | text |
| employmentStatus | string |
| monthlyIncome | decimal |
| riskScore | number |
| status | enum(active, defaulted, blacklisted) |
| createdAt | date |

### Tasks
- [ ] Borrower CRUD APIs
- [ ] KYC document upload
- [ ] Risk scoring logic

---

## 💼 6. Loan Product Module

### Schema: `loan_products`

| Field | Type |
|-----|-----|
| id | UUID |
| name | string |
| minAmount | decimal |
| maxAmount | decimal |
| interestRate | decimal |
| interestType | enum(flat, reducing) |
| tenure | number |
| repaymentFrequency | enum(weekly, monthly) |
| penaltyRate | decimal |
| processingFee | decimal |

### Tasks
- [ ] Loan product CRUD
- [ ] Validation rules

---

## 📝 7. Loan Application Module

### Schema: `loan_applications`

| Field | Type |
|------|------|
| id | UUID |
| borrowerId | UUID |
| loanProductId | UUID |
| amount | decimal |
| tenure | number |
| purpose | text |
| status | enum(draft, submitted, approved, rejected) |

### Tasks
- [ ] Apply for loan
- [ ] Approval / rejection
- [ ] Status transitions

---

## 💰 8. Loan & Disbursement Module

### Schema: `loans`

| Field | Type |
|------|------|
| id | UUID |
| borrowerId | UUID |
| loanProductId | UUID |
| principal | decimal |
| interest | decimal |
| totalPayable | decimal |
| status | enum(active, closed, defaulted) |
| disbursedAt | date |

### Tasks
- [ ] Loan creation from approved application
- [ ] Disbursement tracking

---

## 📅 9. Repayment Schedule Engine

### Schema: `repayment_schedules`

| Field | Type |
|------|------|
| id | UUID |
| loanId | UUID |
| installmentNo | number |
| dueDate | date |
| principal | decimal |
| interest | decimal |
| total | decimal |
| status | enum(pending, paid, overdue) |

### Tasks
- [ ] Schedule generator
- [ ] Interest calculation logic

---

## 💸 10. Repayments Module

### Schema: `repayments`

| Field | Type |
|------|------|
| id | UUID |
| loanId | UUID |
| amount | decimal |
| paymentMethod | enum(cash, bank, mobile) |
| reference | string |
| paidAt | date |

### Tasks
- [ ] Record repayment
- [ ] Auto-allocation
- [ ] Partial payments

---

## ⚠️ 11. Penalties & Defaults

### Schema: `penalties`

| Field | Type |
|------|------|
| id | UUID |
| loanId | UUID |
| amount | decimal |
| reason | string |
| appliedAt | date |

### Tasks
- [ ] Late payment detection
- [ ] Penalty calculation

---

## 📒 12. Accounting Module (Advanced)

### Schema: `ledger_entries`

| Field | Type |
|------|------|
| id | UUID |
| type | enum(principal, interest, penalty) |
| amount | decimal |
| referenceId | UUID |
| createdAt | date |

### Tasks
- [ ] Ledger recording
- [ ] Financial summaries

---

## 📊 13. Reporting Module

### Reports
- Loan portfolio
- Repayment performance
- Default rate
- Interest revenue

### Tasks
- [ ] Aggregation queries
- [ ] PDF / Excel export

---

## 🔔 14. Notification Module

### Channels
- Email
- SMS (optional)

### Tasks
- [ ] Reminder jobs
- [ ] Notification templates

---

## 🧾 15. Audit Logs

### Schema: `audit_logs`

| Field | Type |
|------|------|
| id | UUID |
| userId | UUID |
| action | string |
| entity | string |
| metadata | JSON |
| createdAt | date |

### Tasks
- [ ] Log all sensitive actions

---

## 🎨 16. Frontend Modules

### Admin Dashboard
- Borrowers
- Loans
- Repayments
- Reports

### Borrower Portal
- Loan status
- Repayment schedule

---

## 🚀 17. Build Order (IMPORTANT)

1. Auth & RBAC
2. Borrowers
3. Loan Products
4. Loan Applications
5. Loans & Disbursement
6. Repayment Engine
7. Repayments
8. Penalties
9. Reports
10. Notifications
11. Accounting

---

## 🏆 18. Portfolio Value

This project demonstrates:
- Real financial domain expertise
- Complex business rules
- Clean architecture
- Scalable system design

**This is a senior-level portfolio project.**

