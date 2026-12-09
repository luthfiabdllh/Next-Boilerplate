<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

<!-- BEGIN:project-conventions -->
# Project-Specific Conventions

This is an enterprise Next.js 16 template. The following decisions are **final and must not be changed** without explicit user approval.

## Proxy, NOT Middleware

- The file `src/proxy.ts` uses a **named export `proxy()`** — this is the Next.js 16 convention.
- **DO NOT create `middleware.ts`** — it is deprecated in Next.js 16.
- `proxy.ts` does thin checks only (cookie existence + CSRF origin). **Never add JWT verification here.**
- JWT verification lives exclusively in `src/lib/verify-session.ts` and is called from Server Component layouts.

## Two-Layer Auth Pattern

1. **Layer 1 — `src/proxy.ts`**: Cookie existence check only. No `jose`, no JWT decode.
2. **Layer 2 — `src/app/(dashboard)/layout.tsx`**: Calls `verifySession()` for cryptographic JWT check.

Violating this separation causes logout loops or security gaps.

**Dev bypass:** `AUTH_BYPASS=true` (see `src/lib/auth-bypass.ts`) skips both layers and returns a fake admin from `verifySession()` / `getCurrentUserServer()`. It is only active when `NODE_ENV=development` — never rely on it elsewhere or add other bypass paths.

## File Structure

- All source code is under `src/`. Do **not** create files at the root `app/` level.
- Feature domains go in `src/features/<domain>/` following the auth feature as a blueprint.
- shadcn/ui components live in `src/components/ui/` — **do not modify them directly**; override via className props.

## API Client Rules

- **Client Components / hooks**: Use `apiClient` from `src/lib/api-client.ts` (Axios). Base URL points to `/api/*` (BFF layer), NOT the backend directly.
- **Server Components / Route Handlers**: Use native `fetch()`. Never import Axios here.
- `src/lib/verify-session.ts` is marked `'server-only'` — do not import it from Client Components.

## State Management

- **Server/remote state** → TanStack Query. Never store API responses in Zustand.
- **UI state** (sidebar, theme) → `src/store/ui.store.ts` (Zustand).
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
- Analytics charts (Recharts) follow a monochromatic palette (`#ffffff`, `#d4d4d8`, `#71717a`, `#3f3f46`, `#27272a`) on dark cards.
- Formatters for currency, percentages, and dates live in `src/lib/formater.ts` with unit tests.

## Cookies / Auth

- Tokens are stored in `httpOnly` cookies. **Never return raw tokens to the client.**
- The refresh token cookie is path-restricted to `/api/auth/refresh` — do not change this.
- Cookie `maxAge: 0` is the correct way to clear a cookie (do not use `delete`).

## Testing

- Unit tests (Vitest): `src/**/__tests__/*.test.ts`. Run with `npm run test:unit`.
- E2E tests (Playwright): `e2e/*.spec.ts`. Run with `npm run test:e2e`.
- Do not place Playwright spec files inside `src/` — Vitest will try to run them and fail.
- Server-only code (proxy.ts, verify-session.ts, Route Handlers, api-client.ts) is excluded from Vitest coverage — these are covered by Playwright.

### E2E strategy (hybrid)

- `e2e/` in this repo is a **smoke suite only**: auth flow, proxy/session redirects, and at most 1–2 critical paths per feature. It gates every PR, so keep it fast (~10–20 tests, < 1 min on Chromium).
- Full regression, business flows, and cross-app scenarios live in a **separate Playwright repo** that runs against staging/preview deployments (nightly or post-deploy). Do not add regression-style tests here.
- Selectors used by E2E (`id`, `aria-label`, accessible labels, `data-testid`) are a **contract** with the external repo. Do not rename or remove them without flagging it — the external suite breaks silently.
- Never rely on `AUTH_BYPASS` in any E2E test; it is dev-only and tests must exercise the real auth layers.
<!-- END:project-conventions -->

