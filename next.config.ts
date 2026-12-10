import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';

/**
 * Baseline Content Security Policy (no nonces).
 *
 * Keeps pages statically renderable. `'unsafe-inline'` scripts are required
 * by Next.js and next-themes without nonces. For a stricter nonce-based CSP,
 * see node_modules/next/dist/docs/app/guides/content-security-policy.md
 * (requires dynamic rendering). Add third-party origins (analytics, CDN,
 * Sentry, ...) to the matching directive per project.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? ' ws: wss:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000' }]),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Type-check <Link href> and router.push() against real routes
  typedRoutes: true,
  // Self-contained server for the Docker image (.next/standalone/server.js).
  // Only there: `next start` (local, CI) does not support standalone output.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  // Automatic memoization — avoid hand-written useMemo/useCallback for perf
  reactCompiler: true,
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};

export default nextConfig;
