# Sea-Shop

An enterprise-level online fish ordering platform where customers browse fresh fish by category, select their exact cut (whole, curry cut, boneless, fillet) and weight (250g–2kg), manage a cart, checkout with delivery slots, and track orders in real time. Includes a full admin panel.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied to /api)
- `pnpm --filter @workspace/sea-shop run dev` — run the frontend (port 23820, proxied to /)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `SESSION_SECRET` — HMAC signing secret for auth tokens

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, TailwindCSS, Wouter (routing), Tanstack React Query, Recharts, Framer Motion
- API: Express 5 + pino logging
- DB: PostgreSQL + Drizzle ORM
- Auth: PBKDF2 password hashing + HMAC-signed tokens (no external deps)
- Validation: Zod, drizzle-zod, Orval codegen from OpenAPI spec

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for all API contracts
- `lib/db/src/schema/` — Drizzle table definitions (users, categories, products, orders, cart, addresses, wishlist, reviews, banners, coupons)
- `artifacts/api-server/src/routes/` — Express route handlers (auth, categories, products, reviews, cart, addresses, orders, wishlist, banners, admin)
- `artifacts/api-server/src/lib/auth.ts` — PBKDF2 hashing + HMAC token helpers + middleware
- `artifacts/sea-shop/src/` — React frontend (pages, components, hooks)

## Architecture decisions

- Tokens are HMAC-signed base64url blobs instead of JWT, avoiding external dependencies
- Cart is session-based (sessionId = `user_<id>` for logged-in users, `x-session-id` header for guests)
- Delivery charge is free over ₹500, else ₹49; GST is 5% of subtotal; packing charge is ₹15
- Admin panel is gated by `role === "admin"` check both client-side and server-side middleware
- Orval 8.23.0 generates Zod v4 syntax (`zod.int()`, `zod.email()`) but workspace uses Zod v3 — after codegen, run: `sed -i 's/zod\.int()/zod.number().int()/g; s/zod\.email()/zod.string().email()/g' lib/api-zod/src/generated/api.ts`

## Product

- **Customer storefront**: Home hero, categories grid, best sellers / today's catch / seasonal sections, product listing with filters, product detail with cut/weight/addon selector, cart with coupon support, checkout with address + delivery slot + payment method, order tracking timeline, customer dashboard (orders, addresses, wishlist, profile)
- **Admin panel**: Dashboard stats + revenue chart, product/category management, order management with status updates, customer list, inventory low-stock alerts

## Sample accounts

| Role     | Email                    | Password     |
|----------|--------------------------|--------------|
| Admin    | admin@seashop.com        | admin123     |
| Customer | customer@example.com     | customer123  |

## Coupons

| Code     | Discount       | Min Order |
|----------|----------------|-----------|
| FRESH10  | 10% off        | ₹200      |
| WELCOME50 | ₹50 flat off  | ₹500      |
| FISH20   | 20% off        | ₹1000     |

## Gotchas

- After any OpenAPI spec change, run codegen AND apply the Zod v3 compatibility sed fix before typechecking
- Cart sessionId must be `user_<userId>` for logged-in users so cart persists across login
- Admin routes are protected by both `requireAuth` and `requireAdmin` middleware in `artifacts/api-server/src/routes/admin.ts`
- `pnpm --filter @workspace/db run push-force` if schema push fails with column conflicts

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
