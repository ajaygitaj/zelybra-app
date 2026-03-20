# Backend Architecture

All server-side business logic lives here. `app/api/` route files are thin 2–5 line wrappers that export handlers from this directory.

## Directory Structure

```
backend/
  config/         — Service clients and environment config
  middlewares/     — Auth guard HOFs and error handler HOF
  utils/           — Shared helpers (responses, pagination, dates)
  validators/      — Zod schemas for request validation
  types/           — Shared TypeScript interfaces
  modules/         — Feature modules (see below)
```

## Layers (per module)

```
module/
  *.controller.ts  — HTTP layer: auth, parse params, call service, return response
  *.service.ts     — Business logic: orchestrates repository calls, enforces rules
  *.repository.ts  — Data layer: all Drizzle ORM queries
  *.types.ts       — Module-specific types (optional)
```

## Modules

| Module | Routes |
|--------|--------|
| `vendors` | `GET /api/vendors`, `GET /api/vendors/[slug]`, `GET /api/vendors/[slug]/reviews` |
| `calendar` | `GET /api/vendors/[slug]/availability`, `GET /api/vendor/availability`, `POST /api/vendor/availability` |
| `packages` | `GET /api/packages`, `GET /api/packages/[slug]` |
| `search` | `GET /api/search/vendors` |
| `bookings` | `GET /api/bookings`, `POST /api/bookings`, `GET /api/bookings/[id]`, `PATCH /api/bookings/[id]` |
| `payments` | `POST /api/payments/create-order`, `POST /api/payments/verify` |
| `webhooks` | `POST /api/webhooks/razorpay` |
| `reviews` | `POST /api/reviews` |
| `users` | `GET /api/user/profile`, `PATCH /api/user/profile`, `GET /api/user/favorites`, `POST /api/user/favorites`, `DELETE /api/user/favorites/[vendorId]` |
| `upload` | `POST /api/upload` |
| `vendor-portal` | All `/api/vendor/*` routes (profile, services, bookings, stats, financials, messages, setup) |
| `admin` | All `/api/admin/*` routes (vendors, featured, bookings, users, packages, analytics, profile, search-sync) |

## Config

| File | Purpose |
|------|---------|
| `config/env.ts` | Centralized typed env vars — import `env` instead of `process.env` |
| `config/auth.config.ts` | Better Auth instance — import `auth` for `auth.api.getSession()` |
| `config/search.config.ts` | Meilisearch client — import `getMeiliClient()` |
| `config/razorpay.config.ts` | Razorpay client factory |
| `config/storage.config.ts` | R2/S3 presigned URL generation |
| `config/database.ts` | Re-exports `db` from `@/db` |

## Key Patterns

### Standardized Responses (`utils/response.ts`)
```ts
import { ApiResponse } from '@/backend/utils/response';

ApiResponse.ok(data)           // 200 with data
ApiResponse.ok(data, 201)      // 201 Created
ApiResponse.error('Not found', 404)
ApiResponse.validationError('Bad input', zodFlattenedErrors)
```

### Controller Pattern
Controllers are plain objects with async methods matching the Next.js route handler signature:
```ts
export const MyController = {
  async list(req: NextRequest) { ... },
  async getById(req: NextRequest, ctx: { params: Promise<{ id: string }> }) { ... },
};
```

Route files are thin wrappers:
```ts
// app/api/things/route.ts
import { MyController } from '@/backend/modules/things/my.controller';
export const GET = MyController.list;
```

### Auth Guards
Use the session helpers directly in each controller:
```ts
import { auth } from '@/backend/config/auth.config';

const session = await auth.api.getSession({ headers: req.headers });
if (!session?.user) return ApiResponse.error('Unauthorized', 401);
```

Or use the HOF middlewares for simpler cases:
```ts
import { requireUser, requireVendor, requireAdmin } from '@/backend/middlewares/auth.middleware';
```

## Adding a New Module

1. Create `backend/modules/<name>/` with `*.controller.ts`, `*.service.ts`, `*.repository.ts`
2. Repository: pure Drizzle queries, no business logic
3. Service: orchestrate queries, enforce rules, return plain objects or `{ error, statusCode }`
4. Controller: call service, map to `ApiResponse`, handle errors with try/catch
5. Update `app/api/<path>/route.ts` to be a thin wrapper exporting from the controller
