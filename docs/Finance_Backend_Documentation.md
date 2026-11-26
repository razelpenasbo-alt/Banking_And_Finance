# Banking and Finance Management System

## Final Project Documentation

**Course:** ITEC 116 — IT Elective 4 (Systems Integration and Architecture 2)  
**Project type:** Individual backend prototype  
**Student:** Razel M. Penasbo  
**Backend:** Finance / Banking and Finance Management System  
**Date:** November 26, 2026

### Required submission links

| Link | Value |
|---|---|
| GitHub repository | **To be replaced with the student’s own GitHub URL** |
| Video walkthrough | **To be replaced with the student’s own shareable video URL** |

This documentation describes the actual implementation in the `finance-backend` folder. The GitHub and video values are intentionally placeholders because those accounts and links must belong to the student.

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Analysis](#2-system-analysis)
3. [System Architecture](#3-system-architecture)
4. [Database Design](#4-database-design)
5. [REST API Design](#5-rest-api-design)
6. [Authentication and Security](#6-authentication-and-security)
7. [Backend Implementation](#7-backend-implementation)
8. [API Testing and Validation](#8-api-testing-and-validation)
9. [Conclusion](#9-conclusion)
10. [References](#10-references)
11. [Appendix](#11-appendix)

## 1. Project Overview

The Banking and Finance Management System is a web/mobile-ready backend that lets customers and bank personnel manage customer profiles, bank accounts, financial transactions, and notifications. The system carries forward the Finance system selected in Laboratory Activity 03 and the relational design from Laboratory Activity 04. The REST API and security choices follow Laboratories 05 and 06.

### Objectives

- Provide a working RESTful backend for the Finance information system.
- Persist normalized banking data in MySQL through TypeORM entities.
- Secure login and protected routes using JWT and password hashing.
- Enforce role-based access control and customer ownership checks.
- Support at least two CRUD-style functional modules; this implementation provides Customers, Bank Accounts, and Staff administration, plus Transactions and Notifications.
- Provide a Postman collection, SQL schema, Swagger documentation, and a technical project record.

### Intended users

| User | Main responsibilities |
|---|---|
| Customer | View own profile, accounts, balances, transactions, and notifications; create transactions on owned active accounts. |
| Staff | Support customers, create/update bank accounts, inspect authorized transactions, and maintain bank operations. |
| Admin | Manage staff, customer/account administration, user access, and privileged operational actions. |

### Major features

- JWT login, refresh, logout, and current-user endpoints.
- Customer registration and protected customer CRUD.
- Bank account creation, balance viewing, status changes, and closure checks.
- Deposit, withdrawal, and transfer transaction processing in a database transaction.
- Customer notification listing and read/unread updates.
- Staff administration restricted to Admin users.
- Input validation, Swagger/OpenAPI, SQL schema export, and Postman collection.

## 2. System Analysis

### Existing problem

Manual or disconnected banking records make it difficult for customers to view updated balances and for bank staff to keep customer, account, and transaction information consistent. The system addresses this by placing related records in one normalized database and exposing predictable REST endpoints to web or mobile clients.

### Functional requirements

1. A user can log in with a username and password.
2. The server returns a signed JWT only after password verification and active-account checks.
3. Protected endpoints reject missing or invalid tokens.
4. Customers can be created, retrieved, updated, and deactivated according to authorization rules.
5. Staff can open and update accounts.
6. Customers can create deposits, withdrawals, and transfers for owned active accounts.
7. The transaction service updates account balances atomically.
8. Admin users can manage staff records.
9. The API validates data types, lengths, dates, enums, amounts, and required relationships.
10. The API returns appropriate HTTP status codes and JSON error responses.

### Non-functional requirements

- **Security:** bcryptjs/Argon2-compatible password hashing, JWT authentication, RBAC, ownership checks, and no password-hash responses.
- **Maintainability:** NestJS modules separate controllers, services, DTOs, guards, and entities.
- **Integrity:** MySQL primary keys, foreign keys, unique constraints, checks, and transaction processing.
- **Interoperability:** Versioned JSON REST API, Swagger/OpenAPI, and Postman collection.
- **Usability:** Consistent routes, validation messages, and documented local setup.

### Scope and limitations

The prototype focuses on the backend and does not include a React frontend, real payment gateway, SMS provider, or production deployment. A real bank would add compliance controls, two-person approval for sensitive operations, external identity verification, reconciliation, fraud monitoring, and a formal migration pipeline.

## 3. System Architecture

### High-level architecture

```text
┌────────────────────┐
│ Web / Mobile Client│
└─────────┬──────────┘
          │ HTTPS + JSON + Bearer JWT
          ▼
┌─────────────────────────────┐
│ NestJS REST API              │
│ Controller → Guard → Service│
└─────────┬───────────────────┘
          │ TypeORM repositories
          ▼
┌─────────────────────────────┐
│ MySQL finance_db             │
│ customers, accounts, staff, │
│ users, transactions, notices│
└─────────────────────────────┘

External development tools: Swagger UI and Postman
```

### Request flow

1. The client sends an HTTP request to `/api/v1`.
2. NestJS routes the request to a controller.
3. The global `ValidationPipe` validates and transforms the request DTO.
4. `JwtAuthGuard` verifies a bearer token for protected routes.
5. `RolesGuard` checks the endpoint role metadata.
6. The service performs business rules such as customer ownership, active-account checks, and sufficient balance.
7. TypeORM maps the operation to MySQL entities and repositories.
8. The controller returns a JSON response and HTTP status code.

### Layer walkthrough for a customer create request

For `POST /api/v1/customers`, Postman sends JSON to `CustomersController.create`. `CreateCustomerDto` rejects missing or malformed fields before business code runs. `CustomersService.create` checks whether the email already exists, assigns `dateRegistered`, and calls the TypeORM customer repository. TypeORM converts the entity into an `INSERT` statement for MySQL. The saved customer flows back through the service and controller as a `201 Created` response.

## 4. Database Design

### Entities and relationships

```text
Customer 1 ───────────< BankAccount 1 ───────────< Transaction
   │                         │                         │
   │                         └──── related account ───┘
   │
   ├──────────────< Notification >────────────── 0..1 Transaction
   │
   └────────────── 0..1 UserAccount

BankStaff 1 ────────── 0..1 UserAccount
```

### Tables

| Table | Primary key | Important fields | Relationships |
|---|---|---|---|
| `customers` | `customer_id` | name, email, phone, address, date registered | One customer owns many bank accounts and notifications; optional login account. |
| `bank_accounts` | `account_id` | customer, account number, type, balance, status, date opened | Many-to-one customer; one-to-many transactions. |
| `bank_staff` | `staff_id` | name, email, position, hire date | Optional one-to-one login account. |
| `user_accounts` | `user_account_id` | customer/staff link, username, password hash, role, status | Links a login identity to exactly one customer or staff record. |
| `transactions` | `transaction_id` | account, related account, type, amount, date, status | Belongs to an account and optionally references a transfer target account. |
| `notifications` | `notification_id` | customer, transaction, message, type, sent date, read flag | Belongs to a customer and may reference a transaction. |

### Integrity and normalization

Every table has a surrogate primary key. Foreign keys preserve relationships, while unique constraints protect customer emails, staff emails, usernames, account numbers, and one-to-one login links. Financial values use `DECIMAL(15,2)` instead of floating-point storage. Transaction balance changes are executed inside a TypeORM database transaction. The design separates customers, accounts, users, and transactions so that names, credentials, and financial events are not duplicated across rows.

The complete MySQL DDL is in `database/finance_schema.sql`. TypeORM entities in `src/entities` mirror the same columns and relationships.

## 5. REST API Design

### Base path and conventions

The base path is `/api/v1`. Collections use plural nouns, identifiers use path parameters, filters use query parameters, and JSON uses camelCase. Protected routes require `Authorization: Bearer <accessToken>`.

### Endpoint inventory

| # | Method | Endpoint | Access | Purpose |
|---:|---|---|---|---|
| 1 | GET | `/health` | Public | Service health check. |
| 2 | POST | `/auth/login` | Public | Verify credentials and issue tokens. |
| 3 | POST | `/auth/refresh` | Public with refresh token | Rotate access/refresh tokens. |
| 4 | GET | `/auth/me` | Authenticated | Return safe current-user data. |
| 5 | POST | `/auth/logout` | Authenticated | End the current client session. |
| 6 | GET | `/customers` | Staff/Admin | Paginated customer list. |
| 7 | POST | `/customers` | Public | Register a customer. |
| 8 | GET | `/customers/{customerId}` | Owner/Staff/Admin | Retrieve a customer. |
| 9 | PATCH | `/customers/{customerId}` | Owner/Staff/Admin | Update customer fields. |
| 10 | DELETE | `/customers/{customerId}` | Admin | Soft-delete a customer. |
| 11 | GET | `/accounts` | Customer/Staff/Admin | List authorized accounts. |
| 12 | POST | `/accounts` | Staff/Admin | Open an account. |
| 13 | GET | `/accounts/{accountId}` | Owner/Staff/Admin | Retrieve an account. |
| 14 | PATCH | `/accounts/{accountId}` | Staff/Admin | Update account type/status. |
| 15 | DELETE | `/accounts/{accountId}` | Admin | Close an account after zero-balance check. |
| 16 | GET | `/transactions` | Customer/Staff/Admin | List authorized transactions. |
| 17 | POST | `/transactions` | Customer/Staff/Admin | Create deposit, withdrawal, or transfer. |
| 18 | GET | `/transactions/{transactionId}` | Owner/Staff/Admin | Retrieve one transaction. |
| 19 | DELETE | `/transactions/{transactionId}` | Admin | Remove a prototype transaction record. |
| 20 | GET | `/notifications` | Customer/Admin | List notifications. |
| 21 | PATCH | `/notifications/{notificationId}/read` | Owner/Admin | Change read status. |
| 22 | GET | `/staff` | Admin | List staff. |
| 23 | POST | `/staff` | Admin | Create staff record. |
| 24 | GET | `/staff/{staffId}` | Admin | Retrieve staff. |
| 25 | PATCH | `/staff/{staffId}` | Admin | Update staff. |
| 26 | DELETE | `/staff/{staffId}` | Admin | Soft-delete staff. |

The project exceeds the required twenty endpoints and includes `GET`, `POST`, `PATCH`, and `DELETE` methods.

### Example requests and responses

#### Login

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "username": "demo.customer",
  "password": "local-development-password"
}
```

```json
{
  "tokenType": "Bearer",
  "accessToken": "<signed-jwt>",
  "refreshToken": "<signed-refresh-jwt>",
  "expiresIn": "15m",
  "user": {
    "userAccountId": 1,
    "customerId": 1,
    "staffId": null,
    "username": "demo.customer",
    "role": "Customer"
  }
}
```

#### Create transaction

```http
POST /api/v1/transactions
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "accountId": 1,
  "transactionType": "Deposit",
  "amount": 500.00,
  "description": "Initial deposit"
}
```

The server generates `transactionId`, `transactionDate`, and `transactionStatus`, updates the account balance, and returns `201 Created`.

### Status codes

- `200 OK` — successful read or update.
- `201 Created` — successful customer, account, staff, or transaction creation.
- `204 No Content` — successful logout or delete operation.
- `400 Bad Request` — invalid body, type, range, or format.
- `401 Unauthorized` — missing, invalid, or expired identity.
- `403 Forbidden` — authenticated user lacks role or ownership permission.
- `404 Not Found` — requested record does not exist.
- `409 Conflict` — duplicate email/account number, insufficient balance, or business-rule conflict.

## 6. Authentication and Security

### Login flow

1. The user sends a username and password over HTTPS.
2. The API finds the `UserAccount` by username.
3. bcryptjs compares the submitted password with the stored `passwordHash`.
4. The API checks `accountStatus`.
5. A signed access JWT and refresh JWT are returned.
6. The client sends the access JWT in the bearer header for protected requests.
7. `JwtAuthGuard` verifies signature and expiration; `RolesGuard` checks role metadata.
8. Services perform ownership and business checks before database access.

### JWT claims

The access token contains `sub`, `username`, `role`, `customerId`, `staffId`, issue time, and expiration time. It does not contain passwords, password hashes, account balances, or other unnecessary sensitive data.

### Security controls

- Passwords are never stored in plain text; the seed script hashes the local seed password with bcryptjs.
- DTO validation uses `class-validator`, with whitelist and forbidden-property rejection enabled globally.
- JWT guards protect authenticated routes.
- Role-based access control restricts Staff and Admin operations.
- Customer ownership checks prevent insecure direct object reference attacks.
- Account balances are changed within a database transaction.
- Database credentials and JWT secrets are loaded from `.env`, which is excluded by `.gitignore`.
- Swagger and Postman examples do not contain real credentials.
- Sensitive fields such as `passwordHash` are excluded from normal entity selection and responses.

## 7. Backend Implementation

### Project structure

```text
finance-backend/
├── database/finance_schema.sql
├── postman/finance-backend.postman_collection.json
├── src/
│   ├── auth/                 # login, JWT strategy, refresh
│   ├── accounts/             # bank account CRUD
│   ├── customers/            # customer CRUD
│   ├── database/             # entity list and seed script
│   ├── entities/             # six TypeORM entities
│   ├── notifications/        # notification read status
│   ├── staff/                # admin staff CRUD
│   ├── transactions/         # financial transaction processing
│   ├── app.module.ts
│   └── main.ts
├── .env.example
├── .gitignore
├── nest-cli.json
├── package.json
└── README.md
```

### Controller-service-repository pattern

Controllers define routes and HTTP-level concerns. DTOs validate request data. Guards run before protected controller methods. Services contain authorization and business rules. TypeORM repositories map services to MySQL tables. This keeps HTTP details separate from balance calculations and persistence.

### Transaction processing

For a deposit, the service locks the logical operation inside a TypeORM transaction, loads the source account, verifies that it is active, adds the amount, saves the updated account, and saves the completed transaction. Withdrawals subtract only when sufficient balance exists. Transfers validate a different active related account, subtract from the source, add to the target, and save the transaction as one operation.

### Running the backend

```powershell
cd finance-backend
Copy-Item .env.example .env
# Edit .env with local MySQL values
npm install
mysql -u root -p < database/finance_schema.sql
$env:SEED_PASSWORD = 'choose-a-local-password'
npm run seed
npm run start:dev
```

Then open `http://localhost:3000/api/docs` or import the Postman collection.

## 8. API Testing and Validation

### Included testing assets

- `postman/finance-backend.postman_collection.json` contains health, authentication, customer, account, transaction, notification, and staff requests.
- `database/finance_schema.sql` creates the database and tables used by the entities.
- Swagger UI documents the running routes at `/api/docs`.

### Demonstration sequence

1. Start the backend with `npm run start:dev` and show a clean startup.
2. Run `POST /auth/login` and save the returned `accessToken`.
3. Run the customer CRUD sequence: `POST /customers`, `GET /customers/{id}`, `PATCH /customers/{id}`, then `DELETE /customers/{id}` using an Admin token for the final step.
4. Run `POST /transactions` and show the balance change through `GET /accounts/{accountId}`.
5. Remove the bearer token and repeat a protected request; confirm `401 Unauthorized`.
6. Show the matching records in MySQL/phpMyAdmin.
7. Explain the controller → service → repository → database flow using the actual project files.

### Validation performed in this workspace

- `npm run build` completed successfully after the source was created.
- The project contains 26 documented routes, exceeding the 20-endpoint requirement.
- The Postman collection is stored as JSON and uses environment/collection variables instead of credentials.
- Live MySQL integration requires a local MySQL service and the student’s own `.env` values; no real database password was added to the project.

## 9. Conclusion

The Finance backend converts the earlier system analysis, database design, REST API design, and security design into a working NestJS project structure. It uses TypeORM entities that match the normalized MySQL schema, JWT authentication, password hashing, input validation, role checks, ownership checks, and transactional balance updates. The application exposes more than twenty REST endpoints across authentication, customers, accounts, transactions, notifications, and staff administration. Swagger and Postman provide practical ways to inspect and test the API. The remaining submission-specific steps are to configure a local MySQL instance, create the student’s GitHub repository, record the narrated demonstration, and replace the documentation placeholders with the student’s actual links.

## 10. References

1. `09_Final_Project_Student_Copy.pdf` — ITEC 116 final project instructions.
2. `Penasbo_Activity3.pdf` — Banking and Finance system architecture reference.
3. `PenasboActivity4.pdf` — Banking and Finance database design and data dictionary reference.
4. `Laboratory_05_Completed.pdf` — REST API design reference for the Finance system.
5. `Laboratory_06_Completed.pdf` — Authentication and security design reference for the Finance system.
6. NestJS documentation: https://docs.nestjs.com/
7. TypeORM documentation: https://typeorm.io/
8. MySQL documentation: https://dev.mysql.com/doc/
9. JSON Web Token introduction: https://jwt.io/introduction/

## 11. Appendix

### A. Environment variables

See `.env.example` for the database, port, JWT secret, and token lifetime configuration. Replace every placeholder before running locally.

### B. Seed users

`npm run seed` creates `demo.customer`, `demo.staff`, and `demo.admin` using the password supplied through `SEED_PASSWORD`. The script hashes that password at runtime; it does not contain a hard-coded password.

### C. Submission checklist

- [x] NestJS source code and build configuration.
- [x] JWT login and protected routes.
- [x] Password hashing and input validation.
- [x] More than two functional CRUD modules.
- [x] More than twenty REST endpoints.
- [x] TypeORM entities for all Finance tables.
- [x] MySQL schema export.
- [x] Postman collection.
- [x] README with local setup instructions.
- [ ] Student’s GitHub repository URL.
- [ ] Student’s 5–10 minute narrated video URL.
- [ ] At least five meaningful Git commits in the student’s GitHub repository.

