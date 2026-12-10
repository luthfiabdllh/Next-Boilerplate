<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

<!-- BEGIN:project-conventions -->

# Project-Specific Conventions

This is an enterprise Next.js 16 template. The following decisions are **final and must not be changed** without explicit user approval.

## Agent Workflow

### Definition of done

Run before reporting any task as finished:

```bash
npm run typecheck && npm run lint && npm run format:check && npm run test:unit
```

(`typecheck` runs `next typegen` first, so route types are validated too. Fix formatting with `npm run format`. `test:unit` includes the backend contract test.)

- Also run `npm run contract:check` after `npm run contract:pull` or when touching `src/lib/rbac.ts`, error-code handling, or `src/types/backend-api.ts`.

- Also run `npx playwright test --project=chromium` when touching `proxy.ts`, `verify-session.ts`, `authorize.ts`, `auth-cookies.ts`, `src/app/api/auth/*`, the login page, or `(dashboard)/layout.tsx` (first time: `npx playwright install chromium`).
- Also run `npm run build` when changing `next.config.ts`, `src/env.ts`, or route structure.

### Adding a feature domain (e.g. `products`)

`users` is the reference CRUD feature (table, filters, dialog, RBAC, optimistic locking), wired to the real backend. Copy it.

1. `src/features/products/types/index.ts` — Zod schemas + inferred types (+ `__tests__/schema.test.ts`).
2. `src/features/products/api/query-keys.ts` — key factory like `usersKeys` (+ test).
3. `src/app/api/products/route.ts` (+ `[id]/route.ts`) — BFF: `proxyToBackend(request, { permission, method, path, body })` from `src/lib/backend-proxy.ts` (= `authorize()` → Zod → `backendFetch()` → `forwardBackendResponse()`). Dynamic params: `ctx: RouteContext<'/api/products/[id]'>`.
4. `src/features/products/api/use-queries.ts` / `use-mutations.ts` — `apiClient` + TanStack Query; invalidate with the key factory.
5. `src/features/products/api/server-fetch.ts` (optional, `server-only`) — `backendFetch()` for RSC prefetch with `HydrationBoundary`.
6. `src/features/products/components/` — forms/tables; wrap actions in `<Can permission="...">`.
7. `src/app/(dashboard)/products/page.tsx` — server-side `hasPermission(session?.role, 'products:read')`.
8. `src/lib/rbac.ts` — add `products:*` to `PERMISSIONS` and `ROLE_PERMISSIONS`.
9. `src/components/layouts/app-sidebar.tsx` — add the nav item to `navGroups` (set `roles` if restricted; types in `nav-config.ts`).
10. `e2e/` — at most one smoke test (see E2E strategy below).

### Mock / demo code

Everything marked `⚠️ MOCK` (`grep -rn "MOCK" src`) is demo data to replace per project: dashboard widgets in `src/components/dashboard/`. Placeholder sidebar items (Orders, Products, ...) point to `/dashboard`. Branding: app name/description in `src/config/site.ts`, logo in `src/components/shared/brand-mark.tsx`, favicon in `src/app/icon.svg` — never hard-code the app name elsewhere.

### Backend contract

The BFF is built for **`nest-boilerplate`** (`BACKEND_API_URL=http://localhost:4000/v1`). Rules:

Cross-repo configuration (which env vars must match the backend), staging and upgrade rules: `nest-boilerplate/docs/orkestrasi.md`.

