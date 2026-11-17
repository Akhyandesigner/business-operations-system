# AGENTS.md
# Business Operations Management System

## 1. Project Overview

This project is a Business Operations Management System for a brick manufacturing and building materials business.

The system provides centralized management of:

- Brick manufacturing and production.
- Sales of bricks and building materials.
- Inventory and warehouse operations.
- Purchases and supplier management.
- Customers and payments.
- Operational expenses.
- Fuel and electricity consumption.
- Employee management.
- Approval workflows.
- Reporting schedules and management reports.
- Business analytics and operational financial tracking.

The system consists of:

1. A web application.
2. A dedicated Android application.
3. A centralized backend and PostgreSQL database.

Both applications must use the same business rules, backend services and centralized business data.

## 2. Development Principles

All development must follow these principles:

- Build incrementally, one verified step at a time.
- Prioritize correctness, security, maintainability and usability.
- Avoid unnecessary complexity.
- Use reusable components and shared business logic.
- Do not duplicate business rules across applications.
- Never introduce breaking changes without examining their impact.
- Preserve existing working functionality.
- Do not invent business requirements when clarification is necessary.
- Explain significant architectural decisions.
- Test important functionality before declaring it complete.

Do not implement an entire application in one uncontrolled operation.

## 3. Technology Stack

### Web Application
- Next.js
- React
- TypeScript
- App Router
- Tailwind CSS

### Mobile Application
- React Native
- Expo
- TypeScript
- SQLite for offline data storage

### Backend
- Supabase
- PostgreSQL
- Supabase Authentication
- Supabase Realtime
- Supabase Storage
- Supabase Edge Functions where appropriate

### Development Tools
- Node.js
- npm
- npm Workspaces
- Turborepo
- Git and GitHub

### Testing
- Vitest
- Playwright
- Appropriate React Native testing tools

Important: Use npm consistently. Do not introduce pnpm or Yarn commands, lockfiles or workspace configuration.

## 4. Repository Architecture

The project uses a monorepo architecture.

Expected structure:

```text
business-operations-system/
├── AGENTS.md
├── apps/
│   ├── web/
│   └── mobile/
├── packages/
│   ├── shared/
│   └── api/
├── supabase/
│   ├── migrations/
│   ├── functions/
│   ├── tests/
│   └── seed.sql
├── docs/
├── tests/
├── package.json
├── package-lock.json
├── turbo.json
└── .gitignore
```

### Web application structure

Use the Next.js App Router and feature-based organization.

```text
apps/web/
├── public/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   ├── api/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   └── forms/
│   ├── features/
│   ├── hooks/
│   ├── lib/
│   │   ├── supabase/
│   │   ├── auth/
│   │   └── utils/
│   └── types/
├── package.json
└── tsconfig.json
```

Create additional folders only when required.

## 5. Business Modules

The system must support the following modules:

1. Dashboard and business overview.
2. Brick production management.
3. Sales management.
4. Inventory management.
5. Purchases and suppliers.
6. Customer management.
7. Customer payments and balances.
8. Operational expenses.
9. Fuel and electricity monitoring.
10. Employee management.
11. Approval management.
12. Reporting schedules and calendar.
13. Business analytics.
14. Notifications and audit history.
15. Financial management foundation.

Do not implement full accounting in the initial release. However, preserve the architecture for future accounting functionality.

## 6. Business Rules

### Inventory

- Inventory balances must be based on recorded stock movements.
- Purchases increase stock only after the required receipt and acceptance process.
- Production consumes raw materials and creates finished products.
- Posted sales reduce available inventory.
- Pending transactions must not change official inventory balances.
- Rejected transactions must not affect inventory.
- Posted transactions must not be silently deleted or overwritten.
- Corrections must use reversals or adjustments.
- Prevent duplicate stock movements.

Maintain a clear distinction between manufacturing raw materials and trading products.

### Production

Record:

- Production batch reference.
- Production date.
- Product type.
- Quantity produced.
- Raw materials consumed.
- Labour and operational resources.
- Production status.
- Responsible employee.
- Approval status.
- Production cost.

### Sales

Support:

- Bricks.
- Cement.
- Steel bars.
- Aggregates.
- Other configurable building materials.

Sales must validate available stock, pricing permissions and approval requirements.

### Financial Operations

Initially track:

- Revenue.
- Payments.
- Customer balances.
- Purchases.
- Supplier balances.
- Operational expenses.
- Production costs.
- Utility expenses.
- Inventory valuation.

Currency: TZS.

Timezone: Africa/Dar_es_Salaam.

## 7. Authentication and Permissions

Support the following user categories:

- Administrator.
- Manager.
- Employee.

Implement role-based and permission-based access control.

Important requirements:

- Enforce authorization on the server.
- Use PostgreSQL Row Level Security.
- Never rely exclusively on frontend permission checks.
- Record important user actions.
- Prevent unauthorized approvals.
- Generally prevent users from approving their own submissions unless an explicit exceptional policy allows it.

