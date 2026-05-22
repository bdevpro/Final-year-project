# 🤖 Copilot Implementation Prompts — Microloan Management System

This document contains **copy‑paste ready prompts** to use with **GitHub Copilot Chat**.

👉 **Instruction**: Paste **ONE PROMPT AT A TIME** into Copilot and let it generate code. Review, adjust, commit, then move to the next prompt.

---

## 🔹 GLOBAL COPILOT INSTRUCTION (USE FIRST)

```
You are implementing a production‑grade Microloan Management System.

Tech Stack:
- Node.js + TypeScript
- Express
- Sequelize ORM
- MySQL
- JWT Authentication
- Modular monolith architecture

Rules:
- Follow clean architecture (controller → service → repository/model)
- Use UUIDs for primary keys
- Use TypeScript strict typing
- Add proper error handling
- Follow REST conventions
- Keep code readable and production‑ready

Always follow the existing README and folder structure.
```

---

## 1️⃣ AUTH & RBAC MODULE

```
Implement the Auth & RBAC module.

Requirements:
- User model with UUID
- Roles: ADMIN, LOAN_OFFICER, FINANCE, BORROWER, AUDITOR
- JWT access & refresh tokens
- Password hashing (bcrypt)
- Login & register endpoints
- Role‑based authorization middleware

Deliverables:
- Sequelize User model
- Role enum
- Auth controller, service, routes
- JWT utilities
- Middleware: authenticate, authorize
```

---

## 2️⃣ BORROWER MANAGEMENT MODULE

```
Implement the Borrower Management module.

Requirements:
- Borrower CRUD
- KYC fields
- Risk score field
- Status: active, defaulted, blacklisted

Database:
- borrowers table (UUID PK)

Deliverables:
- Borrower model
- Borrower controller & service
- Validation logic
- Secure endpoints (loan officers only)
```

---

## 3️⃣ LOAN PRODUCT MODULE

```
Implement Loan Product management.

Requirements:
- Create, update, list loan products
- Interest types: flat, reducing
- Repayment frequency
- Validation for min/max amounts

Database:
- loan_products table

Deliverables:
- Sequelize model
- CRUD APIs
- Admin‑only access
```

---

## 4️⃣ LOAN APPLICATION MODULE

```
Implement Loan Application workflow.

Requirements:
- Borrower applies for loan
- Status flow: draft → submitted → approved → rejected
- Loan officer approval

Database:
- loan_applications table

Deliverables:
- Application model
- Submit / approve / reject endpoints
- Status transition guards
```

---

## 5️⃣ LOAN & DISBURSEMENT MODULE

```
Implement Loan creation & disbursement.

Requirements:
- Create loan after approval
- Calculate total payable
- Track disbursement details

Database:
- loans table

Deliverables:
- Loan model
- Disbursement logic
- Status lifecycle: active, closed, defaulted
```

---

## 6️⃣ REPAYMENT SCHEDULE ENGINE

```
Implement repayment schedule generator.

Requirements:
- Generate installments based on tenure
- Support flat & reducing interest
- Weekly / monthly schedules

Database:
- repayment_schedules table

Deliverables:
- Schedule generator service
- Interest calculation utilities
```

---

## 7️⃣ REPAYMENTS MODULE

```
Implement Repayment handling.

Requirements:
- Record repayments
- Partial & early repayments
- Auto‑allocate to principal, interest, penalty

Database:
- repayments table

Deliverables:
- Repayment model
- Allocation logic
- Update schedule statuses
```

---

## 8️⃣ PENALTIES & DEFAULTS MODULE

```
Implement Penalty & Default logic.

Requirements:
- Detect overdue installments
- Apply penalty rules
- Mark loans as defaulted

Database:
- penalties table

Deliverables:
- Penalty calculator
- Scheduled jobs
```

---

## 9️⃣ ACCOUNTING & LEDGER MODULE (ADVANCED)

```
Implement Accounting Ledger.

Requirements:
- Record principal, interest, penalty entries
- Maintain financial accuracy

Database:
- ledger_entries table

Deliverables:
- Ledger service
- Financial summaries
```

---

## 🔟 REPORTING MODULE

```
Implement Reporting & Analytics.

Reports:
- Outstanding loans
- Repayment performance
- Default rate
- Interest revenue

Deliverables:
- Aggregation queries
- Date range filters
- Export support (PDF / Excel)
```

---

## 1️⃣1️⃣ NOTIFICATIONS MODULE

```
Implement Notification system.

Requirements:
- Repayment reminders
- Loan approval alerts
- Overdue notifications

Deliverables:
- Notification templates
- Background jobs (BullMQ)
```

---

## 1️⃣2️⃣ AUDIT LOGGING MODULE

```
Implement Audit Logging.

Requirements:
- Log create/update/delete actions
- Log approvals & repayments
- Human‑readable descriptions

Database:
- audit_logs table

Deliverables:
- Audit middleware
- Central logging service
```

---

## ✅ FINAL COPILOT RULE

```
After each module:
- Ensure TypeScript types are strict
- Add error handling
- Add comments where business logic exists (but not all over the code base)
- Do not skip validations
```

---

## 🏁 RESULT

Following these prompts sequentially will produce a **senior‑level, production‑ready Microloan Management System** suitable for Africa‑focused fintechs and European recruiters.