- Every backend response is an envelope `{ success, data, error: { code, message, details?, requestId }, meta? }`. Read it with `readBackendData()` / `forwardBackendResponse()` (`src/lib/backend-fetch.ts`) — never `res.json()` directly.
- `error.code` is a stable string (`AUTH_INVALID_CREDENTIALS`, `AUTH_ACCOUNT_LOCKED` 423, `AUTH_EMAIL_NOT_VERIFIED` 403, `AUTH_MFA_CODE_INVALID`, `CONCURRENCY_CONFLICT` 409, `VERSION_REQUIRED` 428, `VALIDATION_FAILED` 422, ...). The BFF passes it through; client code branches with `apiErrorCode()`.
- Updates send the entity's `version` (optimistic locking): missing → 428, stale → 409 `CONCURRENCY_CONFLICT` (reload and retry).
- `backendFetch()` forwards the browser's IP as `X-Forwarded-For` (`src/lib/client-ip.ts`, `TRUSTED_PROXY_COUNT`); the backend must trust the BFF's address (`TRUST_PROXY`), otherwise all users share one rate-limit budget.
- Lists: offset meta `{ page, limit, total, totalPages }`; the audit log uses cursor meta `{ limit, nextCursor }`.
- **Contract snapshot** `contract/openapi.json` = the backend's `openapi.json` (routes, schemas, plus `x-rbac` and `x-error-codes`). When the backend changes: `npm run contract:pull` (default `../nest-boilerplate/openapi.json`, or a URL), then `npm run contract:check` and adapt the app until it passes. Never edit the snapshot or `src/types/backend-api.ts` by hand.
- `contract:check` = `src/types/backend-api.ts` regenerated from the snapshot must be identical, `src/lib/rbac.ts` must equal `x-rbac`, and every error code the app handles (`apiErrorCode(...) === '…'`, `OAUTH_ERROR_MESSAGES`, codes in BFF responses/redirects) must be in `x-error-codes` or in `BFF_ERROR_CODES` (`src/lib/error-codes.ts`, codes the BFF itself creates). CI runs it; `contract-drift.yml` opens an issue when the backend's main branch has a newer snapshot.

Sign-in (`POST /auth/login`, `/auth/oauth/:provider`, `/auth/mfa/verify`) returns a step:

| `status`             | Backend also returns           | BFF does                                                                       |
| -------------------- | ------------------------------ | ------------------------------------------------------------------------------ |
| `authenticated`      | tokens, user, `trustedDevice?` | sets auth cookies (+ trusted-device cookie) → `{ status, user }`               |
| `mfa_required`       | `mfaToken`                     | stores it in an httpOnly cookie (path `/api/auth/mfa`) → `{ status }`          |
| `mfa_setup_required` | `mfaToken`                     | same; the client runs forced setup (`/api/auth/mfa/enroll/start` → `/confirm`) |

Cookies (all `httpOnly`, via `auth-cookies.ts`): `access_token`, `refresh_token` (path `/api/auth/refresh`), MFA challenge (path `/api/auth/mfa`), trusted device (path `/api/auth`, `TRUSTED_DEVICE_TTL`), OAuth transaction (path `/api/auth/oauth`, 10 min, single use).

OAuth (Google): `GET /api/auth/oauth/[provider]?next=` builds state + nonce + PKCE and redirects to the provider; the callback checks `state` and posts `{ code, codeVerifier, redirectUri, nonce }` to the backend, then redirects to `next`, `/login?step=<mfa status>`, or `/login?error=<CODE>`. The redirect URI is `<NEXT_PUBLIC_APP_URL>/api/auth/oauth/<provider>/callback` — register it with the provider and in the backend's allow-list. The button only shows when `/auth/oauth/providers` lists the provider.

Pages opened from backend emails (public in `proxy.ts`): `/verify-email?token=`, `/reset-password?token=` (`&setup=1` for a first password), `/accept-invite?token=`.

JWTs (RS256 via `JWT_JWKS_URL`, issuer/audience checked) carry `userId`, `email`, `role`, `name`, `sid`. `JWT_SECRET` (HS256) remains only for other backends.

## Proxy, NOT Middleware

- The file `src/proxy.ts` uses a **named export `proxy()`** — this is the Next.js 16 convention.
- **DO NOT create `middleware.ts`** — it is deprecated in Next.js 16.
- `proxy.ts` does thin checks only (cookie existence + CSRF origin). **Never add JWT verification here.**
- JWT verification lives exclusively in `src/lib/verify-session.ts`. It is called from Server Component layouts/pages and, via `authorize()`, from Route Handlers.

