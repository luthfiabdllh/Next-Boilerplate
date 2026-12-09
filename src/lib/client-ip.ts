/**
 * The browser's IP from the incoming `X-Forwarded-For`, for the backend's
 * rate limits and audit logs.
 *
 * Only the entries added by our own proxies can be trusted (a client can send
 * any value in front of them), so the IP is read `trustedProxyCount` entries
 * from the right:
 * - 1 (default): one proxy / load balancer in front of Next — or none, when
 *   Next itself fills the header from the socket (`next start`, `next dev`)
 * - 2: e.g. CDN → load balancer → Next
 *
 * Without a proxy that sets the header, a client could choose its own IP:
 * run Next behind one in production.
 */
export function clientIpFromForwardedFor(
  header: string | null | undefined,
  trustedProxyCount = 1,
): string | undefined {
  const entries = (header ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (entries.length === 0) return undefined;
  return entries[Math.max(entries.length - Math.max(trustedProxyCount, 1), 0)];
}
