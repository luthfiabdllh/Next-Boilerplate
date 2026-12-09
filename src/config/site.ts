/**
 * Site branding — the single place to rename the app for a new project.
 *
 * Used by: root metadata (`src/app/layout.tsx`), sidebar brand, and auth pages.
 * The logo mark lives in `src/components/shared/brand-mark.tsx` and the
 * favicon in `src/app/icon.svg`.
 */
export const siteConfig = {
  name: 'My App',
  description: 'Admin dashboard built on the enterprise Next.js template.',
} as const;
