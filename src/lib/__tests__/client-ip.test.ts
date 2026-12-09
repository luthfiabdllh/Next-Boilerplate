import { describe, it, expect } from 'vitest';
import { clientIpFromForwardedFor } from '@/lib/client-ip';

describe('clientIpFromForwardedFor', () => {
  it('takes the entry written by the trusted proxy, not what the client sent', () => {
    // Client sent "6.6.6.6"; our proxy appended the real address
    expect(clientIpFromForwardedFor('6.6.6.6, 203.0.113.7')).toBe('203.0.113.7');
    expect(clientIpFromForwardedFor('203.0.113.7')).toBe('203.0.113.7');
  });

  it('counts further proxies from the right', () => {
    expect(clientIpFromForwardedFor('6.6.6.6, 203.0.113.7, 10.0.0.5', 2)).toBe('203.0.113.7');
    expect(clientIpFromForwardedFor('203.0.113.7', 3)).toBe('203.0.113.7');
  });

  it('returns undefined without a header', () => {
    expect(clientIpFromForwardedFor(null)).toBeUndefined();
    expect(clientIpFromForwardedFor(' , ')).toBeUndefined();
  });
});
