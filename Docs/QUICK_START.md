# Quick Start Guide - Testing the Backend

## 🚀 Setup Steps

### 1. Database Setup

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE microloan_db;
exit;
```

### 2. Environment Configuration

```bash
cd backend

# Copy example env file
cp .env.example .env

# Edit .env file with your credentials
# Minimum required:
# DB_NAME=microloan_db
# DB_USER=root
# DB_PASSWORD=your_password
# JWT_SECRET=your-secret-key
# JWT_REFRESH_SECRET=your-refresh-secret-key
```

### 3. Start Server

```bash
# Install dependencies (already done)
npm install

# Start development server
npm run dev
```

You should see:

```
✅ Database connection established successfully
✅ Model associations established
✅ Database synchronized
🚀 Server running on port 9005
```

---

## 🧪 Testing with cURL

### Step 1: Register an Admin User

```bash
curl -X POST http://localhost:9005/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@microloan.com",
    "password": "Admin@123",
    "firstName": "System",
    "lastName": "Administrator",
    "role": "ADMIN",
    "phone": "+254712345678"
  }'
```

**Expected Response:**

```json
{
    "success": true,
    "message": "User registered successfully",
    "data": {
        "user": {
            "id": "uuid-here",
            "email": "admin@microloan.com",
            "firstName": "System",
            "lastName": "Administrator",
            "role": "ADMIN"
        },
        "accessToken": "eyJhbGc...",
        "refreshToken": "eyJhbGc..."
    }
}
```

**Save the accessToken for next requests!**

---

### Step 2: Register a Loan Officer

```bash
curl -X POST http://localhost:9005/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "officer@microloan.com",
    "password": "Officer@123",
    "firstName": "John",
    "lastName": "Officer",
    "role": "LOAN_OFFICER"
  }'
```

---

### Step 3: Login

```bash
curl -X POST http://localhost:9005/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@microloan.com",
    "password": "Admin@123"
  }'
```

---

### Step 4: Create a Loan Product (Admin only)

```bash
# Replace YOUR_ACCESS_TOKEN with token from login
curl -X POST http://localhost:9005/api/v1/loan-products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "Small Business Loan",
    "description": "Quick loans for small businesses",
    "minAmount": 10000,
    "maxAmount": 500000,
    "interestRate": 12.5,
    "interestType": "reducing",
    "tenureMin": 3,
    "tenureMax": 24,
    "repaymentFrequency": "monthly",
    "penaltyRate": 0.5,
    "processingFee": 2.0
  }'
```

---

### Step 5: Create a Borrower

```bash
curl -X POST http://localhost:9005/api/v1/borrowers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "firstName": "Jane",
    "lastName": "Doe",
    "email": "jane@example.com",
    "phone": "+254723456789",
    "nationalId": "12345678",
    "address": "123 Main Street, Nairobi",
    "employmentStatus": "Employed",
    "monthlyIncome": 75000
  }'
```

**Note the borrower ID from response!**

---

### Step 6: Create Loan Application

```bash
curl -X POST http://localhost:9005/api/v1/loan-applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "borrowerId": "BORROWER_UUID_HERE",
    "loanProductId": "PRODUCT_UUID_HERE",
    "requestedAmount": 100000,
    "tenure": 12,
    "purpose": "Business expansion"
  }'
```

**Note the application ID!**

---

### Step 7: Submit Application for Review

```bash
curl -X POST http://localhost:9005/api/v1/loan-applications/APPLICATION_UUID/submit \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### Step 8: Approve Application

```bash
curl -X POST http://localhost:9005/api/v1/loan-applications/APPLICATION_UUID/review \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "action": "approve",
    "reviewNotes": "Borrower has good credit history and stable income"
  }'
```

---

### Step 9: Get Statistics

