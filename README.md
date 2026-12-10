# Enterprise Next.js Template

A production-ready, enterprise-grade Next.js 16 starter template with a complete **authentication domain**, **TanStack Query**, **Zustand**, **shadcn/ui**, **Vitest**, **Playwright**, and **GitHub Actions CI/CD** — ready to clone and ship.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Starting a New Project](#starting-a-new-project)
- [Environment Variables](#environment-variables)
- [Architecture](#architecture)
  - [Two-Layer Auth Security](#two-layer-auth-security)
  - [BFF Route Handlers](#bff-route-handlers)
  - [Server State vs. UI State](#server-state-vs-ui-state)
- [Adding a New Feature Domain](#adding-a-new-feature-domain)
- [Testing](#testing)
- [CI/CD Pipeline](#cicd-pipeline)
- [Available Scripts](#available-scripts)

---

## Tech Stack

| Category           | Technology                                                              |
| ------------------ | ----------------------------------------------------------------------- |
| **Framework**      | Next.js 16 (App Router, Turbopack, React Compiler)                      |
| **Language**       | TypeScript 6 (strict mode) + typed routes                               |
| **Styling**        | Tailwind CSS v4 (CSS-first) + shadcn/ui (Nova preset)                   |
| **Theming**        | `next-themes` (Light, Dark, System) + TweakCN Presets + Live Customizer |
| **UI Components**  | shadcn/ui + Radix UI + Lucide Icons                                     |
| **Server State**   | TanStack Query v5 (+ RSC prefetching)                                   |
| **UI State**       | Zustand v5                                                              |
| **Forms**          | React Hook Form + Zod v4                                                |
| **HTTP Client**    | Axios (with refresh token interceptor)                                  |
| **Auth**           | httpOnly cookies + `jose` (HS256 secret or JWKS)                        |
| **Env Validation** | T3 Env (`@t3-oss/env-nextjs`)                                           |
| **Unit Tests**     | Vitest + Testing Library                                                |
| **E2E Tests**      | Playwright (Chromium, Firefox, Mobile)                                  |
| **Formatting**     | Prettier + prettier-plugin-tailwindcss                                  |
| **Git Hooks**      | Husky + lint-staged                                                     |
| **CI/CD**          | GitHub Actions (5-step pipeline) + Dependabot                           |

---

## Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout with ThemeProvider, QueryProvider, Toaster
│   ├── page.tsx                  # Root page → redirects to /dashboard
│   ├── globals.css               # Tailwind v4 + shadcn CSS variables
│   ├── error.tsx                 # Global error boundary (client)
│   ├── (auth)/
│   │   ├── login/page.tsx           # Login page
│   │   ├── register/page.tsx        # Registration page
│   │   └── forgot-password/page.tsx # Password reset request
│   ├── (dashboard)/
│   │   ├── layout.tsx        # ⚠️ Authoritative JWT check + Shell
│   │   ├── dashboard/page.tsx# Dashboard metrics
│   │   ├── users/page.tsx    # Data Table CRUD & RBAC showcase
│   │   ├── profile/page.tsx  # User Profile & Password settings
│   │   └── settings/page.tsx # Settings blueprint
│   └── api/
│       ├── auth/
│       │   ├── login/route.ts           # BFF: validates + sets cookie
│       │   ├── register/route.ts        # BFF: account registration
│       │   ├── forgot-password/route.ts # BFF: reset instructions
│       │   ├── profile/route.ts         # BFF: get/patch profile
│       │   ├── change-password/route.ts # BFF: update password
│       │   ├── logout/route.ts          # BFF: clears cookies
│       │   └── refresh/route.ts         # BFF: token refresh
│       └── users/
│           ├── route.ts                 # BFF: search, filter, paginate, create
│           └── [id]/route.ts            # BFF: get, patch, delete user
├── config/
│   └── site.ts                   # App name + description (branding source of truth)
├── components/
│   ├── ui/                       # shadcn/ui primitives (dialog, sheet, table, select, chart, item, etc.)
│   ├── shared/                   # Reusable cross-feature utilities
│   │   ├── confirm-dialog.tsx    # Generic destructive/action confirmation
│   │   ├── delta.tsx             # Numeric delta trend indicator (+/- with badges)
│   │   ├── role-guard.tsx        # <Can> and <RoleGuard> authorization components
│   │   ├── brand-mark.tsx        # App logo mark (sidebar + auth pages)
│   │   └── theme-customizer.tsx  # TweakCN theme customizer & CSS exporter
│   ├── layouts/                  # App shell components (@efferd/dashboard-4)
│   │   ├── nav-config.ts         # Sidebar nav item/group types (items live in app-sidebar.tsx)
│   │   ├── app-shell.tsx         # Root layout shell with SidebarProvider & SidebarInset
│   │   ├── app-sidebar.tsx       # Floating collapsible sidebar with left-anchored icons & RBAC nav
│   │   ├── app-header.tsx        # Top header with trigger, breadcrumbs, notifications & user profile
│   │   ├── nav-group.tsx         # Collapsible grouped navigation (dropdown on collapsed icon mode)
│   │   ├── nav-user.tsx          # User profile dropdown with role badge & logout
│   │   ├── app-breadcrumbs.tsx   # Dynamic pathname-aware breadcrumbs
│   │   ├── custom-sidebar-trigger.tsx # Sidebar toggle with tooltip & ⌘B shortcut
│   │   └── latest-change.tsx     # Dismissible update / changelog card with accordion transition
│   └── dashboard/                # Analytics & Dashboard widgets (@efferd/dashboard-4)
│       ├── dashboard.tsx         # Master responsive dashboard grid layout
│       ├── stats.tsx             # KPI metric cards (Total revenue, Orders, AOV, Conversion)
│       ├── revenue-chart.tsx     # Interactive area chart with gradient fill & timeframe filter
│       ├── revenue-chart-data.ts # Demo revenue data generator
│       ├── refund-return-rate-chart.tsx # Daily refund rate line chart
│       ├── category-rank-chart.tsx      # Monochromatic category share donut chart
│       └── quick-actions.tsx     # Shortcuts list card with action items
├── features/
│   ├── auth/                     # Auth feature domain
│   │   ├── api/                  # Query keys, mutations, queries
│   │   ├── components/           # Login, Register, Forgot Password, Profile forms
│   │   └── types/index.ts        # Zod v4 schemas + TypeScript types
│   └── users/                    # Users CRUD & Data Table showcase
│       ├── api/                  # Query keys, useUsers, useCreateUser, etc.
│       ├── components/           # UserTable, UserFormDialog
│       └── types/index.ts        # Zod schemas + User entity types
├── lib/
│   ├── api-client.ts             # Axios instance + refresh interceptor (client only)
│   ├── api-response.ts           # apiSuccess/apiError + response envelope types (server)
│   ├── format-api-error.ts       # formatApiError() for toasts (client)
│   ├── backend-fetch.ts          # backendFetch() — the only way to call the backend (server-only)
│   ├── authorize.ts              # authorize(permission) guard for Route Handlers (server-only)
│   ├── auth-cookies.ts           # set/clear auth cookies (server-only)
│   ├── auth-bypass.ts            # Dev-only AUTH_BYPASS flag + fake admin user
│   ├── safe-redirect.ts          # Validates ?next= targets after login
│   ├── formater.ts               # Number, currency, and chart date formatters
│   ├── get-query-client.ts       # Singleton QueryClient (React cache)
│   ├── rbac.ts                   # Role & Permission definitions + matrix
│   ├── theme.ts                  # TweakCN presets registry & CSS generator
│   ├── verify-session.ts         # jose JWT verification (server-only)
│   └── utils.ts                  # cn(), formatDate(), etc.
├── hooks/
│   ├── use-mobile.ts             # Mobile breakpoint hook (used by shadcn sidebar)
│   └── use-permissions.ts        # Authorization hook for Client Components
├── providers/
│   ├── query-provider.tsx        # TanStack Query provider
│   └── theme-provider.tsx        # next-themes + TweakCN preset sync provider
├── store/
│   └── ui.store.ts               # Zustand UI store (TweakCN preset, radius)
├── test/                         # Vitest setup + 'server-only' stub
├── proxy.ts                      # ⚠️ Next.js 16 proxy (NOT middleware.ts)
└── env.ts                        # T3 Env schema (validated at startup)

e2e/
└── auth.spec.ts                  # Playwright E2E tests

.github/
└── workflows/
    └── ci.yml                    # GitHub Actions: Lint→TS→Test→Build→E2E
```

---

## Getting Started

### 1. Clone and install

Requires Node.js 22+ (pinned in `.nvmrc`; CI reads the same file).

```bash
git clone <your-repo-url> my-app
cd my-app
nvm use        # optional, picks the version from .nvmrc
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:

```env
BACKEND_API_URL=http://localhost:4000/v1
JWT_JWKS_URL=http://localhost:4000/.well-known/jwks.json
JWT_ISSUER=http://localhost:4000
JWT_AUDIENCE=web
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3000/api
ALLOWED_ORIGINS=http://localhost:3000
```

These values match the paired backend [`nest-boilerplate`](../nest-boilerplate) running locally (`npm run start:dev` there, seeded admin `admin@example.com` / `change-me-please`). With JWKS, this server never holds a key that can mint tokens. For a backend that signs with HS256 instead, set `JWT_SECRET` (the **same** secret as the backend) and leave `JWT_JWKS_URL` empty.

### 3. Start developing

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to `/dashboard`, then to `/login` if unauthenticated.

> **No backend yet?** Set `AUTH_BYPASS=true` in `.env.local` to skip login and browse the dashboard as a fake admin user. It only works with `npm run dev` (`NODE_ENV=development`).

---

## Starting a New Project

After cloning the template:

- [ ] **Branding** — set `name` and `description` in `src/config/site.ts`, replace the logo in `src/components/shared/brand-mark.tsx` and the favicon `src/app/icon.svg`, rename `name` in `package.json`
- [ ] **Environment** — `cp .env.example .env.local`, point `BACKEND_API_URL` / `JWT_JWKS_URL` at your backend
- [ ] **Backend contract** — built for `nest-boilerplate`; another backend must match the contract in `AGENTS.md` (or adjust `src/app/api/*`). Regenerate response types with `npm run api:types`
- [ ] **Roles & permissions** — adjust `ROLES` / `PERMISSIONS` / `ROLE_PERMISSIONS` in `src/lib/rbac.ts`
- [ ] **Navigation** — replace the placeholder items in `navGroups` (`src/components/layouts/app-sidebar.tsx`)
- [ ] **Mock code** — replace or delete everything marked `⚠️ MOCK` (`grep -rn "MOCK" src`)
- [ ] **CSP** — add any third-party origins (analytics, CDN, error tracking) in `next.config.ts`
- [ ] **JWT mode** — prefer `JWT_JWKS_URL` if the backend exposes a JWKS; set `JWT_ISSUER` / `JWT_AUDIENCE`
- [ ] **Rate limiting** — make sure login / forgot-password are rate-limited by the backend or platform (WAF)
- [ ] **CI** — update `ALLOWED_ORIGINS` / URLs in `.github/workflows/ci.yml` if needed

---

## Environment Variables

| Variable                      | Side   | Description                                                                                                                                          |
| ----------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BACKEND_API_URL`             | Server | Backend base URL incl. version (e.g. `http://localhost:4000/v1`)                                                                                     |
| `JWT_SECRET`                  | Server | HS256 secret to verify JWT signatures (min 32 chars). Required unless `JWT_JWKS_URL` is set                                                          |
| `JWT_JWKS_URL`                | Server | JWKS endpoint for RS256/ES256/EdDSA tokens (preferred; takes precedence over `JWT_SECRET`)                                                           |
| `JWT_ISSUER` / `JWT_AUDIENCE` | Server | Optional — reject tokens with a different `iss` / `aud`                                                                                              |
| `ACCESS_TOKEN_TTL`            | Server | Access token lifetime in seconds (default: `900`)                                                                                                    |
| `REFRESH_TOKEN_TTL`           | Server | Refresh token lifetime in seconds (default: `604800`)                                                                                                |
| `TRUSTED_DEVICE_TTL`          | Server | "Don't ask for 2FA on this device" cookie lifetime in seconds (default: `2592000`, 30 days)                                                          |
| `TRUSTED_PROXY_COUNT`         | Server | Proxies in front of Next that append to `X-Forwarded-For` (default `1`). The browser's IP is forwarded to the backend for rate limits and audit logs |
| `APP_VERSION`                 | Server | Version reported by `/api/health` (set by the release build; default `dev`)                                                                          |
| `ALLOWED_ORIGINS`             | Server | Comma-separated list of allowed CORS origins                                                                                                         |
| `AUTH_BYPASS`                 | Server | Dev only: `true` skips login and acts as a fake admin. Ignored unless `NODE_ENV=development`                                                         |
| `NEXT_PUBLIC_APP_URL`         | Client | Public-facing app URL                                                                                                                                |
| `NEXT_PUBLIC_API_URL`         | Client | Public-facing BFF API URL (usually `<APP_URL>/api`)                                                                                                  |

All variables are validated at startup via **T3 Env** (`src/env.ts`). The app will throw a descriptive error at boot if any are missing or malformed.

---

## Architecture

### Two-Layer Auth Security

This template implements a deliberate two-layer auth pattern:

```
Request → [Layer 1: proxy.ts] → [Layer 2: dashboard layout]
```

**Layer 1 — `src/proxy.ts` (Thin Check)**

- Checks cookie _existence_ only (is `access_token` cookie set?)
- Performs CSRF origin validation on mutating requests
- Does **NOT** verify JWT signatures (prevents logout loops)
- Redirects to `/login` if cookie is missing

**Layer 2 — `src/app/(dashboard)/layout.tsx` (Authoritative Check)**

- Calls `verifySession()` which uses `jose` to verify: signature + algorithm + expiry
- Even if Layer 1 is bypassed, this layer catches invalid tokens
- Redirects to `/login` if token is invalid or expired

> ⚠️ **Never** do JWT verification in `proxy.ts`. Keep it thin. Put authoritative checks in Server Component layouts.

### BFF Route Handlers

Route Handlers under `src/app/api/` act as a **Backend For Frontend (BFF)** proxy. Every handler follows the same shape:

```ts
export async function POST(request: NextRequest) {
  const auth = await authorize('products:create'); // 401 / 403
  if (!auth.ok) return auth.response;

  const result = createProductSchema.safeParse(await request.json().catch(() => null));
  if (!result.success) return apiError('Validation failed', 422, 422, result.error.issues);

  try {
    const res = await backendFetch('/products', { method: 'POST', json: result.data });
    return forwardBackendResponse(res); // unwraps the backend envelope; 4xx pass-through, 5xx → 502
  } catch (error) {
    return backendErrorResponse(error); // timeout → 504
  }
}
```

- Most handlers are one call: `proxyToBackend(request, { permission, method, path, body })` (`src/lib/backend-proxy.ts`) does all of the above
- `authorize()` enforces RBAC on the server — `<Can>` in the UI only hides buttons
- `backendFetch()` adds the Bearer token from the httpOnly cookie, a timeout, and `no-store`
- Responses always use the envelope `{ success, data?, error?, meta? }`
- Auth routes set/clear `httpOnly` cookies via `auth-cookies.ts` — **the client JS never touches tokens directly**

> Errors keep the backend's stable `error.code` (e.g. `AUTH_ACCOUNT_LOCKED`, `CONCURRENCY_CONFLICT`); branch on it in the UI with `apiErrorCode()` (`src/lib/format-api-error.ts`), never on messages.

The refresh token cookie is path-restricted to `/api/auth/refresh` only, so it can never be sent to other endpoints accidentally.

### Server State vs. UI State

| Concern                      | Where it lives                                   |
| ---------------------------- | ------------------------------------------------ |
| User profile, API data       | TanStack Query (`useCurrentUser`, etc.)          |
| Sidebar open/collapsed       | shadcn `SidebarProvider` (`useSidebar()`)        |
| Light / dark / system mode   | `next-themes` (`useTheme()`)                     |
| TweakCN color preset, radius | Zustand `useUIStore` (persisted to localStorage) |

> **Rule:** Never put API responses or auth state in Zustand. Use TanStack Query for all server/remote state.

#### RSC Prefetching Pattern

Server Components prefetch data so Client Components get it instantly (no loading flash):

```tsx
// In a Server Component (page.tsx or layout.tsx):
const queryClient = getQueryClient();
await queryClient.prefetchQuery({
  queryKey: authKeys.currentUser(),
  queryFn: getCurrentUserServer,
});

return (
  <HydrationBoundary state={dehydrate(queryClient)}>
    <ClientComponent /> {/* ← receives data from cache, no loading state */}
  </HydrationBoundary>
);
```

---

## Adding a New Feature Domain

Copy the structure of the `users` feature (it is the full CRUD reference), but use `backendFetch()` in its Route Handlers instead of the mock. The step-by-step checklist that AI agents follow lives in [`AGENTS.md`](./AGENTS.md#adding-a-feature-domain-eg-products).

```
src/features/products/
├── api/
│   ├── query-keys.ts        # productKeys factory
│   ├── server-fetch.ts      # Server-only fetch functions
│   ├── use-queries.ts       # useProducts(), useProduct(id)
│   └── use-mutations.ts     # useCreateProduct(), useDeleteProduct()
├── components/
│   └── product-form.tsx
└── types/
    └── index.ts             # Zod schemas + TS types
```

**Checklist:**

- [ ] Define Zod schemas in `types/index.ts`
- [ ] Create query key factory in `api/query-keys.ts`
- [ ] BFF Route Handler in `src/app/api/products/route.ts`: `authorize()` → Zod → `backendFetch()`
- [ ] Add `products:*` permissions to `src/lib/rbac.ts`
- [ ] Server-side fetch in `api/server-fetch.ts` with `backendFetch()` (never Axios)
- [ ] Client-side hooks in `api/use-queries.ts` and `api/use-mutations.ts` (Axios via `apiClient`)
- [ ] Page in `src/app/(dashboard)/products/page.tsx`, prefetched with `HydrationBoundary`
- [ ] Nav item in `navGroups` (`src/components/layouts/app-sidebar.tsx`), with `roles` if restricted
- [ ] Unit tests for schemas and query keys
- [ ] At most one smoke test in `e2e/` (see E2E Strategy)

---

## Testing

### Unit Tests (Vitest)

```bash
# Run all unit tests
npm run test:unit

# Run in watch mode (during development)
npm run test:unit:watch
```

Tests are in `src/**/__tests__/` directories. Coverage report is generated in `coverage/`.

**Coverage scope** (files measured, 80% threshold):

- `src/features/**/types/`
- `src/features/**/api/query-keys.ts`
- `src/lib/*` helpers (utils, rbac, theme, api-response, format-api-error, formater, authorize, backend-fetch, ...)

> App Router files, components, `proxy.ts`, `verify-session.ts`, and browser-only code are excluded — they're covered by Playwright. `server-only` is aliased to a stub in `vitest.config.ts` so server helpers can be unit-tested with mocks.

### E2E Tests (Playwright)

```bash
# Install browsers (first time only)
npx playwright install --with-deps chromium

# Run all E2E tests
npm run test:e2e

# Open Playwright UI
npm run test:e2e:ui
```

E2E tests cover:

- Login form validation
- Protected route redirects
- Root route navigation
- Logout button accessibility
- With a real backend (`e2e/backend.spec.ts`, skipped unless `E2E_BACKEND=1`): admin login → users list, audit log

```bash
# nest-boilerplate running on :4000 with its seeded admin
E2E_BACKEND=1 npx playwright test --project=chromium
```

### E2E Strategy (Hybrid)

E2E testing is split between this repo and a separate Playwright repo:

|            | This repo (`e2e/`)                                       | Separate Playwright repo                   |
| ---------- | -------------------------------------------------------- | ------------------------------------------ |
| **Scope**  | Smoke: auth, proxy/session redirects, 1–2 critical paths | Full regression, business flows, cross-app |
| **Target** | Local build in CI                                        | Staging / preview deployment URL           |
| **When**   | Every PR (merge gate)                                    | Nightly / post-deploy                      |
| **Size**   | ~10–20 tests, < 1 min                                    | Unlimited                                  |

Rules:

- Keep `e2e/` small — it guards the security layers (`proxy.ts`, `verifySession()`, Route Handlers) that are excluded from Vitest coverage.
- Treat selectors (`id`, `aria-label`, labels, `data-testid`) as a contract with the external repo; coordinate before renaming them.
- The external suite uses real test accounts on staging — never `AUTH_BYPASS`.

To trigger the external suite after a deploy, add a step like this to your deploy workflow:

```yaml
- name: Trigger regression suite
  uses: peter-evans/repository-dispatch@v3
  with:
    token: ${{ secrets.E2E_REPO_TOKEN }} # PAT with access to the E2E repo
    repository: your-org/your-app-e2e
    event-type: app-deployed
    client-payload: '{"sha": "${{ github.sha }}", "base_url": "${{ steps.deploy.outputs.url }}"}'
```

The E2E repo listens with `on: repository_dispatch: types: [app-deployed]` and sets `PLAYWRIGHT_BASE_URL` from `github.event.client_payload.base_url`.

---

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push to `main` and on all pull requests:

```
1. Lint          — ESLint, Prettier check, npm audit (prod deps, high+)
2. TypeScript    — next typegen && tsc --noEmit, backend contract types
3. Unit Tests    — Vitest with coverage (incl. the backend contract test)
4. Build         — next build (validates the full app)
5. E2E Tests     — Playwright on Chromium against the built app
6. Docker image  — builds the production image (not pushed)
```

**Releases** (`.github/workflows/release.yml`): release-please keeps a release PR up to date from Conventional Commits; merging it tags `vX.Y.Z`, writes `CHANGELOG.md` and publishes `ghcr.io/<owner>/<repo>:X.Y.Z`. `NEXT_PUBLIC_*` are baked in at build time — set the repository variables `NEXT_PUBLIC_APP_URL` / `NEXT_PUBLIC_API_URL` for the target environment.

**Docker** (`Dockerfile`): standalone server, Node 22 alpine, non-root, `HEALTHCHECK` on `GET /api/health` (`{ status, version }`, public, never calls the backend). Server variables (`BACKEND_API_URL`, `JWT_*`, ...) are read at runtime:

```bash
docker build -t web --build-arg NEXT_PUBLIC_APP_URL=https://app.example.com \
  --build-arg NEXT_PUBLIC_API_URL=https://app.example.com/api .
docker run -p 3000:3000 --env-file .env.production web
```

`contract-drift.yml` (daily) opens an issue when the backend's `openapi.json` differs from `contract/openapi.json`.

Each step requires the previous to succeed. Build artifacts are passed from the Build step to the E2E step.

Dependabot (`.github/dependabot.yml`) opens weekly npm update PRs (minor/patch grouped) and monthly GitHub Actions updates.

---

## Available Scripts

| Command                   | Description                                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`             | Start development server (Turbopack)                                                                                           |
| `npm run build`           | Build for production                                                                                                           |
| `npm run start`           | Start production server                                                                                                        |
| `npm run lint`            | Run ESLint                                                                                                                     |
| `npm run format`          | Format all files with Prettier                                                                                                 |
| `npm run format:check`    | Check formatting (used in CI)                                                                                                  |
| `npm run typecheck`       | Generate route types + run `tsc`                                                                                               |
| `npm run test:unit`       | Run Vitest with coverage                                                                                                       |
| `npm run test:unit:watch` | Run Vitest in watch mode                                                                                                       |
| `npm run test:e2e`        | Run Playwright E2E tests                                                                                                       |
| `npm run test:e2e:ui`     | Open Playwright UI mode                                                                                                        |
| `npm run api:types`       | Generate `src/types/backend-api.ts` from the contract snapshot (`contract/openapi.json`); `-- --check` fails when stale        |
| `npm run contract:pull`   | Copy the backend's `openapi.json` into `contract/` (default `../nest-boilerplate/openapi.json`, or a URL) and regenerate types |
| `npm run contract:check`  | Types, RBAC and error codes vs the backend contract                                                                            |

---

## License

MIT