## Two-Layer Auth Pattern

1. **Layer 1 — `src/proxy.ts`**: Cookie existence check only. No `jose`, no JWT decode.
2. **Layer 2 — `src/app/(dashboard)/layout.tsx`**: Calls `verifySession()` for cryptographic JWT check.

Violating this separation causes logout loops or security gaps.

**Dev bypass:** `AUTH_BYPASS=true` (see `src/lib/auth-bypass.ts`) skips both layers and returns a fake admin from `verifySession()` / `getCurrentUserServer()`. It is only active when `NODE_ENV=development` — never rely on it elsewhere or add other bypass paths.

## File Structure

- All source code is under `src/`. Do **not** create files at the root `app/` level.
- Feature domains go in `src/features/<domain>/` (see "Adding a feature domain" above).
- shadcn/ui components live in `src/components/ui/` — **do not modify them directly**; override via className props. Add new ones with `npx shadcn@latest add <name>` (the CLI is intentionally not a dependency). They are excluded from Prettier to stay as generated.

## React & Routing

- **React Compiler is on** (`reactCompiler: true`): do not add `useMemo` / `useCallback` / `React.memo` for performance — the compiler memoizes automatically. Use them only when referential identity is semantically required.
- **Typed routes are on** (`typedRoutes: true`): `<Link href>` and `router.push()` are checked against real routes. Type route-holding values as `Route` (`import type { Route } from 'next'`). Cast with `as Route` only after runtime validation (e.g. `safeRedirectPath()`).

## API Client Rules

- **Client Components / hooks**: Use `apiClient` from `src/lib/api-client.ts` (Axios). Base URL points to `/api/*` (BFF layer), NOT the backend directly.
- **Server Components / Route Handlers**: Call the backend only through `backendFetch()` from `src/lib/backend-fetch.ts` (native `fetch` + Bearer token from cookie + timeout). Never import Axios here.
- **Every Route Handler starts with `authorize('<permission>')`** (or `authorize()` for "any logged-in user") from `src/lib/authorize.ts`. `<Can>` / `usePermissions` only hide UI — they are not security.
- **Response envelope**: Route Handlers return `apiSuccess()` / `apiError()` from `src/lib/api-response.ts` → `{ success, data?, error?, meta? }`. Map backend failures with `backendErrorFromResponse()` / `backendErrorResponse()`.
- Client code may only `import type` from `api-response.ts`; show errors with `formatApiError()` from `src/lib/format-api-error.ts`.
- `verify-session.ts`, `authorize.ts`, `backend-fetch.ts`, `auth-cookies.ts` are `'server-only'` — never import them from Client Components.

## State Management

- **Server/remote state** → TanStack Query. Never store API responses in Zustand.
- **UI preferences** (TweakCN color preset, radius) → `src/store/ui.store.ts` (Zustand).
- Sidebar open/collapsed → shadcn `SidebarProvider` / `useSidebar()`. Light/dark mode → `next-themes` / `useTheme()`. Do not duplicate either in Zustand.
- QueryClient singleton: always use `getQueryClient()` from `src/lib/get-query-client.ts` in Server Components.

## RSC Prefetching

Always use `HydrationBoundary` + `dehydrate()` when prefetching in Server Components:

```tsx
const queryClient = getQueryClient();
await queryClient.prefetchQuery({ queryKey: ..., queryFn: ... });
return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>;
```

## Zod

- This project uses **Zod v4**. Use `z.email()` as a top-level validator (NOT `.string().email()`).
- Use `error.issues` (not `error.errors`) — it was renamed in Zod v4.

## Tailwind CSS v4