```bash
# Borrower Statistics
curl http://localhost:9005/api/v1/borrowers/stats \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Application Statistics
curl http://localhost:9005/api/v1/loan-applications/stats \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 📊 Testing with Postman/Insomnia

### Collection Structure

1. **Auth**

    - POST Register
    - POST Login
    - POST Refresh Token
    - GET Profile
    - PUT Update Profile

2. **Borrowers**

    - POST Create Borrower
    - GET List Borrowers
    - GET Borrower by ID
    - PUT Update Borrower
    - DELETE Blacklist Borrower
    - GET Borrower Stats

3. **Loan Products**

    - POST Create Product (Admin)
    - GET List Products
    - GET Product by ID
    - PUT Update Product (Admin)
    - DELETE Deactivate Product (Admin)

4. **Loan Applications**
    - POST Create Application
    - POST Submit Application
    - POST Review Application
    - GET List Applications
    - GET Application by ID
    - GET Application Stats

### Environment Variables in Postman

```
baseUrl: http://localhost:9005/api/v1
accessToken: (set after login)
```

---

## 🔍 Common Test Scenarios

### Scenario 1: Complete Loan Application Flow

1. Register admin & loan officer
2. Login as admin
3. Create loan product
4. Create borrower
5. Login as loan officer
6. Create application
7. Submit application
8. Review and approve

### Scenario 2: Validation Testing

Try these to test validations:

-   Register with invalid email
-   Create borrower with duplicate nationalId
-   Create application with amount outside product range
-   Approve application that's not submitted
-   Create application for blacklisted borrower

### Scenario 3: Authorization Testing

-   Try creating loan product as LOAN_OFFICER (should fail)
-   Try accessing borrowers without token (should fail)
-   Try reviewing application as BORROWER role (should fail)

---

## 🐛 Troubleshooting

### Database Connection Error

```
❌ Unable to connect to database
```

**Fix:** Check MySQL is running and credentials in `.env` are correct

### Token Expired Error

```json
{
    "success": false,
    "message": "Token expired"
}
```

**Fix:** Login again to get new token, or use refresh token endpoint

### Validation Errors

```json
{
  "success": false,
  "message": "Validation error message",
  "errors": [...]
}
```

**Fix:** Check the error details and adjust your request body

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::9005
```

**Fix:** Kill process on port 9005 or change PORT in `.env`

---

## 📝 Sample Data Sets

### Create Multiple Borrowers

```bash
# High risk borrower (low income)
curl -X POST http://localhost:9005/api/v1/borrowers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "firstName": "Low",
    "lastName": "Income",
    "phone": "+254711111111",
    "nationalId": "11111111",
    "monthlyIncome": 15000
  }'

# Medium risk borrower
curl -X POST http://localhost:9005/api/v1/borrowers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "firstName": "Medium",
    "lastName": "Income",
    "phone": "+254722222222",
    "nationalId": "22222222",
    "monthlyIncome": 40000
  }'

# Low risk borrower (high income)
curl -X POST http://localhost:9005/api/v1/borrowers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "firstName": "High",
    "lastName": "Income",
    "phone": "+254733333333",
    "nationalId": "33333333",
    "monthlyIncome": 150000
  }'
```

### Create Multiple Loan Products

```bash
# Micro loan
curl -X POST http://localhost:9005/api/v1/loan-products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Micro Loan",
    "minAmount": 5000,
    "maxAmount": 50000,
    "interestRate": 15,
    "interestType": "flat",
    "tenureMin": 1,
    "tenureMax": 6,
    "repaymentFrequency": "weekly"
  }'

# Business loan
curl -X POST http://localhost:9005/api/v1/loan-products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Business Expansion Loan",
    "minAmount": 100000,
    "maxAmount": 2000000,
    "interestRate": 10,
    "interestType": "reducing",
    "tenureMin": 12,
    "tenureMax": 48,
    "repaymentFrequency": "monthly"
  }'
```

---

## ✅ Success Checklist

-   [ ] Database created and connected
-   [ ] Server starts without errors
-   [ ] Can register users with different roles
-   [ ] Can login and receive tokens
-   [ ] Can create loan products (as admin)
-   [ ] Can create borrowers
-   [ ] Can create loan applications
-   [ ] Can submit and review applications
-   [ ] Authorization works (role-based access)
-   [ ] Validation works (try invalid data)
-   [ ] Statistics endpoints return data

---

## 🎯 Next: Test the Complete Workflow

Once everything works, try this end-to-end flow:

1. ✅ Register admin and loan officer
2. ✅ Create 3 loan products (micro, small, large)
3. ✅ Create 5 borrowers with varying incomes
4. ✅ Create 10 loan applications
5. ✅ Submit all applications
6. ✅ Approve 7, reject 3
7. ✅ Check statistics

This will verify your system is ready for the next modules! 🚀
