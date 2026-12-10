import { createEnv } from '@t3-oss/env-nextjs';
import * as z from 'zod';

export const env = createEnv({
  /**
   * Server-side environment variables — never exposed to the browser.
   */
  server: {
    BACKEND_API_URL: z.url(),
    // JWT verification — set JWT_SECRET (HS256) OR JWT_JWKS_URL (RS256/ES256/EdDSA)
    JWT_SECRET: z.string().min(32).optional(),
    JWT_JWKS_URL: z.url().optional(),
    JWT_ISSUER: z.string().min(1).optional(),
    JWT_AUDIENCE: z.string().min(1).optional(),
    ACCESS_TOKEN_TTL: z.coerce.number().positive().default(900),
    REFRESH_TOKEN_TTL: z.coerce.number().positive().default(604800),
    // "Remember this device" cookie (seconds) — keep in line with the backend's MFA_TRUSTED_DEVICE_DAYS
    TRUSTED_DEVICE_TTL: z.coerce.number().positive().default(2592000),
    // Proxies in front of Next that append to X-Forwarded-For (see src/lib/client-ip.ts)
    TRUSTED_PROXY_COUNT: z.coerce.number().int().min(1).default(1),
    // Set by the release build (Docker build arg); reported by /api/health
    APP_VERSION: z.string().min(1).default('dev'),
    ALLOWED_ORIGINS: z.string().min(1),
    // Dev-only: skip auth and log in as a fake admin (ignored outside development)
    AUTH_BYPASS: z.stringbool().default(false),
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  },

  /**
   * Client-side environment variables — prefixed with NEXT_PUBLIC_.
   */
  client: {
    NEXT_PUBLIC_APP_URL: z.url(),
    NEXT_PUBLIC_API_URL: z.url(),
  },

  /**
   * Destructure all variables from `process.env` to make sure they aren't
   * tree-shaken away.
   */
  runtimeEnv: {
    BACKEND_API_URL: process.env.BACKEND_API_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_JWKS_URL: process.env.JWT_JWKS_URL,
    JWT_ISSUER: process.env.JWT_ISSUER,
    JWT_AUDIENCE: process.env.JWT_AUDIENCE,
    ACCESS_TOKEN_TTL: process.env.ACCESS_TOKEN_TTL,
    REFRESH_TOKEN_TTL: process.env.REFRESH_TOKEN_TTL,
    TRUSTED_DEVICE_TTL: process.env.TRUSTED_DEVICE_TTL,
    TRUSTED_PROXY_COUNT: process.env.TRUSTED_PROXY_COUNT,
    APP_VERSION: process.env.APP_VERSION,
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
    AUTH_BYPASS: process.env.AUTH_BYPASS,
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },

  /**
   * Cross-field rules (server only): a JWT verification key is required.
   */
  createFinalSchema: (shape, isServer) =>
    z.object(shape).refine((env) => !isServer || env.JWT_SECRET || env.JWT_JWKS_URL, {
      message: 'Set JWT_SECRET (HS256) or JWT_JWKS_URL (asymmetric keys)',
      path: ['JWT_SECRET'],
    }),

  /**
   * Skip validation when running in test mode or when env validation should be
   * skipped (e.g. during Docker build with empty .env).
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,

  /**
   * Makes it so that empty strings are treated as undefined.
   */
  emptyStringAsUndefined: true,
});
