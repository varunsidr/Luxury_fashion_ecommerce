<div align="center">

# zeouf — Luxury Fashion & Lifestyle E-Commerce

[Live demo](https://zeouf-luxury-fashion-ecommerce.vercel.app) · [Requirements and known gaps](docs/BRD.md)

**Designed and developed by [varunsidr](https://github.com/varunsidr)**

**zeouf** is a portfolio e-commerce demo for fashion and lifestyle: women's and men's clothing, shoes, bags, accessories, perfume, and makeup, presented with an editorial design.

The project includes a **customer-facing storefront** for browsing, search, accounts, carts, favorites, reviews, a shopping assistant and simulated checkout, plus a **password-protected admin workspace** for catalog, inventory, orders, users and analytics. Catalog CRUD/uploads use protected server routes; applied permissions, review replies and other remaining limits are tracked in the [requirements and known gaps](docs/BRD.md).

Orders and payments are simulated: no payment is charged and no order is shipped. Use fictional customer details when testing.

</div>

---

## Screenshots

Current candidate captures from 30 November 2026. Local Chromium, illustrative fallback catalog, guest states and reduced-motion hero; these do not demonstrate live authentication, database writes, email or provider answers. The assistant capture shows its current welcome interface. Earlier captures remain in screenshots/ as historical artifacts.

![Current desktop homepage](screenshots/v1/home-desktop.png)

| Mobile product | Mobile assistant |
|---|---|
| ![Product at 390px](screenshots/v1/product-mobile.png) | ![Assistant at 390px](screenshots/v1/assistant-mobile.png) |

[Current collection](screenshots/v1/collection-desktop.png) ? [Desktop assistant](screenshots/v1/assistant-desktop.png)

### New demo catalog photography

The 280 demo additions currently use low-resolution crops from generated contact sheets. Some crops contain neighboring image edges, so these assets need individual high-resolution replacements before production use. Here are a few examples:

<table>
  <tr>
    <td align="center"><img src="public/demo-products/womens-dress/01.jpg" width="180" alt="Ivory occasion dress"><br><sub>Women’s dresses</sub></td>
    <td align="center"><img src="public/demo-products/womens-blouse/01.jpg" width="180" alt="Ivory blouse"><br><sub>Women’s blouses</sub></td>
    <td align="center"><img src="public/demo-products/mens-suit/01.jpg" width="180" alt="Navy men's suit"><br><sub>Men’s suits</sub></td>
    <td align="center"><img src="public/demo-products/perfume/01.jpg" width="180" alt="Rose perfume bottle"><br><sub>Perfume</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="public/demo-products/shoes/01.jpg" width="180" alt="Blush heels"><br><sub>Shoes</sub></td>
    <td align="center"><img src="public/demo-products/bags/01.jpg" width="180" alt="Brown top-handle bag"><br><sub>Bags</sub></td>
    <td align="center"><img src="public/demo-products/accessories/01.jpg" width="180" alt="Gold pendant necklace"><br><sub>Accessories</sub></td>
    <td align="center"><img src="public/demo-products/makeup/01.jpg" width="180" alt="Red lipstick"><br><sub>Makeup</sub></td>
  </tr>
</table>

---

## Overview

zeouf is split into **two distinct sections**:

| Section | Path | Description |
|---|---|---|
| **Storefront** | `/` | Public-facing shop where users browse, search, favorite, and cart products |
| **Admin Panel** | `/admin` | Password-protected dashboard for managing products, reviews, and analytics |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16.2.1 (App Router) |
| **Language** | TypeScript 5 (strict mode) |
| **UI** | React 19, Tailwind CSS 4 |
| **Database** | Supabase (PostgreSQL) |
| **Authentication** | Supabase Auth (customers) + password-based (admin) |
| **State Management** | React Context API + localStorage |
| **Icons** | Lucide React |
| **Fonts** | Poppins, Playfair Display |
| **Deployment** | Vercel-ready |

---

## Features

### Storefront
- Category-based product listing: **Women, Men, Perfume, Shoes, Accessories, Bags, Makeup**
- Dynamic subcategories (e.g. `/women/dress`, `/men/suits`)
- Case-insensitive product name/category substring search
- Signed-in add to bag, with validated localStorage restoration and recovery feedback; bags use account-scoped browser storage, clear visibly on sign-out and do not synchronize across devices
- Favorites / wishlist (synced with Supabase for signed-in users)
- Product detail page with size selection, image gallery, "Complete Your Look" cross-sell, and reviews
- Color swatches for products with verified color-specific photography
- Email restock alerts for unavailable items and sizes
- Customer registration/login via Supabase Auth and verified-session password recovery at `/reset-password`; deployed email/redirect completion requires separate verification
- Star ratings and customer reviews
- Editorial homepage with manual hero navigation, pause controls, and reduced-motion support
- Privacy and Terms of Service pages
- Ask Zeouf shopping assistant with catalog/policy answers, ordered follow-ups, INR/USD budgets, comparison, similar products and explicit bag confirmation
- Responsive assistant cards, reduced-motion support, animated feedback and reading-position controls

### Admin Panel
- Password-protected login page
- Catalog listing and add/edit/delete through signed-cookie server APIs, with validated fields and atomic size-row synchronization
- Product image uploads through a protected server route; applied bucket permissions still require staging verification
- Stock management per size
- Category assignment from a predefined list
- Unified review moderation through the sidebar or `/admin/reviews`, with approval, unpublishing, deletion, stored replies and signed photos
- Analytics dashboard
- Product search and filtering

Use [architecture.md](architecture.md) for component boundaries and data flows, [SECURITY.md](SECURITY.md) for deployment requirements, and [docs/BRD.md](docs/BRD.md) for requirements and known gaps. Screenshots are scoped visual evidence.

---

## Project Structure

```
.
├── src/
│   ├── app/                          # App Router pages, layout and global styles
│   │   └── api/                      # Assistant/confirm, checkout, admin, reviews, region and helpers
│   ├── components/
│   │   ├── SiteShell.tsx             # Shared storefront shell outside admin
│   │   ├── ShoppingAssistant.tsx     # Chat, references, comparison and lifecycle
│   │   ├── AssistantProductCard.tsx  # Product facts, variant choices and card actions
│   │   ├── shopping-assistant.css    # Scoped presentation and reduced-motion rules
│   │   └── ProductDetailView.tsx     # Product options, reviews and related products
│   ├── context/                      # Auth prompt, currency, cart and favorites providers
│   └── lib/
│       ├── assistant/                # Model loop, tools, catalog, confirmation and deadlines
│       ├── adminAuth.ts              # Named credentials and signed cookies
│       ├── adminCatalog.ts           # Guarded catalog and image handlers
│       ├── rateLimit.ts              # Shared limiter; nonproduction local fallback
│       ├── cartStorage.ts            # Validated browser bag persistence
│       └── supabase.ts               # Public client, lookup and catalog fallback
├── public/                           # Product assets and demo photographs
├── scripts/                          # Requirements, SQL tests, seeds and inspector
├── tests/                            # Isolated browser/helper and optional live tests
├── docs/                             # BRD, QA, matrix, history and review snapshots
├── .github/workflows/                # Requirements, browser and local-Postgres/build CI
├── supabase_schema.sql               # Base schema; ordered migrations extend it
├── architecture.md                   # Runtime boundaries, flows and deployment modes
├── SECURITY.md                       # Security/reporting and provisioning requirements
└── package.json
```

The App Router retains legacy Turkish directory names. Public URLs use the [English routes](#routing) below; `next.config.ts` provides compatibility mappings. The storefront cart uses `src/lib/cartStorage.ts` and localStorage, not the `cart_items` table. Browser regressions live in `tests/` with configuration in `playwright.config.ts`; business and QA documentation lives in `docs/`.

---

## Database Schema

The application uses **Supabase (PostgreSQL)**. The base schema and ordered migrations define RLS, grants and service-only RPCs; verify the applied target database before treating those protections as live acceptance.

```sql
-- Core tables
profiles       -- User profiles (linked to auth.users via a trigger)
products       -- Product catalog
cart_items     -- Per-user cart schema (not used by the current storefront)
favorites      -- Per-user saved products
reviews        -- Star-rated product reviews (1–5)
orders         -- Authenticated customer orders
order_items    -- Products and quantities belonging to an order
```

**RLS Policies:**
- `profiles` — signed-in users can view, create, and update only their own profile
- `products` / `product_size_stock` — public reads; catalog/stock writes use protected server APIs and service-only RPCs. The catalog migration restricts browser writes.
- `cart_items` — account-owned schema, unused by the storefront's browser-wide bag
- `favorites` — users access their own favorites
- `reviews` — public API/detail reads show approved rows; RLS permits approved rows or the author's own pending rows. Direct customer review writes are revoked; the bearer-protected server route creates pending reviews.

**Auth Trigger:**
A `profiles` row is automatically created when a new user signs up via Supabase Auth:

```sql
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

Apply these SQL files in order in a dedicated Supabase demo project:

1. [supabase_schema.sql](supabase_schema.sql) — base tables, policies, and profile trigger.
2. [supabase_reviews_migration.sql](supabase_reviews_migration.sql) — review fields and policies.
3. [supabase_checkout_security_migration.sql](supabase_checkout_security_migration.sql) — remove direct customer order-insert policies.
4. [supabase_checkout_transaction_migration.sql](supabase_checkout_transaction_migration.sql) — install the older unsized checkout transaction.
5. [supabase_demo_catalog_migration.sql](supabase_demo_catalog_migration.sql) — size inventory, color/order option fields, private restock requests, and the current size-aware checkout transaction. Do not reapply step 4 afterward.
6. [supabase_security_hardening_migration.sql](supabase_security_hardening_migration.sql) — restrict public reviews, remove direct review writes, create a private `review-images` bucket, and install the shared rate limiter. New uploads return private object paths; the admin moderation page uses short-lived signed URLs. Previously uploaded files in the old public bucket remain public until migrated or removed separately.
7. [supabase_purchase_safeguards_migration.sql](supabase_purchase_safeguards_migration.sql) — install customer-scoped checkout replay protection, enforce size/color choices and update stock atomically. This removes the old four-argument checkout RPC and installs the five-argument version required by the current app, plus `set_product_stock`. Apply in isolated staging first and deploy the matching app/schema together; do not reapply older checkout definitions afterward.
8. [supabase_admin_catalog_migration.sql](supabase_admin_catalog_migration.sql) - protected catalog save RPC, atomic size-row synchronization, future-write price/stock checks, and restrictive browser catalog/product-image write guards. Apply after purchase safeguards in isolated staging, then deploy the matching admin app. Product images use a public 2 MiB JPEG/PNG/WebP bucket; uploads require a verified server admin session. Existing invalid rows are retained for explicit repair.
9. [supabase_order_lifecycle_migration.sql](supabase_order_lifecycle_migration.sql) — service-only forward status transitions and transactional one-time pre-shipment cancellation stock restoration. Historical cancellations are unchanged; changed size configurations require reconciliation.
10. [supabase_review_workflow_migration.sql](supabase_review_workflow_migration.sql) — stored display names/replies and reply-length checks, retaining denied browser review writes. Existing missing author names cannot be reconstructed.
11. [supabase_restock_delivery_migration.sql](supabase_restock_delivery_migration.sql) — service-only subscription, eligibility triggers, leased claims, durable retry payloads and delivery completion. Apply after order lifecycle/review workflow before testing restock subscriptions or workers.

Apply steps 9–11 before deploying the corresponding order/review/restock code. Configure Supabase Auth's redirect allowlist for `/reset-password` on each intended origin, then verify real reset-email completion. Local fixture tests do not apply these migrations to your hosted database. Follow the [staging setup checklist](docs/INTEGRATION_TESTING.md#staging-setup-checklist) to prepare the isolated acceptance environment.

The read-only `npm run security:check-db` inspector now recognizes the five-argument checkout RPC, stock/catalog RPCs and private checkout attempts; it checks browser catalog writes, product-image guards and legacy invalid product values. Configure DATABASE_URL explicitly for an isolated staging database after all migrations. The catalog queries have isolated PostgreSQL regression coverage, but no full live Supabase inspector run or multi-session stock/replay test has been performed. Earlier checker results are historical (BRD G-25).

Policies and schema do not resolve all current moderation/admin-write gaps; consult the BRD before treating the demo as a production store.

<details>
<summary>Historical Supabase schema screenshot</summary>

This older diagram predates the checkout/restock migrations and is incomplete. The SQL files above are the source of truth.

![Historical Supabase schema diagram](screenshots/database.png)

</details>

### Existing Supabase projects

If users were created before the profile trigger was installed, run
[supabase_checkout_profile_fix.sql](supabase_checkout_profile_fix.sql) once in the Supabase SQL Editor. It backfills missing profile rows and adds the self-profile insert policy required by checkout. The script is safe to run more than once.

---

## Getting Started

### Requirements

- Node.js 24 LTS (the tested CI/runtime line; Next.js 16.4.5)
- npm
- A [Supabase](https://supabase.com) project for authentication and database-backed features; fallback browsing works without one

### 1. Clone the repo

```bash
git clone https://github.com/varunsidr/Luxury_fashion_ecommerce.git
cd Luxury_fashion_ecommerce
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Copy the example file, replace the Supabase placeholders with your project values, and generate separate admin and test secrets. Leave optional mail settings empty until configured:

```bash
cp .env.example .env.local
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead. The public values are available in Supabase under **Project Settings → API**. Production admin login requires `ADMIN_CREDENTIALS`, `ADMIN_SESSION_SECRET`, and `RATE_LIMIT_SECRET`; each secret must be unique. `DEV_CREATE_USER_KEY` is for nonproduction helpers only.

Generate one password hash per administrator with `npm run security:hash-admin` by piping a password to stdin. On PowerShell, use a secure prompt and avoid putting the password in shell history:

```powershell
$adminPassword = Read-Host "Admin password" -AsSecureString
$adminPlaintext = [System.Net.NetworkCredential]::new("", $adminPassword).Password
$adminPlaintext | npm run security:hash-admin
Remove-Variable adminPlaintext, adminPassword
```

Put the resulting `scrypt:...` string under that person's username in the `ADMIN_CREDENTIALS` JSON object. Give each administrator a separate password. Generate `ADMIN_SESSION_SECRET` and `RATE_LIMIT_SECRET` as separate random values of at least 32 characters. Rotate the session secret to invalidate previously issued admin cookies. Named credentials and the signing secret are required in development too; `DEV_CREATE_USER_KEY` cannot authenticate an administrator or sign admin cookies.

> **Note:** the storefront can render local product fallback data without Supabase, but customer authentication, reviews, uploads, admin actions, and seeded data require valid environment variables.

### 4. Set up the database

Go to your Supabase project → **SQL Editor** and apply the files listed under [Database Schema](#database-schema) in order. Current checkout requires the service-role key and five-argument purchase-safeguards RPC; current catalog writes also require the admin catalog migration. Older checkout definitions alone cannot serve this app.

### 5. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the storefront. Use **npm run dev** for ordinary local work. **npm run start runs production mode even on localhost**, so it requires the production limiter configuration below. Restart the server after changing `.env.local`.

If assistant chat or card actions return **503 — temporarily unavailable**, first check the shared limiter settings: Supabase URL, server service-role key, `RATE_LIMIT_SECRET` of at least 32 characters and the `consume_api_rate_limit` RPC. Nonproduction uses a process-local counter only when shared settings are incomplete; a configured but failing shared RPC still fails closed. Free-text chat separately needs `GROQ_API_KEY`; card controls need no model key but still obey the limiter and authentication rules.

### Admin access

Open `/admin` and enter a username and password from `ADMIN_CREDENTIALS`. Configure a separate `ADMIN_SESSION_SECRET` of at least 32 characters in every environment. The admin session is stored in an HttpOnly cookie; there is no default password or dev-helper login fallback.

### Populate admin demo data

After applying the current catalog migrations, set `DATABASE_URL` explicitly in `.env.local` for the intended database and run `npm run seed:products`. The direct SQL transaction adds missing named demo products and their configured size inventory together, or rolls back all seed changes on failure. It retains existing IDs, sold stock and customer/order data, updates original demo copy and removes invented demo color variants. Legacy missing configured size rows are repaired at zero and aggregates reconciled; reruns do not replenish stock. The 280 demo additions use illustrative assets in `public/demo-products/`. [scripts/staging_product_options.sql](scripts/staging_product_options.sql) remains an optional isolated fixture reset that overwrites sizes/stock for matching images; inspect its scope and results before use.

```bash
npm run seed:admin-data
```

The admin-data seed requires matching Supabase settings and DATABASE_URL, creates or reuses the demo customer and commits three sample orders/four fictional approved reviews together. It preserves product stock. Use isolated demo environments only; Auth provisioning is a separate operation.

To deliver restock alerts, configure `RESEND_API_KEY` and a verified `RESTOCK_FROM_EMAIL`. Requests can be saved without mail delivery. A positive admin stock save may trigger a notification batch; transactional zero-to-positive eligibility, leased batches and durable retries are implemented. The external scheduler, actual provider/inbox delivery and live concurrency remain unverified (G-12).

The dashboard calculates stock from configured `product_size_stock` rows for sized products and from `products.stock` otherwise. Protected stock saves, checkout and catalog size edits share the product-first locking order; catalog saves synchronize configured rows/totals and preserve current unsized quantities. Seeds now commit atomically; live multi-session verification remains G-18.

### Local PostgreSQL with Docker

The optional Docker setup starts PostgreSQL on port `5432` and Adminer on [http://localhost:8080](http://localhost:8080):

```bash
npm run local:up
docker compose exec -T db psql -U postgres -d els_ecommerce_local < scripts/ci_products_schema.sql
npm run seed:postgres
```

For the schema step in PowerShell, use `Get-Content scripts/ci_products_schema.sql -Raw | docker compose exec -T db psql -U postgres -d els_ecommerce_local`. This is a minimal local product schema for seeding/CI, separate from the Supabase application schema and authentication.

Use `npm run local:down` when finished. The local database credentials are defined in [docker-compose.yml](docker-compose.yml) and are for development only.

### Production build

Provision the intended environment before serving production: valid public Supabase settings, server service role, installed shared limiter RPC, a distinct `RATE_LIMIT_SECRET` of at least 32 characters and a trusted proxy. Free-text assistant calls also need `GROQ_API_KEY`; admin login needs named hashes and its separate signing secret. Missing/unavailable production limiter settings return 503 before model or protected mutation work. `GET /api/health` checks process liveness only.

```bash
npm run lint
npm run build
npm run start
```

GitHub Actions checks requirements documentation, local PostgreSQL seed/build/health, and isolated Chromium regressions on pushes and pull requests targeting `main`. These workflows use local fixtures and do not require live Supabase secrets or prove live database integration.

### Browser and documentation checks

```bash
npx playwright install chromium
npm run docs:test
npm run docs:check
npm run test:purchase
npm run test:ui
npm run test:catalog
npm run test:assistant
```

Each browser suite launches its own localhost:3100 server with live Supabase/mail disabled and a separate `.next-browser-tests` cache. Run them sequentially. The catalog suite intercepts a reserved `.invalid` fixture domain to exercise configured-client loading, timeout, fallback, and retry states without a live database. See [docs/QA_TESTING_GUIDE.md](docs/QA_TESTING_GUIDE.md) for fixtures, coverage, and remaining manual checks. The current storefront CI runs purchase, UI and catalog suites; run the assistant suite explicitly before pushing assistant changes because it is not yet invoked by that workflow.

`test:purchase` runs 19 isolated PostgreSQL (PGlite) regressions covering checkout replay/options/rollback, atomic admin catalog saves and size rows, metadata edits after depletion, browser write/legacy storage-policy denial, preserved order history, migration reapply and inspector permission regressions. Minimal auth/storage fixtures do not establish real Supabase storage/auth or live multi-session safety. CI runs it before UI/catalog suites.

### Test the deployed site

```bash
npm run test:live
```

This command opens Chromium against `https://zeouf-luxury-fashion-ecommerce.vercel.app` without starting a local server. It checks public browsing in fresh browser contexts: homepage, all seven collections, search, product details, mobile navigation, information pages, and admin login rendering. State-changing requests are blocked; it does not submit login, signup, orders, reviews, favorites, restock requests, or admin changes. The existing local suites still cover fixture-based account/logout and failure scenarios.

For a visible browser, use `npm run test:live -- --headed`. To target another accessible deployment in PowerShell:

```powershell
$env:PLAYWRIGHT_BASE_URL = "https://your-preview.vercel.app"
npm run test:live
```

The override must be an HTTP(S) origin without credentials, path, query, or fragment. Live artifacts are saved in `test-results/live/`. This suite is optional and separate from push CI, which can run before a Vercel deployment is ready.

### Demo checkout

Checkout offers a demo card method and simulated cash on delivery. It has no card-number fields or approval/decline-number rules, never charges a payment, and ships nothing. A signed-in customer submits fictional contact/address details; successful checkout saves a demo order and reduces demo inventory. The card method adds a short simulated processing delay. Requests require a UUID `Idempotency-Key`; an identical customer/key/normalized-payload retry returns the original order, while reusing a key with changed details conflicts. The browser keeps only a digest/key in same-tab session storage; after reload, re-enter the same details to reuse it. Changed details, new keys or lost tab storage can create a new attempt. No order confirmation email or support follow-up is sent.

---

## Testing Support Endpoints

The project provides lightweight endpoints to help automated tests (e.g. Playwright suites) manage state without touching the UI:

- `GET /api/health` — application liveness response `{ status: 'ok', time: '...' }`; it does not check database readiness.
- `POST /api/test/reset` ? retired destructive helper. Production returns 404; a valid nonproduction test secret returns 410 without service calls. Use isolated purchase/restock suites and a fresh browser context (G-23).
- `POST /api/test/seed-user` — protected endpoint that creates (or resets the password of) a fixed test user, so a test suite can log in via API and reuse a `storageState` instead of driving the UI login form every run.

Both `/api/test/*` endpoints are disabled in production. In local development they require `x-test-api-secret` to match the separate `TEST_API_SECRET` environment variable. The service role key stays on the server and is never used as an HTTP credential.

```bash
curl -X POST http://localhost:3000/api/test/seed-user \
  -H "x-test-api-secret: $TEST_API_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!"}'
```

Remember: never expose `SUPABASE_SERVICE_ROLE_KEY` to client-side code or commit it to source control.

## Contributing

1. Create a feature branch.
2. Keep secrets in local or hosting-provider environment variables.
3. Run `npm run lint` and `npm run build` before opening a pull request.
4. Include a short description of user-facing changes and any required Supabase schema updates.

For source/documentation changes, follow [AGENTS.md](AGENTS.md): inspect affected BRD requirements and QA scenarios, run `npm run docs:sync`, record a descriptive `npm run docs:review` with the actual affected IDs, then run `npm run docs:check`. Commit the generated sheet, history, review log, and source snapshot together.

See [SECURITY.md](SECURITY.md) for vulnerability reporting and deployment safeguards.

### Dev auto-create users (convenience)

For local development you can auto-create confirmed users (no verification email) using the dev-only endpoint:

- `POST /api/dev/create-user` — creates a confirmed user with `user_metadata.dev_auto = true`.
- The endpoint uses the `SUPABASE_SERVICE_ROLE_KEY` (server-side only) and will only auto-create up to 10 dev users.
- Set a dedicated `DEV_CREATE_USER_KEY` in your `.env.local` and include header `x-dev-key: <DEV_CREATE_USER_KEY>` in requests. Keep this key server-side and separate from admin credentials/signing secrets.
- Production always rejects this endpoint with 403. In development, an absent/blank configured key disables it with 503; a missing/wrong request key returns 401 before account input or Supabase access.

Example (local development; export the same dedicated key in your shell):

```bash
curl -X POST http://localhost:3000/api/dev/create-user \
  -H "x-dev-key: $DEV_CREATE_USER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"email":"dev1@example.com","password":"Dev12345!","fullName":"Dev User"}'
```

The registration form uses normal Supabase signup and never calls this privileged helper. Confirmed dev-user creation is available only to explicitly keyed local tooling. Never put the helper key in a `NEXT_PUBLIC_` variable or browser request code.

---

## Administrator access

The admin panel is available at `/admin`.

**Admin credentials:** configure each administrator's username and password hash in `ADMIN_CREDENTIALS`. Keep passwords and `ADMIN_SESSION_SECRET` out of source control.

> Admin login is checked server-side at `/api/admin/login`. A successful login issues an HttpOnly `admin_token` cookie for one hour; the client also keeps a small `admin_auth` flag for UI state. There is no default password in the repository.

The workspace exposes catalog forms, image controls, size-based stock, order status updates, users, reviews, and analytics. Catalog writes and review replies have the limitations listed under [Features](#features) and in the BRD. Sidebar logout clears the browser's signed cookie before returning to `/admin`; failed requests offer retry feedback.

---

## Deployment

This project is optimized for **Vercel**:

```bash
npm run build
```

You can deploy directly using the Vercel CLI, or by connecting your GitHub repo at [vercel.com](https://vercel.com).

Configure the public Supabase settings and the server-only values required by the enabled features under **Settings → Environment Variables**. Checkout/private admin APIs and the shared limiter need `SUPABASE_SERVICE_ROLE_KEY`; production admin login needs `ADMIN_CREDENTIALS` and `ADMIN_SESSION_SECRET`. The limiter needs a distinct `RATE_LIMIT_SECRET` of at least 32 characters, the hardening migration's RPC and trusted proxy headers. Missing production limiter settings return 503 for admin login, checkout, review creation/upload, restock subscription, assistant chat and assistant confirmation. Keep test helpers disabled in production and mail settings optional.

---

## Admin catalog and dashboard

Admin product reads, saves, deletes and uploads use cookie-protected server routes under /api/admin/products and the server service role. Mutations reject cross-site requests, share a production limiter (60 catalog writes/admin/minute; 10 uploads/admin/minute), validate prices/options/image URLs and return safe errors. The browser public client no longer writes the catalog or uploads product images.

Apply supabase_admin_catalog_migration.sql after purchase safeguards before using the updated admin. Atomic saves retain existing size quantities, initialize new sizes at zero, remove retired rows and recompute totals. Existing stock changes go through Stock Management; saving stale metadata cannot restore depleted stock. Removing all sizes starts overall stock at zero. Failed saves preserve the form for Retry. Product image URLs may be local root paths or HTTPS on the configured Supabase origin; upload JPEG/PNG/WebP files up to 2 MiB. Uploaded/removed/abandoned media is not garbage-collected.

Dashboard improvements include working Add a product, refresh/data-failure feedback, unsized low-stock counts, a pending-order queue shortcut and active demo order value. Cancelled orders are excluded from order value/average/top-unit metrics; only approved reviews contribute to the rating metric. These are demo values, with no real payment collection. The workflow migrations add unified review replies and forward order transitions with one-time cancellation restoration. Applied migrations and live integration/concurrency QA remain separate requirements.

Run npm run test:ui for storefront plus admin API/dashboard/form tests, then other browser suites sequentially. Admin tests intercept fictional data and use fixture cookies/dependencies; they do not perform live catalog or storage writes.

## Shopping assistant

A floating chat widget named **Zeouf Shopping Assistant** (bottom-right, all non-admin pages) answers shopping questions using catalog data and Groq-hosted AI. The panel asks shoppers not to share personal or payment details.

**Architecture**

- Product questions use `answerProductQuestion` to quote relevant catalog material/care/fit/measurement/feature facts and explicitly report unknowns. Name-only material hints are labelled; photos cannot establish composition or quality. `compareProducts` renders a factual two/three-product table, price difference, supported attribute distinction and saved size/budget matches.
- Conversation preferences appear as visible chips with Clear preferences. Common budget/color/size/material/fit/audience follow-ups retain the product intent, and search/Find similar enforce them. Preferences live only in page memory and reset on new conversation/reload/account change; they can survive the recent-message window but are never checkout-price or identity authority. Catalog gaps and real-provider routing remain separate evaluation work.

- `src/components/ShoppingAssistant.tsx` and `AssistantProductCard.tsx` — identity-scoped chat and ordered product references in memory, at most 12 outgoing messages (1,000 characters each). Cards offer size/color/quantity choices, comparison of two or three products and Find similar. Review bag addition proposes only; Confirm validates before adding, then View bag opens the existing drawer. Identity changes/New conversation clear references, comparisons, proposals and retries; same-account token refresh preserves them.
- `src/components/shopping-assistant.css` — scoped ivory/wine editorial styling, pill launcher, rounded cards, animated panel/message/confirmation feedback and loading dots. Reduced motion disables animation and smooth scrolling. Closing is immediately inert and finishes after 180 ms; rapid reopening cancels removal. The composer grows up to 128px; VisualViewport events fit mobile keyboard space. Reading older replies pauses automatic following and offers Latest message. Native mobile keyboard and assistive-technology acceptance remain device checks.
- `src/app/api/assistant/route.ts` → `src/lib/assistant/handler.ts` — validates messages/references, display currency/rate and optional `similar`, `compare` or `prepare_add` interaction. Shared limiter is 10 requests/minute/address. Card interactions use validated tools without a model/key; free text uses `runAssistant`. Both require verified bearer identity for bag tools.
- `src/lib/assistant/chat.ts` — Groq Responses loop using the `openai` SDK, default `openai/gpt-oss-20b`, low reasoning, 700 output tokens/call, max four tool rounds then a final round, non-streaming, no `store`. The most recent ordered references are freshly rehydrated, including removed-item positions. Raw model prose is suppressed: tools compose factual copy; cards use catalog fields and validated marker IDs. Unknown IDs are dropped; no-tool answers use a safe fallback.
- `src/lib/assistant/tools.ts` — validated tools: `searchProducts`, `getProduct`, `answerProductQuestion`, `compareProducts`, `getProductAvailability`, `getRelatedProducts`, `getCategories`, `getCart`, `addToCart`, `getStorePolicies`. They use public catalog/stock data through `catalogStore.ts`: ordinary recommendations cache for 30 seconds; topic answers, comparisons and referenced follow-ups reload facts. At most eight products per tool and three reply cards are exposed; the whole catalog is never sent to the model.
- `getCart` needs a verified customer and uses their browser-supplied cart snapshot; prices come from the cached catalog. `addToCart` only proposes. Confirm calls bearer-protected `POST /api/assistant/confirm` (10 requests/address/minute), which bypasses the catalog cache and rechecks price, configured options and stock including bag quantities across shared colors. Changed/removed/unavailable data returns safe errors. It uses no model and reserves no stock. The widget rechecks session/bag and shows success only when the cart accepts the addition for the expected account. Search uses requested-size availability, ignores retired rows and treats missing size rows as unavailable. Recommendations still use a 30-second cache; real concurrent/Supabase acceptance remains G-26.
- `src/lib/assistant/policies.ts` — checked-in demo summaries are rendered directly: no charge, shipment, exchanges, returns or support follow-up. Malicious model prose cannot replace these facts. Intent/tool selection still needs staging evaluation.
- `presentation.ts` uses the storefront's INR/USD display context for cards, cart copy, suggestions and budget filters. Explicit INR/USD budgets override the default currency; conversion happens once server-side. Missing USD rates ask for an INR budget. Display rates are validated presentation input; catalog/proposal/confirmation money stays INR. Numeric budget filtering precedes display rounding.
- `requestLifetime.ts` imposes one 35-second server chat deadline and 10-second confirmation deadline, including limiter/auth/tools and all model rounds. Abort signals reach SDK/auth/catalog/limiter fetches and settle ignored waits; no later round runs after cancellation. Browser waits remain 45/15 seconds. Safe deadline/cancellation responses are 504; actual deployment disconnect propagation remains a staging check.

**Local setup**

1. `npm install`, then copy `.env.example` to `.env.local` if it does not already exist and set `GROQ_API_KEY` (and optionally `GROQ_MODEL`, default `openai/gpt-oss-20b`). Keep your existing Supabase and other settings. Restart the dev server after changing environment variables.
2. `npm run dev` and open the chat button. Without Supabase configured the bundled demo catalog is used.
3. Tests: `npm run test:assistant` (set `ASSISTANT_TEST_PORT` to change the port). Run sequentially with the other browser suites because they share isolated compilation output. Fixture servers disable persistent development caching to prevent stale HMR hashes. They use fake model clients/intercepted SDK and chat requests; the test server explicitly disables the Groq key. No real model key or calls are needed.

Use Groq's Free plan to start with capped usage. One shopper message can make up to five model requests; the application's 10/address/minute limit does not enforce the provider's shared request/token allowance. Provider 429 responses produce a safe usage-limit message and Retry; there are no automatic SDK retries or fallback calls to OpenAI. Other provider failures return a generic 502. Check your account's exact limits in the [Groq rate-limit documentation](https://console.groq.com/docs/rate-limits). Groq's [Responses API](https://console.groq.com/docs/responses-api) is currently beta; test any model override for Responses/function-calling and low-effort reasoning compatibility.

**Changing the system prompt safely** — edit `src/lib/assistant/prompt.ts`. Keep the FACTS and SAFETY rules (tool-only facts, untrusted catalog text, no checkout, confirmation before cart changes). Add new store facts to `policies.ts`, not the prompt. Re-run `npm run test:assistant` and try a prompt-injection query manually. Do not put secrets or customer data in the prompt.

**Deployment** — set `GROQ_API_KEY` as a server-only secret (not `NEXT_PUBLIC_*`), optionally set `GROQ_MODEL`, and redeploy. Old `OPENAI_API_KEY`/`OPENAI_MODEL` settings are no longer read by the assistant. Configure `RATE_LIMIT_SECRET` and the Supabase service role so the shared limiter works across instances (production returns 503 if the limiter is unavailable). Behind a proxy, make sure `x-forwarded-for` is set by the trusted proxy. Allow outbound HTTPS to `api.groq.com`; each SDK request has a 25-second timeout and no automatic retry.

**Security** — the key stays server-side; tool arguments are validated and ids/prices/stock are re-read from the catalog; catalog text is flagged `untrusted_*`; clients receive generic errors; logs contain only error type/status, never prompts, keys or customer data; React escapes all message text; the assistant has no order, account, checkout or payment tools. Recent message content and tool results are sent to Groq. The panel asks users not to share personal/payment data; the application does not store conversations in a database, but this does not establish provider retention behavior.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL (e.g. `https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Your Supabase anonymous/public API key |
| `SUPABASE_SERVICE_ROLE_KEY` | For server-backed features | Server-only key for checkout, private admin APIs, restock requests/delivery, seeds and dev/test helpers — never expose to the client |
| `ADMIN_CREDENTIALS` | Admin in every environment | JSON object mapping each username to a `scrypt:salt:hash` generated by `npm run security:hash-admin` |
| `ADMIN_SESSION_SECRET` | Admin in every environment | Separate random signing secret of at least 32 characters; rotation invalidates admin cookies |
| `RATE_LIMIT_SECRET` | Production rate-limited APIs | Separate random secret of at least 32 characters for hashed shared limiter keys; required for chat/confirmation as well as protected writes |
| `DEV_CREATE_USER_KEY` | To enable the nonproduction helper | Dedicated key for explicitly authorized local dev-user creation; cannot authenticate admins or sign cookies. Missing/blank disables the helper |
| `RESEND_API_KEY` | Optional | Resend API key used to deliver restock alerts |
| `RESTOCK_FROM_EMAIL` | Optional | Verified sender address for Resend restock alerts |
| `NEXT_PUBLIC_SITE_URL` | For configured site links | Storefront origin used in configured email links; set the deployed URL for hosted environments |
| `TEST_API_SECRET` | Local test helpers only | Separate secret for `x-test-api-secret`; test helpers are disabled in production |
| `GROQ_API_KEY` | For free-text shopping assistant requests | Server-only Groq key. Valid free-text requests return 503 without a nonblank key; validated card actions need no model key. Never expose or commit it |
| `GROQ_MODEL` | Optional | Groq model used by the assistant (default `openai/gpt-oss-20b`); must support Responses API, function calling and low-effort reasoning |
| `DATABASE_URL` | DB check or local seeds | Direct Postgres URL used by read-only `security:check-db` or local seed scripts; not used by the storefront |

---

## Routing

The storefront uses English copy and English URLs. Legacy Turkish category URLs redirect to the English equivalents:

| Route | Category |
|---|---|
| `/women` | Women |
| `/men` | Men |
| `/shoes` | Shoes |
| `/bags` | Bags |
| `/accessories` | Accessories |
| `/perfume` | Perfume |
| `/makeup` | Makeup |

---

## License

This project was designed and built by **[varunsidr](https://github.com/varunsidr)**.
All rights reserved © 2026 zeouf. See [LICENSE](LICENSE) for details.

---

<div align="center">

Made with care by [varunsidr](https://github.com/varunsidr)

</div>

---

## Before you push (quick checklist)

Follow these quick steps before creating a commit that will be pushed to a shared repo:

- **Keep secrets out of commits:** Store local configuration in untracked `.env.local`; never stage it or commit `SUPABASE_SERVICE_ROLE_KEY`.
- **Verify `.gitignore`:** The repo ignores local env files; keep any example env files tracked instead (e.g. `.env.example`).
- **Restart dev server after env changes:** Run `npm run dev` again after editing `.env.local` so server routes pick up new keys.
- **Run lint & type checks:** `npm run lint` and `npm run build` to catch issues early.
- **Run quick functional checks:** visit `/admin`, place a demo checkout order with an authenticated user, and exercise the register/login flow. If you rely on the dev helper, test `/api/dev/create-user` with `curl`.
- **Update architecture notes:** Keep `architecture.md` in sync with any DB or API changes so reviewers understand design decisions.
- **Review requirements:** Update the BRD/QA guide, run `docs:sync`, record `docs:review` with affected IDs, and pass `docs:check`; preserve existing test execution history.

### Source-gap fixes (9 November 2026)

Product pages and metadata enforce the category family, share an eight-second server lookup and expose loading/error recovery. Configured lookups do not substitute numeric demo IDs. Admin read deadlines include response bodies; late older responses are ignored, failed rows are cleared, and analytics distinguishes unavailable data with retry controls. Terms attribution matches LICENSE. Public smoke also blocks state-changing GET unsubscribe links.

Catalog seeds now require current migrations and use one transaction; `seed:postgres` retains its localhost default but no longer truncates customer data. `seed:admin-data` requires `DATABASE_URL` alongside matching Supabase settings, retains stock, rejects unrelated fixed IDs and commits application fixtures together. A newly provisioned demo Auth user may remain if the SQL fixture transaction fails. No hosted seed or migration runs during build. Standalone `seed:orders` remains a sample-data generator and now rolls back partial orders/lines.

For deployed verification and remaining real-service prerequisites, use [docs/LIVE_ACCEPTANCE.md](docs/LIVE_ACCEPTANCE.md). Local checks do not certify production migrations, scheduler/email delivery, real-model quality or independent database-session races.

## Isolated Preview Supabase configuration

Vercel Preview builds (`VERCEL_ENV=preview`) and builds with `APP_ENVIRONMENT=staging` read these separate variables, configured for Preview only:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_PREVIEW_URL` | Isolated staging project's HTTPS URL |
| `NEXT_PUBLIC_SUPABASE_PREVIEW_ANON_KEY` | The same staging project's public anon/publishable key |
| `SUPABASE_PREVIEW_SERVICE_ROLE_KEY` | The same staging project's server-only service-role/secret key |

The original `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` continue to serve other builds. Preview never substitutes them for missing Preview values, even when inherited values exist. Browser auth/catalog and all application server clients use the selected project. Missing configuration retains documented unavailable/illustrative fallback behavior; it does not establish staging readiness. The image optimizer allows the selected HTTPS image origin and excludes the historical production host in Preview.

Keep service credentials private. Rebuild after changing configuration: public values and target selection are fixed at build time. A Preview build must not be promoted as a differently configured production build. Leave `SITE_INDEXING=disabled`, set `APP_ENVIRONMENT=staging`, and set `APP_REVISION` to the current candidate commit. Admin/session/limiter secrets, recovery redirects, migrations and dedicated accounts remain necessary. `DATABASE_URL` used by operator scripts and the `INTEGRATION_*` runner variables remain explicit, separate configuration; Preview aliases do not retarget those tools.

Run `npm run test:preview-config` sequentially with the other browser suites. It uses fictional credentials, intercepted browser requests and a dedicated local Preview server; it does not connect to the staging project. See the [setup checklist](docs/INTEGRATION_TESTING.md#staging-setup-checklist).

## V1 engineering and verification

Start with Node 24, `npm ci`, the configuration template, then `npm run dev`. Missing public Supabase settings allow identified demo browsing; they do not enable customer accounts or checkout. Before production-mode preview, configure the server role, named admin hashes, separate session/limiter secrets and current migrations. `APP_REVISION` (or Vercel commit metadata) identifies the candidate; `APP_ENVIRONMENT=staging` is required for configured staging acceptance. Health is liveness only.

Indexing is disabled by default. Only the intended canonical production origin should set `SITE_INDEXING=enabled`; Vercel previews remain noindex. Public English canonicals, robots and the bounded real-catalog sitemap share `NEXT_PUBLIC_SITE_URL`. Failed/unconfigured catalog reads never substitute demo products into the sitemap. Product JSON-LD describes a demo and contains no commercial offers or invented ratings.

CI runs documentation/review checks, local harness guard tests, TypeScript/lint, SQL purchase/restock regressions, photo integrity, sequential storefront/catalog/assistant/quality/Preview suites and a production build. Build/storefront jobs run on main and release/** pushes, main-target pull requests and manual dispatch; requirements checks run on all pushes/pull requests. `npm run test:quality` covers local keyboard/axe/overflow and development lab observations; these do not establish field performance, all-device support or full WCAG conformance. `npm run test:integration:harness` validates staging safety gates without services. Real staging execution uses the separate opt-in runner and explicit reviewed scope; no hosted writes or email run as part of ordinary CI.

For the current staging target, recorded deployment identity, Vercel hosting access and commands for the separate testing framework, use the [test framework handoff](docs/TEST_FRAMEWORK_HANDOFF.md). A push starts repository CI; hosted acceptance and the external framework are separate runs.

See the [architecture](architecture.md), [engineering case study](docs/ENGINEERING_CASE_STUDY.md), [operations guide](docs/OPERATIONS.md), [staging integration guide](docs/INTEGRATION_TESTING.md), [release report](docs/V1_RELEASE_REPORT.md) and [remaining completion checklist](docs/V1_COMPLETION_PLAN.md). Payments and fulfillment remain simulated; cross-device carts and payment-provider integration are deferred.
