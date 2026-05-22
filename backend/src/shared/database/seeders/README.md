# Database Seeders

This directory contains database seeder scripts for populating the database with test data.

## Available Seeders

### Loan Application Seeder
Seeds 15 loan applications with realistic data including:
- Random borrowers from existing borrower pool
- Random loan products from active products
- Various application statuses (draft, submitted, approved, rejected)
- Realistic purposes and amounts
- Review notes and reviewer information for processed applications

## Running Seeders

### Prerequisites
Before running seeders, ensure you have:
1. Created borrowers in the database
2. Created active loan products
3. At least one LOAN_OFFICER user (for review data)

### Commands

Run specific seeder:
```bash
npm run seed:loan-apps
```

Run all seeders:
```bash
npm run seed
```

### Development Mode
If running in development with ts-node:
```bash
npx ts-node src/shared/database/seeders/loanApplicationSeeder.ts
```

## Seeder Details

### Loan Application Seeder

**File**: `loanApplicationSeeder.ts`

**Creates**: 15 loan applications

**Status Distribution**:
- 20% Draft
- 30% Submitted
- 30% Approved
- 20% Rejected

**Features**:
- Validates borrowers exist before seeding
- Validates loan products exist before seeding
- Prevents duplicate seeding
- Randomizes amounts within product limits
- Randomizes tenure within product constraints
- Assigns reviewers to processed applications
- Adds realistic review notes
- Creates applications dated within last 30 days
- Reviews dated within last 7 days

**Loan Purposes Included**:
- Business expansion
- Purchase inventory
- Equipment purchase
- Working capital
- Emergency expenses
- Education fees
- Medical expenses
- Home renovation
- Agricultural investment
- Vehicle purchase
- Debt consolidation
- Wedding expenses
- Shop rent payment
- Marketing campaign
- Technology upgrade

## Adding New Seeders

1. Create a new seeder file in this directory
2. Export an async function that performs the seeding
3. Add error handling and logging
4. Check for existing data to prevent duplicates
5. Add the seeder to `index.ts`
6. Add npm script in `package.json`

Example structure:
```typescript
export const seedYourData = async () => {
    try {
        console.log("Starting your data seeding...");
        
        // Check if data exists
        const existingCount = await YourModel.count();
        if (existingCount > 0) {
            console.log("Data already exists. Skipping.");
            return;
        }
        
        // Create your data
        const data = [...];
        await YourModel.bulkCreate(data);
        
        console.log(`Successfully seeded ${data.length} records!`);
    } catch (error) {
        console.error("Error seeding:", error);
        throw error;
    }
};
```

## Notes

- Seeders are idempotent - they check for existing data before inserting
- All seeders log their progress and results
- Seeders use bulkCreate for better performance
- Random data is weighted to create realistic distributions
- Foreign key relationships are validated before insertion
