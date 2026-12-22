export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

export interface RateLimiterOptions {
  /** Maximum number of allowed requests inside `windowMs`. */
  limit: number;
  /** Sliding window size in milliseconds. */
  windowMs: number;
  /** Upper bound on tracked keys to prevent unbounded memory growth. */
  maxKeys?: number;
}

interface Bucket {
  timestamps: number[];
}

export class SlidingWindowRateLimiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly maxKeys: number;
  private readonly buckets = new Map<string, Bucket>();
  private lastPruneAt = 0;

  constructor(options: RateLimiterOptions) {
    this.limit = options.limit;
    this.windowMs = options.windowMs;
    this.maxKeys = options.maxKeys ?? 5000;
  }

  consume(key: string, now: number = Date.now()): RateLimitResult {
    if (now - this.lastPruneAt > this.windowMs || this.buckets.size > this.maxKeys) {
      this.prune(now);
    }

    const cutoff = now - this.windowMs;
    let bucket = this.buckets.get(key);
    if (!bucket) {
      if (this.buckets.size >= this.maxKeys) {
        const oldestKey = this.buckets.keys().next().value;
        if (oldestKey !== undefined) {
          this.buckets.delete(oldestKey);
        }
      }
      bucket = { timestamps: [] };
    } else {
      bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);
      // Move key to the back so insertion order reflects recency.
      this.buckets.delete(key);
    }
    this.buckets.set(key, bucket);

    if (bucket.timestamps.length >= this.limit) {
      const oldest = bucket.timestamps[0];
      const resetAt = oldest + this.windowMs;
      return {
        allowed: false,
        limit: this.limit,
        remaining: 0,
        resetAt,
        retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now) / 1000)),
      };
    }

    bucket.timestamps.push(now);
    const resetAt = bucket.timestamps[0] + this.windowMs;
    return {
      allowed: true,
      limit: this.limit,
      remaining: Math.max(0, this.limit - bucket.timestamps.length),
      resetAt,
      retryAfterSeconds: 0,
    };
  }

  private prune(now: number): void {
    const cutoff = now - this.windowMs;
    for (const [key, bucket] of this.buckets) {
      const active = bucket.timestamps.filter((ts) => ts > cutoff);
      if (active.length === 0) {
        this.buckets.delete(key);
      } else {
        bucket.timestamps = active;
      }
    }
    this.lastPruneAt = now;
  }
}

export const buildRateLimitHeaders = (result: RateLimitResult): Record<string, string> => {
  const headers: Record<string, string> = {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
  };
  if (!result.allowed) {
    headers['Retry-After'] = String(result.retryAfterSeconds);
  }
  return headers;
};

export const getClientIpFromHeaders = (
  getHeader: (name: string) => string | undefined,
  fallbackIp?: string
): string => {
  const netlifyIp = getHeader('x-nf-client-connection-ip')?.trim();
  if (netlifyIp) return netlifyIp;

  const cfIp = getHeader('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;

  const forwarded = getHeader('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  const realIp = getHeader('x-real-ip')?.trim();
  if (realIp) return realIp;

  return fallbackIp?.trim() || 'unknown';
};