- This project uses **Tailwind v4 CSS-first** syntax.
- Do NOT use `@apply` with semantic utility classes (like `border-border`) inside `@layer base` — it causes build errors. Use raw CSS variables instead.
- CSS custom properties are mapped to Tailwind tokens via `@theme inline` in `src/app/globals.css`.
- **CSS variable syntax in utilities**: Always use parentheses for arbitrary variables like `w-(--sidebar-width)` or `w-[var(--sidebar-width)]`. Do NOT write `w-[--sidebar-width]` because Tailwind v4 compiles it into invalid CSS `width: --sidebar-width;` which browsers discard.

## Sidebar & App Shell Architecture

- The sidebar uses `collapsible="icon"` with left-anchored geometry. Buttons and icons must stay left-aligned (`justify-start px-2`) so icons do not jump horizontally during expand/shrink animations.
- Easing for sidebar transitions should use `duration-300 ease-in-out` across container width, padding, and text opacity/max-width.
- Grouped nav items with children in `nav-group.tsx` render an accordion `<Collapsible>` in expanded mode, and switch to a floating `<DropdownMenu>` when collapsed to icon mode.
- Update/changelog widgets in the sidebar footer (`latest-change.tsx`) must animate `max-h` and `opacity` to fold neatly during icon mode.

## Dashboard & Analytics

- Widgets live in `src/components/dashboard/` and are composed inside `dashboard.tsx`.
- Analytics charts (Recharts) use the monochrome theme ramp `hsl(var(--chart-1))` … `hsl(var(--chart-5))` (most → least prominent; inverted between light and dark in `globals.css`). Never hard-code hex colors — charts must work in both themes.
- Reference the raw `--chart-N` variables, not `--color-chart-N`: with `@theme inline`, Tailwind only emits `--color-*` tokens that a utility class uses.
- Put series colors in `ChartConfig` and read them back as `var(--color-<key>)` (set by `ChartContainer`), so the line/area/slice and its legend/tooltip share one source.
- Formatters for currency, percentages, and dates live in `src/lib/formater.ts` with unit tests.

## Cookies / Auth

- Tokens are stored in `httpOnly` cookies. **Never return raw tokens to the client.**
- Set/clear auth cookies only via `src/lib/auth-cookies.ts` (`setAuthCookies`, `clearAuthCookies`).
- The refresh token cookie is path-restricted to `/api/auth/refresh` — do not change this.
- Cookie `maxAge: 0` is the correct way to clear a cookie (do not use `delete`).
- Post-login redirects use `?next=`; always pass it through `safeRedirectPath()` (`src/lib/safe-redirect.ts`) — never redirect to a raw query value.

## Dependencies

- Dependabot opens weekly PRs; CI fails on high/critical vulnerabilities in production dependencies (`npm audit --omit=dev --audit-level=high`).
- Keep `next`, `react`, `react-dom`, `eslint-config-next` pinned to exact versions and upgrade them together.
- **Blocked majors** (do not force): ESLint 10 and TypeScript 7 — `eslint-config-next` 16.5 requires `eslint` ≤ 9 plugins and `typescript < 6.1`. `@types/node` follows the Node major in `.nvmrc`.
- Rate limiting (login, password reset) is **not** done in the BFF — it belongs to the backend or the platform (WAF / edge firewall). Decide per project.

## Security Headers

- CSP and other security headers are set in `next.config.ts` (baseline CSP, no nonces).
- When adding a third-party script, image host, font, or API origin (analytics, CDN, Sentry, ...), add it to the matching CSP directive (`script-src`, `img-src`, `connect-src`, ...) — otherwise the browser blocks it silently. Prefer self-hosting assets.

## Testing

