# Microloan Management System - Backend

## ✅ Completed Modules (Phase 1)

### 1. Auth & RBAC Module

-   ✅ User registration and login with JWT
-   ✅ Access and refresh token implementation
-   ✅ Role-based authorization (ADMIN, LOAN_OFFICER, FINANCE_OFFICER, BORROWER, AUDITOR)
-   ✅ Password hashing with bcrypt
-   ✅ Profile management endpoints

**Endpoints:**

-   POST `/api/v1/auth/register` - Register new user
-   POST `/api/v1/auth/login` - Login user
-   POST `/api/v1/auth/refresh-token` - Refresh access token
-   GET `/api/v1/auth/profile` - Get user profile (protected)
-   PUT `/api/v1/auth/profile` - Update user profile (protected)

### 2. Borrower Management Module

-   ✅ Complete CRUD operations for borrowers
-   ✅ KYC fields (nationalId, address, employment)
-   ✅ Risk score calculation based on income
-   ✅ Status management (active, defaulted, blacklisted)
-   ✅ Search and pagination
-   ✅ Statistics endpoint

**Endpoints:**

-   POST `/api/v1/borrowers` - Create borrower
-   GET `/api/v1/borrowers` - Get all borrowers (with filters)
-   GET `/api/v1/borrowers/:id` - Get borrower by ID
-   PUT `/api/v1/borrowers/:id` - Update borrower
-   DELETE `/api/v1/borrowers/:id` - Delete/blacklist borrower
-   GET `/api/v1/borrowers/stats` - Get borrower statistics

### 3. Loan Product Module

-   ✅ Loan product CRUD operations
-   ✅ Interest types: flat & reducing
-   ✅ Repayment frequency: weekly & monthly
-   ✅ Min/max amount and tenure validation
-   ✅ Penalty and processing fee configuration
-   ✅ Active/inactive status

**Endpoints:**

-   POST `/api/v1/loan-products` - Create loan product (Admin only)
-   GET `/api/v1/loan-products` - Get all products
-   GET `/api/v1/loan-products/:id` - Get product by ID
-   PUT `/api/v1/loan-products/:id` - Update product (Admin only)
-   DELETE `/api/v1/loan-products/:id` - Deactivate product (Admin only)

### 4. Loan Application Module

-   ✅ Create and submit loan applications
-   ✅ Application workflow: draft → submitted → approved/rejected
-   ✅ Automatic validation against product rules
-   ✅ Review system with notes
-   ✅ Prevent multiple pending applications per borrower
-   ✅ Application statistics

**Endpoints:**

-   POST `/api/v1/loan-applications` - Create application
-   POST `/api/v1/loan-applications/:id/submit` - Submit for review
-   POST `/api/v1/loan-applications/:id/review` - Approve/reject application
-   GET `/api/v1/loan-applications` - Get all applications (with filters)
-   GET `/api/v1/loan-applications/:id` - Get application by ID
-   GET `/api/v1/loan-applications/stats` - Get application statistics

## 🏗️ Architecture

```
backend/
├── src/
│   ├── modules/                    # Feature modules
│   │   ├── auth/                   # Authentication & users
│   │   ├── borrowers/              # Borrower management
│   │   ├── loan-products/          # Loan product configuration
│   │   └── loan-applications/      # Application workflow
│   ├── shared/                     # Shared utilities
│   │   ├── constants/              # Enums and constants
│   │   ├── database/               # DB connection & associations
│   │   ├── middlewares/            # Auth, error handling
│   │   ├── types/                  # TypeScript type definitions
│   │   └── utils/                  # Helper functions
│   ├── app.ts                      # Express app configuration
│   └── server.ts                   # Server entry point
├── .env.example                    # Environment variables template
├── package.json
├── tsconfig.json
└── nodemon.json
```

## 🛠️ Tech Stack

-   **Runtime:** Node.js + TypeScript
-   **Framework:** Express.js
-   **ORM:** Sequelize
-   **Database:** MySQL
-   **Authentication:** JWT (jsonwebtoken)
-   **Validation:** express-validator
-   **Password Hashing:** bcrypt
-   **Development:** nodemon, ts-node

## 🚀 Getting Started

### Prerequisites

-   Node.js (v16+)
-   MySQL (v8+)
-   npm or yarn

### Installation

1. Install dependencies:

```bash
cd backend
npm install
```

2. Setup environment variables:

```bash
cp .env.example .env
# Edit .env with your database credentials
```

3. Create MySQL database:

