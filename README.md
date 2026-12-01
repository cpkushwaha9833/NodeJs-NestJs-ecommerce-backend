# NestJS E-Commerce Backend API

A RESTful e-commerce backend API built with **NestJS**, **TypeScript**, **Prisma ORM** (PostgreSQL), **JWT authentication**, **Stripe payments**, and **Swagger/OpenAPI** documentation.

## Tech Stack

- **Framework:** NestJS v12 (`@nestjs/core`, `@nestjs/platform-express`)
- **Language:** TypeScript (ESM)
- **Database & ORM:** PostgreSQL with Prisma v7 (`@prisma/client`, `@prisma/adapter-pg`, `pg`)
- **Authentication & Security:** Passport JWT (`@nestjs/jwt`, `@nestjs/passport`, `passport-jwt`), `bcrypt`, `@nestjs/throttler`, role-based access control (`USER`, `ADMIN`)
- **Validation:** `class-validator`, `class-transformer` (global `ValidationPipe` with `whitelist`, `forbidNonWhitelisted`, and implicit type conversion)
- **Payments:** Stripe (`stripe`)
- **API Docs:** Swagger (`@nestjs/swagger`)
- **Testing & Tooling:** Vitest (`vitest`, `supertest`), Oxlint (`oxlint`), Prettier
- **Observability:** `@nestjs/observe`

## Features & Modules

- **Auth (`src/modules/auth`):** User registration, login, JWT access & refresh token rotation, and logout.
- **Users (`src/modules/users`):** Authenticated profile retrieval/update, password change, self-account deletion, and admin user management (`GET`, `GET :id`, `DELETE :id`).
- **Categories (`src/modules/category`):** Public listing (paginated/filtered) and lookup by ID or slug; admin creation, update, and deletion.
- **Products (`src/modules/products`):** Public paginated/filtered product catalog and lookup by ID; admin creation, update, stock adjustments, and deletion.
- **Carts (`src/modules/carts`):** Authenticated shopping cart management (get cart, add item, update item quantity, remove item, clear cart) with route-level throttling.
- **Orders (`src/modules/orders`):** Order creation with stock validation and inventory decrement, user order history/details/update/cancellation of `PENDING` orders, plus admin order management.
- **Payments (`src/modules/payments`):** Stripe PaymentIntent creation, payment confirmation, and payment lookup by payment ID or order ID.
- **Global Rate Limiting:** `ThrottlerModule` configured globally (`ttl: 60`, `limit: 10`) with custom `@StrictThrottle`, `@ModerateThrottle`, and `@RelaxedThrottle` decorators.

## Project Structure

```text
api/
├── prisma/
│   ├── migrations/             # Prisma database migrations
│   └── schema.prisma           # PostgreSQL data models & enums
├── src/
│   ├── common/
│   │   ├── decorators/         # @GetUser, @Roles, custom throttle decorators
│   │   ├── guards/             # JwtAuthGuard, RolesGuard
│   │   └── interfaces/         # RequestWithUser
│   ├── modules/
│   │   ├── auth/               # Auth controller, service, JWT & refresh strategies
│   │   ├── carts/              # Shopping cart management
│   │   ├── category/           # Product categories
│   │   ├── orders/             # Order placement & lifecycle
│   │   ├── payments/           # Stripe payment intents & confirmation
│   │   ├── products/           # Product catalog & stock management
│   │   └── users/              # User profiles & admin user operations
│   ├── prisma/                 # PrismaModule & PrismaService
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   └── main.ts                 # Bootstrap, global prefix, CORS, ValidationPipe, Swagger
├── test/
│   └── app.e2e-spec.ts         # End-to-end tests
├── prisma.config.ts            # Prisma CLI configuration
├── vitest.config.ts            # Unit test configuration
├── vitest.config.e2e.ts        # E2E test configuration
└── package.json
```

## Prerequisites

- **Node.js** (v20+ recommended, `@types/node` v24)
- **PostgreSQL** database instance
- **Stripe** account & secret key (for payment endpoints)

## Environment Variables

Create a `.env` file in the `api/` directory with the required configuration:

| Variable | Required | Description | Default |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma | — |
| `JWT_TOKEN` | Yes | Secret key used to sign/verify JWT access tokens | — |
| `JWT_EXPIRES_IN` | No | Access token expiration in seconds (`auth.module.ts`) | `900` |
| `JWT_REFRESH_SECRET` | Yes | Secret key used to verify refresh JWT tokens | — |
| `STRIPE_SECRET_KEY` | Yes | Stripe API secret key | — |
| `PORT` | No | HTTP server port | `3000` |
| `ALLOWED_ORIGINS` | No | Comma-separated list of allowed CORS origins | `http://localhost:3000` |
| `NODE_ENV` | No | Runtime environment (`development`, `production`, etc.) | — |
| `OBSERVE_APP_KEY` | No | NestJS Observe application key (optional) | — |
| `OBSERVE_APP_SECRET` | No | NestJS Observe application secret (optional) | — |

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Create `.env` in `api/` and set `DATABASE_URL`, `JWT_TOKEN`, `JWT_REFRESH_SECRET`, and `STRIPE_SECRET_KEY`.

3. **Generate Prisma client & run migrations**

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```

   For local development migrations:

   ```bash
   npx prisma migrate dev
   ```

4. **Start the server**

   ```bash
   # Watch mode (development)
   npm run dev

   # Standard start
   npm run start

   # Debug watch mode
   npm run start:debug

   # Production build & run
   npm run build
   npm run start:prod
   ```

The API listens on `http://localhost:3000` (or `PORT`) with the global prefix `/api/v1`.

