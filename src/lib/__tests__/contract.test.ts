// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { ROLE_PERMISSIONS } from '@/lib/rbac';
import { BFF_ERROR_CODES } from '@/lib/error-codes';
import { OAUTH_ERROR_MESSAGES } from '@/features/auth/components/oauth-buttons';

/**
 * Checks this app against the backend's contract snapshot (contract/openapi.json,
 * copied with `npm run contract:pull`). A failure means the backend changed —
 * or this app uses something the backend doesn't provide.
 */
const contract = JSON.parse(
  readFileSync(path.join(process.cwd(), 'contract/openapi.json'), 'utf8'),
) as { 'x-rbac': Record<string, string[]>; 'x-error-codes': string[] };

const SRC = path.join(process.cwd(), 'src');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) return name === '__tests__' ? [] : sourceFiles(file);
    return /\.(ts|tsx)$/.test(name) ? [file] : [];
  });
}

/** Error codes the app branches on or produces, with the file that uses them. */
function usedErrorCodes(): Map<string, string> {
  const patterns = [
    /apiErrorCode\([^)]*\)\s*===\s*'([A-Z0-9_]+)'/g, // UI branching on a code
    /apiError\([^,]+,\s*'([A-Z0-9_]+)'/g, // BFF responses with a string code
    /\berror:\s*'([A-Z][A-Z0-9_]+)'/g, // codes put in redirects (/login?error=)
  ];
  const used = new Map<string, string>();
  for (const file of sourceFiles(SRC)) {
    const text = readFileSync(file, 'utf8');
    for (const pattern of patterns) {
      for (const [, code] of text.matchAll(pattern)) used.set(code!, path.relative(SRC, file));
    }
  }
  for (const code of Object.keys(OAUTH_ERROR_MESSAGES)) {
    used.set(code, 'features/auth/components/oauth-buttons.tsx');
  }
  return used;
}

describe('backend contract', () => {
  it('src/lib/rbac.ts matches the backend RBAC (x-rbac)', () => {
    const sorted = (rbac: Record<string, readonly string[]>) =>
      Object.fromEntries(
        Object.entries(rbac)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([role, permissions]) => [role, [...permissions].sort()]),
      );
    expect(sorted(ROLE_PERMISSIONS)).toEqual(sorted(contract['x-rbac']));
  });

  it('every error code the app handles exists in the backend (or is a BFF code)', () => {
    const known = new Set<string>([...contract['x-error-codes'], ...BFF_ERROR_CODES]);
    const unknown = [...usedErrorCodes()].filter(([code]) => !known.has(code));
    expect(unknown.map(([code, file]) => `${code} (${file})`)).toEqual([]);
  });

  it('BFF-only codes do not shadow backend codes', () => {
    const overlap = BFF_ERROR_CODES.filter((code) => contract['x-error-codes'].includes(code));
    expect(overlap).toEqual([]);
  });

  it('finds the codes it is meant to check (scanner sanity)', () => {
    const used = usedErrorCodes();
    expect(used.has('CONCURRENCY_CONFLICT')).toBe(true);
    expect(used.has('AUTH_EMAIL_NOT_VERIFIED')).toBe(true);
    expect(used.has('AUTH_OAUTH_CANCELLED')).toBe(true);
  });
});