## 8. Approval Engine

Implement a configurable approval system.

Support:

- Automatic acceptance.
- Single-stage approval.
- Multiple approval stages.
- Financial thresholds.
- Quantity thresholds.
- Activity-specific approval rules.
- Role-based approvers.
- Rejection and correction.
- Resubmission.
- Approval history.

Approval decisions must be enforced server-side.

Suggested workflow:

DRAFT → SUBMITTED → PENDING_APPROVAL → APPROVED → POSTED

Automatic workflow:

DRAFT → SUBMITTED → AUTO_ACCEPTED → POSTED

Rejected transactions must never create official inventory or financial movements.

## 9. Reporting Engine

Reporting schedules must be configurable by:

- Employee role.
- Individual employee.
- Business activity.

Support:

- Daily reporting.
- Weekly reporting.
- Monthly reporting.
- Quarterly reporting.
- Custom recurring schedules.
- One-time reporting.
- Per-transaction reporting.

Track:

- Expected reports.
- Submitted reports.
- Late reports.
- Missing reports.
- Pending reviews.
- Approved reports.
- Rejected reports.

Reporting obligations must remain separate from the transactions they summarize.

## 10. Offline Android Support

The Android application must support offline data entry.

Requirements:

- Local SQLite storage.
- Unique client-generated UUIDs.
- Device identification.
- Synchronization queue.
- Retry mechanisms.
- Duplicate prevention.
- Conflict detection.
- Server-side validation.
- Visible synchronization status.

Never allow an old offline record to overwrite a newer approved financial or inventory transaction.

The server must determine official approval and posting status.

## 11. Security Requirements

Security is mandatory.

- Use secure authentication.
- Apply PostgreSQL Row Level Security.
- Validate all input on the server.
- Protect sensitive environment variables.
- Never expose service-role keys in frontend code.
- Use HTTPS in deployed environments.
- Audit sensitive operations.
- Prevent unauthorized access to business records.
- Apply appropriate rate limiting.
- Protect file uploads.
- Avoid storing passwords or unnecessary sensitive information.

Never trust client-side calculations for financial transactions, approvals or inventory posting.

## 12. Code Quality

Use TypeScript throughout the project.

Standards:

- Prefer strict TypeScript.
- Avoid unnecessary `any`.
- Use descriptive variable and function names.
- Keep components focused and reusable.
- Separate UI components from business logic.
- Validate inputs with appropriate schemas.
- Handle loading, empty, error and success states.
- Avoid duplicated code.
- Keep database operations and authorization in trusted server-side layers.

Do not put large business calculations directly inside React components.

## 13. Database Standards

Use PostgreSQL with Supabase.

- Use UUID primary keys.
- Use foreign keys and appropriate constraints.
- Use fixed-precision numeric types for monetary values.
- Include timestamps.
- Record relevant creators and modifiers.
- Use database migrations for schema changes.
- Maintain audit history.
- Use transactions for important multi-step operations.
- Avoid destructive changes to historical business data.

Never manually modify production database schemas without migrations.

## 14. User Interface Standards

The interface must be:

- Professional.
- Modern.
- Responsive.
- Accessible.
- Consistent across modules.
- Easy for employees and managers to understand.
- Suitable for desktop, tablet and mobile browsers.

Prioritize clear navigation, readable tables, useful dashboards, forms and meaningful status indicators.

Do not introduce decorative complexity that interferes with daily business operations.

## 15. Development Workflow

Before implementing a task:

1. Inspect the relevant existing files.
2. Read the applicable documentation.
3. Understand existing dependencies.
4. Identify affected modules.
5. Explain the proposed changes.
6. Implement only the agreed scope.
7. Run relevant tests and checks.
8. Report modified files and results.

Do not overwrite existing project configuration without examining it first.

Do not install unnecessary dependencies.

Do not create placeholder functionality that appears operational but does not actually work.

## 16. Git Standards

Use descriptive commit messages.

Examples:

- `chore: initialize project structure`
- `feat: add production dashboard`
- `feat: implement inventory management`
- `fix: prevent duplicate stock movements`
- `security: enforce approval permissions`
- `test: add production calculation tests`

Do not commit:

- `.env` files.
- API secrets.
- Database credentials.
- Private keys.
- Local build artifacts.
- Unnecessary generated files.

## 17. Project Completion Criteria

A feature is not complete merely because its interface exists.

Before declaring a feature complete, verify:

- Its functionality works.
- Its inputs are validated.
- Its permissions are enforced.
- Its data is persisted correctly.
- Its error states are handled.
- Its audit requirements are satisfied.
- Its tests pass.
- Its web and mobile integration requirements are considered.

## 18. Current Development Priority

Build in this order:

1. Repository and development infrastructure.
2. Database architecture and security.
3. Authentication and user permissions.
4. Shared business services.
5. Production and inventory.
6. Sales, purchases and customers.
7. Expenses