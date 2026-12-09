interface RateLimitEntry {
  count: number;
  resetAt: number;
  blockedUntil?: number;
}

declare global {
  var __rateLimitStore: Map<string, RateLimitEntry> | undefined;
}

const store: Map<string, RateLimitEntry> =
  globalThis.__rateLimitStore ?? new Map<string, RateLimitEntry>();
globalThis.__rateLimitStore = store;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  options: {
    maxAttempts: number;
    windowMs: number;
    blockDurationMs?: number;
  }
): RateLimitResult {
  const now = Date.now();
  const existing = store.get(key);

  if (existing?.blockedUntil && existing.blockedUntil > now) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((existing.blockedUntil - now) / 1000),
    };
  }

  if (!existing || existing.resetAt <= now) {
    store.set(key, {
      count: 1,
      resetAt: now + options.windowMs,
    });
    return {
      allowed: true,
      remaining: options.maxAttempts - 1,
      retryAfterSeconds: 0,
    };
  }

  existing.count += 1;

  if (existing.count > options.maxAttempts) {
    if (options.blockDurationMs) {
      existing.blockedUntil = now + options.blockDurationMs;
    }
    store.set(key, existing);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(
        ((existing.blockedUntil ?? existing.resetAt) - now) / 1000
      ),
    };
  }

  store.set(key, existing);
  return {
    allowed: true,
    remaining: Math.max(0, options.maxAttempts - existing.count),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimit(key: string): void {
  store.delete(key);
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "unknown";
}
