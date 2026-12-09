import { describe, it, expect } from 'vitest';
import { auditLogFilterSchema } from '@/features/audit/types';
import { auditKeys } from '@/features/audit/api/query-keys';

describe('auditLogFilterSchema', () => {
  it('accepts an empty filter and trims values', () => {
    expect(auditLogFilterSchema.parse({})).toEqual({});
    expect(auditLogFilterSchema.parse({ action: ' user.created ' })).toEqual({
      action: 'user.created',
    });
  });

  it('requires the actor to be a user ID', () => {
    expect(auditLogFilterSchema.safeParse({ actorId: 'bob' }).success).toBe(false);
    expect(
      auditLogFilterSchema.safeParse({ actorId: '0193a4b2-7c1d-7e8f-9a0b-1c2d3e4f5a6b' }).success,
    ).toBe(true);
  });
});

describe('auditKeys', () => {
  it('scopes lists by filter', () => {
    expect(auditKeys.list({ action: 'x' })).toEqual(['audit-logs', 'list', { action: 'x' }]);
  });
});
