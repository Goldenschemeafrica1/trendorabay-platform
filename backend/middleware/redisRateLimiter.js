import { getRedisClient } from '../config/redis.js';

// In-memory fallback rate limiter
const inMemoryRateLimit = new Map();

const getInMemoryCount = (key, windowMs) => {
  const now = Date.now();
  const record = inMemoryRateLimit.get(key);
  
  if (!record || now - record.timestamp > windowMs) {
    inMemoryRateLimit.set(key, { count: 1, timestamp: now });
    return 1;
  }
  
  record.count++;
  return record.count;
};

const cleanupOldRecords = (windowMs) => {
  const now = Date.now();
  for (const [key, record] of inMemoryRateLimit.entries()) {
    if (now - record.timestamp > windowMs) {
      inMemoryRateLimit.delete(key);
    }
  }
};

// Clean up old records every 5 minutes
const cleanupInterval = setInterval(() => cleanupOldRecords(15 * 60 * 1000), 5 * 60 * 1000);
cleanupInterval.unref();

const rateLimitResponse = (res, maxRequests, retryAfter) => {
  res.setHeader('X-RateLimit-Limit', maxRequests);
  res.setHeader('X-RateLimit-Remaining', 0);
  res.setHeader('Retry-After', retryAfter);
  return res.status(429).json({
    success: false,
    error: 'Too many requests, please try again later.',
    retryAfter
  });
};

const createLimiter = ({ keyPrefix, windowMs, maxRequests }) => async (req, res, next) => {
  try {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const client = await getRedisClient();
    let current;

    if (client && client.isOpen) {
      current = await client.incr(key);
      if (current === 1) {
        await client.expire(key, Math.ceil(windowMs / 1000));
      }
      const ttl = await client.ttl(key);

      if (current > maxRequests) {
        console.warn(`Rate limit exceeded for ${keyPrefix} IP: ${ip}, count: ${current}`);
        res.setHeader('X-RateLimit-Limit', maxRequests);
        res.setHeader('X-RateLimit-Remaining', 0);
        res.setHeader('X-RateLimit-Reset', ttl);
        return rateLimitResponse(res, maxRequests, ttl > 0 ? ttl : Math.ceil(windowMs / 1000));
      }

      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - current));
      res.setHeader('X-RateLimit-Reset', ttl);
    } else {
      // Fallback to in-memory rate limiting
      current = getInMemoryCount(key, windowMs);

      if (current > maxRequests) {
        console.warn(`Rate limit exceeded for ${keyPrefix} IP: ${ip}, count: ${current}`);
        return rateLimitResponse(res, maxRequests, Math.ceil(windowMs / 1000));
      }

      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - current));
      res.setHeader('X-RateLimit-Reset', Math.ceil(windowMs / 1000));
    }

    next();
  } catch (error) {
    console.error('Rate limiter error:', error);
    // Fail open on limiter errors rather than blocking traffic
    next();
  }
};

// General API rate limit: 300 requests per 15 minutes per IP.
// Health/readiness/metrics endpoints are excluded so monitors aren't throttled.
const SKIP_PATHS = new Set(['/api/health', '/api/ready', '/health', '/ready', '/api/metrics']);

const isLoopbackIp = (ip) => {
  if (!ip) return false;
  const normalized = ip.replace(/^::ffff:/, '');
  return normalized === '::1' || normalized === 'localhost' || normalized.startsWith('127.');
};

const generalLimiter = createLimiter({
  keyPrefix: 'ratelimit',
  windowMs: 15 * 60 * 1000,
  maxRequests: parseInt(process.env.RATE_LIMIT_MAX, 10) || 300
});

// General API rate limit: 300 requests per 15 minutes per IP.
// Health/readiness/metrics endpoints are excluded so monitors aren't throttled.
// Loopback traffic (local dev via Vite proxy) is never throttled — all of it
// shares one IP and would trip the limit during normal browsing.
export const redisRateLimiter = async (req, res, next) => {
  const ip = req.ip || req.connection?.remoteAddress;
  if (SKIP_PATHS.has(req.path) || isLoopbackIp(ip)) {
    return next();
  }
  return generalLimiter(req, res, next);
};

// Stricter limit for authentication endpoints: 5 requests per 15 minutes per IP
export const redisAuthLimiter = createLimiter({
  keyPrefix: 'authlimit',
  windowMs: 15 * 60 * 1000,
  maxRequests: 5
});
