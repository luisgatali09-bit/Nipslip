/**
 * Rate Limiting Utility
 *
 * In-memory rate limiter for API endpoints.
 * For production with multiple instances, use Redis-based rate limiting.
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

interface RateLimitConfig {
  windowMs: number;  // Time window in milliseconds
  maxRequests: number;  // Max requests per window
}

// In-memory store for rate limiting
// Note: For production with multiple server instances, use Redis
const rateLimitStore = new Map<string, RateLimitEntry>();

// Cleanup old entries periodically (every 5 minutes)
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

// Predefined rate limit configurations
export const RATE_LIMITS = {
  // Strict limit for authentication endpoints
  auth: { windowMs: 15 * 60 * 1000, maxRequests: 5 },  // 5 requests per 15 minutes

  // Moderate limit for checkout/payment
  checkout: { windowMs: 60 * 1000, maxRequests: 3 },  // 3 requests per minute

  // Standard limit for API calls
  api: { windowMs: 60 * 1000, maxRequests: 60 },  // 60 requests per minute

  // Limit for comments
  comments: { windowMs: 60 * 1000, maxRequests: 10 },  // 10 comments per minute

  // Higher limit for read operations
  read: { windowMs: 60 * 1000, maxRequests: 100 },  // 100 requests per minute

  // Limit for view tracking (prevent artificial inflation)
  views: { windowMs: 60 * 1000, maxRequests: 30 },  // 30 views per minute
} as const;

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
}

/**
 * Check rate limit for a given identifier
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  const key = identifier;

  let entry = rateLimitStore.get(key);

  // If no entry or window expired, create new entry
  if (!entry || now > entry.resetTime) {
    entry = {
      count: 1,
      resetTime: now + config.windowMs,
    };
    rateLimitStore.set(key, entry);

    return {
      success: true,
      remaining: config.maxRequests - 1,
      resetTime: entry.resetTime,
    };
  }

  // Check if limit exceeded
  if (entry.count >= config.maxRequests) {
    return {
      success: false,
      remaining: 0,
      resetTime: entry.resetTime,
      retryAfter: Math.ceil((entry.resetTime - now) / 1000),
    };
  }

  // Increment count
  entry.count++;
  rateLimitStore.set(key, entry);

  return {
    success: true,
    remaining: config.maxRequests - entry.count,
    resetTime: entry.resetTime,
  };
}

/**
 * Get client identifier from request (IP address or user ID)
 */
export function getClientIdentifier(
  request: Request,
  userId?: string | null
): string {
  // Prefer user ID if available (more accurate for authenticated users)
  if (userId) {
    return `user:${userId}`;
  }

  // Fall back to IP address
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const ip = forwarded?.split(",")[0].trim() || realIp || "unknown";

  return `ip:${ip}`;
}

/**
 * Create rate limit response headers
 */
export function getRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Remaining": result.remaining.toString(),
    "X-RateLimit-Reset": new Date(result.resetTime).toISOString(),
  };

  if (!result.success && result.retryAfter) {
    headers["Retry-After"] = result.retryAfter.toString();
  }

  return headers;
}

/**
 * Rate limit middleware helper for API routes
 */
export function createRateLimitChecker(config: RateLimitConfig) {
  return (request: Request, userId?: string | null) => {
    const identifier = getClientIdentifier(request, userId);
    const endpointKey = new URL(request.url).pathname;
    const key = `${identifier}:${endpointKey}`;

    return checkRateLimit(key, config);
  };
}