## API Documentation (Swagger)

Swagger UI is available when the application is running at:

- **Swagger UI:** `http://localhost:3000/api/docs`

Swagger is configured with two bearer authentication schemes:
- `JWT-auth` — Access token (`Authorization: Bearer <accessToken>`)
- `JWT-refresh` — Refresh token (`Authorization: Bearer <refreshToken>`)

## API Endpoints Overview

All routes are prefixed with `/api/v1`.

### App
- `GET /api/v1` — Health/welcome message

### Auth (`/api/v1/auth`)
- `POST /auth/register` — Register a new user
- `POST /auth/login` — Authenticate and receive access & refresh tokens
- `POST /auth/refresh` — Generate new tokens using `JWT-refresh`
- `POST /auth/logout` — Invalidate refresh token (authenticated)

### Users (`/api/v1/users`)
- `GET /users/me` — Get current user profile
- `PATCH /users/me` — Update current user profile
- `PATCH /users/me/password` — Change current user password
- `DELETE /users/me` — Delete current user account
- `GET /users` — List all users (`ADMIN`)
- `GET /users/:id` — Get user by ID (`ADMIN`)
- `DELETE /users/:id` — Delete user by ID (`ADMIN`)

### Categories (`/api/v1/categories`)
- `GET /categories` — List categories (supports pagination/filtering)
- `GET /categories/slug/:slug` — Get category by slug
- `GET /categories/:id` — Get category by ID
- `POST /categories` — Create category (`ADMIN`)
- `PATCH /categories/:id` — Update category (`ADMIN`)
- `DELETE /categories/:id` — Delete category (`ADMIN`)

### Products (`/api/v1/products`)
- `GET /products` — List products (supports pagination, category, price range, active status, search)
- `GET /products/:id` — Get product by ID
- `POST /products` — Create product (`ADMIN`)
- `PATCH /products/:id` — Update product (`ADMIN`)
- `PATCH /products/:id/stock` — Adjust product stock (`ADMIN`)
- `DELETE /products/:id` — Delete product (`ADMIN`)

### Carts (`/api/v1/carts`)
- `GET /carts` — Get current user's cart
- `POST /carts/items` — Add item to cart
- `PATCH /carts/items/:productId` — Update cart item quantity
- `DELETE /carts/items/:productId` — Remove item from cart
- `DELETE /carts` — Clear current user's cart

### Orders (`/api/v1/orders`)
- `POST /orders` — Create a new order
- `GET /orders` — Get current user's orders
- `GET /orders/:id` — Get current user's order by ID
- `PATCH /orders/:id` — Update current user's order
- `DELETE /orders/:id` — Cancel current user's `PENDING` order
- `GET /orders/admin/:id` — Get any order by ID (`ADMIN`)
- `PATCH /orders/admin/:id` — Update any order (`ADMIN`)
- `DELETE /orders/admin/:id` — Cancel any `PENDING` order (`ADMIN`)

### Payments (`/api/v1/payments`)
- `POST /payments/craete-intent` — Create a Stripe PaymentIntent for an order
- `POST /payments/confirm` — Confirm a payment
- `GET /payments` — List current user's payments
- `GET /payments/:id` — Get payment by ID
- `GET /payments/order/:orderId` — Get payment for a specific order

## Database Schema

Defined in `prisma/schema.prisma` (PostgreSQL):

- **Models:** `User`, `Category`, `Product`, `Cart`, `CartItem`, `Order`, `OrderItem`, `Payment`
- **Enums:**
  - `Role`: `USER`, `ADMIN`
  - `OrderStatus`: `PENDING`, `PROCESSING`, `SHIPED`, `DELIVERED`, `CANCELLED`
  - `PaymentStatus`: `PENDING`, `COMPLETED`, `FAILED`, `REFUNDED`

## Scripts

| Script | Command | Description |
| --- | --- | --- |
| `npm run build` | `nest build` | Compile the TypeScript project |
| `npm run dev` | `nest start --watch` | Start server in watch mode |
| `npm run start` | `nest start` | Start server |
| `npm run start:debug` | `nest start --debug --watch` | Start server with debugger |
| `npm run start:prod` | `node dist/main` | Run compiled production build |
| `npm run test` | `vitest run` | Run unit tests |
| `npm run test:watch` | `vitest` | Run unit tests in watch mode |
| `npm run test:cov` | `vitest run --coverage` | Run unit tests with coverage |
| `npm run test:e2e` | `vitest run --config ./vitest.config.e2e.ts` | Run end-to-end tests |
| `npm run lint` | `oxlint --type-aware src/ test/` | Run Oxlint |
| `npm run format` | `prettier --write "src/**/*.ts" "test/**/*.ts"` | Format source and test files |

## Observability

`src/main.ts` and `src/app.module.ts` include `@nestjs/observe` instrumentation (`ObserveInstrument`, with `ObserveModule.forRoot(...)` currently commented out in `src/app.module.ts`). To enable NestJS Observe, link your project or provide `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` in `.env` and uncomment `ObserveModule.forRoot(...)` in `src/app.module.ts`:

```bash
npx @nestjs/observe link
```

## License

This project is marked `"private": true` with `"license": "UNLICENSED"` in `package.json`.
