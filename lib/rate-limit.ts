/**
 * Lightweight in-memory sliding-window rate limiter.
 * For multi-region serverless production, back this with Upstash Redis.
 */

const buckets = new Map<string, number[]>();

export function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) {
    return fwd.split(",")[0].trim().slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip");
  return (realIp || "local").slice(0, 64);
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (buckets.get(key) ?? []).filter((t) => t > cutoff);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  buckets.set(key, timestamps);

  // Periodic cleanup to keep memory bounded
  if (buckets.size > 5000) {
    for (const [k, list] of buckets.entries()) {
      const pruned = list.filter((t) => t > cutoff);
      if (pruned.length === 0) buckets.delete(k);
      else buckets.set(k, pruned);
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}