- Unit tests (Vitest): `src/**/__tests__/*.test.ts`. Run with `npm run test:unit`.
- E2E tests (Playwright): `e2e/*.spec.ts`. Run with `npm run test:e2e`.
- Do not place Playwright spec files inside `src/` — Vitest will try to run them and fail.
- `server-only` is aliased to a stub in `vitest.config.ts`, so server helpers can be unit-tested with mocks (see `authorize.test.ts`, `backend-fetch.test.ts`, `verify-session.test.ts`). Tests that use Node crypto/`jose` need `// @vitest-environment node` at the top (jsdom's typed arrays come from another realm).
- `proxy.ts`, Route Handlers, and `api-client.ts` are excluded from Vitest coverage — they are covered by the Playwright smoke suite.
- `e2e/backend.spec.ts` runs against a real `nest-boilerplate` (seeded admin, no 2FA) only when `E2E_BACKEND=1`; it is skipped otherwise.

### E2E strategy (hybrid)

- `e2e/` in this repo is a **smoke suite only**: auth flow, proxy/session redirects, and at most 1–2 critical paths per feature. It gates every PR, so keep it fast (~10–20 tests, < 1 min on Chromium).
- Full regression, business flows, and cross-app scenarios live in a **separate Playwright repo** that runs against staging/preview deployments (nightly or post-deploy). Do not add regression-style tests here.
- Selectors used by E2E (`id`, `aria-label`, accessible labels, `data-testid`) are a **contract** with the external repo. Do not rename or remove them without flagging it — the external suite breaks silently.
- Never rely on `AUTH_BYPASS` in any E2E test; it is dev-only and tests must exercise the real auth layers.

### Selector contract

Used by this repo's `e2e/` and the external regression repo (`Playwright-Boilerplate`). Add to this table when adding a selector a test needs; never rename one without flagging it.

| Area               | Selectors                                                                                                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login              | `#login-email`, `#login-password`, `#login-submit` (aria-label "Sign in"), `#login-email-error`, `#login-password-error`, `[data-testid=login-error]`, `[data-testid=login-unverified]`, `#login-resend-verification`, `#oauth-<provider>`  |
| 2FA at sign-in     | form "Two-factor verification", `#mfa-code` / `#mfa-recovery-code`, `#mfa-remember`, `#mfa-submit`, `#mfa-error`                                                                                                                            |
| 2FA setup          | `[data-testid=mfa-secret]`, `#mfa-setup-code`, `#mfa-setup-submit`, `[data-testid=recovery-codes]`, `#recovery-codes-done`                                                                                                                  |
| Register / forgot  | `#register-name`, `#register-email`, `#register-password`, `#register-confirm-password`, `#register-submit`; `#forgot-email`, `#forgot-submit`                                                                                              |
| Email links        | `/reset-password`: `#reset-password`, `#reset-confirm-password`, `#reset-submit`; `/verify-email`: `[data-testid=verify-email-success]`; `/accept-invite`: `#accept-name`, `#accept-password`, `#accept-confirm-password`, `#accept-submit` |
| Any page           | `html[data-hydrated=true]` — set once React has hydrated; wait for it before typing (`src/components/shared/hydration-marker.tsx`)                                                                                                          |
| Shell              | `#main-content`, `#dashboard-header`, user menu aria-label "User menu for <name>", `#logout-button`                                                                                                                                         |
| Users              | `#users-search`, `#users-role-filter`, `#users-status-filter`, `[data-testid=user-row]` (button "Actions" inside), dialog `#user-name` `#user-email` `#user-role` `#user-status` `#user-form-submit`                                        |
| Invitations        | `#invite-email`, `#invite-role`, `#invite-send`, region "Open invitations", button "Revoke invitation for <email>"                                                                                                                          |
| Profile & security | `#profile-name`, `#profile-email`, `#current-password`, `#new-password`, `#confirm-new-password`, `[data-testid=mfa-status]`, `#mfa-enable`, `#mfa-dialog-code`, `#mfa-disable-password`                                                    |
| Audit log          | form "Audit log filters" (`#audit-filter-action`, `#audit-filter-entityType`, ...), `[data-testid=audit-log-row]`                                                                                                                           |

<!-- END:project-conventions -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
