/**
 * Error codes created by this app's BFF itself (not by the backend). Every
 * other code the UI handles must exist in the backend contract
 * (`x-error-codes` in contract/openapi.json) — `npm run contract:check`.
 */
export const BFF_ERROR_CODES = [
  // The user cancelled at the OAuth provider (`?error=access_denied` on the callback)
  'AUTH_OAUTH_CANCELLED',
] as const;
