/**
 * Lightweight in-memory rate limiter for sensitive endpoints (e.g., admin login).
 * Uses a sliding/fixed window per client IP with automatic stale-entry cleanup.
 */

function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxRequests = 10,
  message = 'Too many attempts. Please try again later.',
} = {}) {
  const attempts = new Map();

  function pruneExpired(now) {
    for (const [key, entry] of attempts.entries()) {
      if (entry.resetAt <= now) {
        attempts.delete(key);
      }
    }
  }

  return function rateLimiter(req, res, next) {
    const now = Date.now();
    pruneExpired(now);

    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
    const existing = attempts.get(clientIp);

    if (!existing || existing.resetAt <= now) {
      attempts.set(clientIp, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (existing.count >= maxRequests) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000)
      );
      res.set('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message,
      });
    }

    existing.count += 1;
    return next();
  };
}

module.exports = {
  createRateLimiter,
};
