# Finance Backend Prototype

NestJS + TypeORM + MySQL backend for the Banking and Finance Management System from the laboratory activities.

## Technology stack

- NestJS and Express
- TypeORM
- MySQL 8+
- JWT authentication with Passport
- bcryptjs password hashing
- class-validator input validation
- Swagger/OpenAPI at `/api/docs`
- Postman collection in `postman/finance-backend.postman_collection.json`

## Modules

- Authentication and protected routes
- Customers CRUD
- Bank accounts CRUD
- Transactions and balance updates
- Notifications
- Bank staff administration

The application exposes more than the required twenty REST endpoints. All API routes use the versioned prefix `/api/v1`.

## Local setup

1. Create a MySQL database and application user.
2. Copy `.env.example` to `.env` and set local values.
3. Import `database/finance_schema.sql` into MySQL.
4. Install packages with `npm install`.
5. Run `npm run seed` to create development records. Set `SEED_PASSWORD` to a local password before running it.
6. Start the API with `npm run start:dev`.
7. Open Swagger at `http://localhost:3000/api/docs`.

For a disposable local database only, `DB_SYNCHRONIZE=true` can be used. Keep it `false` for a real deployment and use a migration/schema workflow.

## Example login

```http
POST http://localhost:3000/api/v1/auth/login
Content-Type: application/json

{
  "username": "demo.customer",
  "password": "the-password-used-during-seeding"
}
```

Copy the returned `accessToken` into the Postman `accessToken` variable. The seed also creates `demo.staff` and `demo.admin` with the same locally supplied seed password. Never commit `.env`, passwords, tokens, or database credentials.

## Layer walkthrough

`POST /api/v1/customers` enters `CustomersController`, is validated by `CreateCustomerDto`, is processed by `CustomersService`, and is persisted through the TypeORM `Customer` repository. The service returns the saved entity to the controller, which sends the HTTP response. Protected operations add `JwtAuthGuard` and `RolesGuard` before the controller method.

## Required submission links

The GitHub repository URL and video URL are intentionally left as placeholders in the project documentation because those links must belong to the student’s own accounts.