```sql
CREATE DATABASE microloan_db;
```

4. Run development server:

```bash
npm run dev
```

The server will start on `http://localhost:9005`

### Build for Production

```bash
npm run build
npm start
```

## 🔑 Environment Variables

```env
NODE_ENV=development
PORT=9005

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=microloan_db
DB_USER=root
DB_PASSWORD=

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
```

## 🗄️ Database Models

### Users

-   UUID primary key
-   Email (unique), password (hashed)
-   Role (enum: ADMIN, LOAN_OFFICER, etc.)
-   Timestamps

### Borrowers

-   UUID primary key
-   Personal info (name, phone, nationalId)
-   KYC fields (address, employment, income)
-   Risk score (0-100)
-   Status (active, defaulted, blacklisted)
-   Optional link to User account

### Loan Products

-   UUID primary key
-   Amount range (min/max)
-   Interest rate and type (flat/reducing)
-   Tenure range
-   Repayment frequency
-   Penalty and processing fees

### Loan Applications

-   UUID primary key
-   Links to Borrower and Loan Product
-   Requested amount and tenure
-   Status workflow
-   Review information

## 🔐 Authorization Matrix

| Endpoint             | ADMIN | LOAN_OFFICER | FINANCE_OFFICER | BORROWER | AUDITOR |
| -------------------- | ----- | ------------ | --------------- | -------- | ------- |
| Auth endpoints       | ✅    | ✅           | ✅              | ✅       | ✅      |
| Create borrower      | ✅    | ✅           | ❌              | ❌       | ❌      |
| View borrowers       | ✅    | ✅           | ✅              | ❌       | ❌      |
| Manage loan products | ✅    | ❌           | ❌              | ❌       | ❌      |
| Create application   | ✅    | ✅           | ❌              | ❌       | ❌      |
| Review application   | ✅    | ✅           | ❌              | ❌       | ❌      |

## 📝 API Response Format

### Success Response

```json
{
    "success": true,
    "message": "Operation successful",
    "data": {
        /* response data */
    }
}
```

### Error Response

```json
{
    "success": false,
    "message": "Error message",
    "errors": [
        /* validation errors if applicable */
    ]
}
```

## 🔄 Next Steps (Remaining Modules)

-   [ ] **Loan & Disbursement Module** - Create loans from approved applications
-   [ ] **Repayment Schedule Engine** - Generate installment schedules
-   [ ] **Repayments Module** - Record and allocate payments
-   [ ] **Penalties & Defaults Module** - Handle overdue loans
-   [ ] **Accounting & Ledger Module** - Financial tracking
-   [ ] **Reporting Module** - Analytics and reports
-   [ ] **Notifications Module** - Email/SMS alerts
-   [ ] **Audit Logging Module** - Track all actions

## 🧪 Testing

Example using curl:

### Register User

```bash
curl -X POST http://localhost:9005/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123",
    "firstName": "Admin",
    "lastName": "User",
    "role": "ADMIN"
  }'
```

### Login

```bash
curl -X POST http://localhost:9005/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

### Create Borrower (with token)

```bash
curl -X POST http://localhost:9005/api/v1/borrowers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+254712345678",
    "nationalId": "12345678",
    "monthlyIncome": 50000
  }'
```

## 📚 Key Features Implemented

✅ **Strong TypeScript Typing** - Interfaces for all models and DTOs  
✅ **Clean Architecture** - Controller → Service → Model pattern  
✅ **Error Handling** - Centralized error handler with custom errors  
✅ **Validation** - Request validation using express-validator  
✅ **Security** - JWT authentication, password hashing, role-based access  
✅ **Database Relations** - Proper Sequelize associations  
✅ **Pagination** - All list endpoints support pagination  
✅ **Status Management** - Proper state machines for applications  
✅ **Business Logic** - Risk scoring, validation rules, workflow enforcement

## 🎯 Production Readiness

-   ✅ Environment-based configuration
-   ✅ Structured error responses
-   ✅ SQL injection protection (Sequelize parameterization)
-   ✅ Password security (bcrypt)
-   ✅ Token-based authentication
-   ✅ Input validation
-   ✅ Database connection pooling
-   ✅ Proper TypeScript types
-   ⚠️ TODO: Rate limiting
-   ⚠️ TODO: Request logging
-   ⚠️ TODO: API documentation (Swagger)
-   ⚠️ TODO: Unit tests

---

**Status:** Phase 1 Complete (4/14 modules) 🚀  
**Next:** Module 5 - Loan & Disbursement
