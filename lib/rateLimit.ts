interface Entry {
  count: number;
  resetAt: number;
}

const store = new Map<string, Entry>();

// Prune expired entries every 5 minutes to avoid unbounded memory growth
setInterval(() => {
  const now = Date.now();
  for (const [key, val] of store) {
    if (val.resetAt <= now) store.delete(key);
  }
}, 5 * 60 * 1000).unref?.(); // .unref() so it doesn't keep the process alive in tests

/**
 * Sliding fixed-window rate limiter backed by an in-memory Map.
 * Suitable for single-server / dev. For multi-instance production swap
 * the store for @upstash/ratelimit + Redis.
 *
 * @param key       Unique identifier (e.g. "register:<ip>", "signin:<email>")
 * @param limit     Max requests allowed in the window
 * @param windowMs  Window duration in milliseconds
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; retryAfterSec: number; remaining: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0, remaining: limit - 1 };
  }

  if (entry.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
      remaining: 0,
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0, remaining: limit - entry.count };
}
