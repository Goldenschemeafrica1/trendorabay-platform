import cors from 'cors';

// Normalize origin by removing trailing slashes and ensuring consistent format
const normalizeOrigin = (origin) => {
  if (!origin) return origin;
  return origin.replace(/\/$/, '');
};

// Localhost origins are only allowed outside production
const isProduction = process.env.NODE_ENV === 'production';
const devOrigins = isProduction ? [] : [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5173'
];

// Build allowed origins list from environment and hardcoded values
const allowedOrigins = [
  normalizeOrigin(process.env.FRONTEND_URL || (isProduction ? '' : 'http://localhost:5173')),
  ...devOrigins,
  'https://trendorabay-platform-j5j0e39eq-golden-scheme-africa-s-projects.vercel.app',
  'https://trendorabay-platform-qn53sqsys-golden-scheme-africa-s-projects.vercel.app',
  'https://trendorabay-platform.vercel.app',
  'https://trendorabay.com',
  'https://www.trendorabay.com'
].filter(Boolean);

// Add additional origins from environment variable if provided
if (process.env.ADDITIONAL_ALLOWED_ORIGINS) {
  const additionalOrigins = process.env.ADDITIONAL_ALLOWED_ORIGINS
    .split(',')
    .map(origin => normalizeOrigin(origin.trim()))
    .filter(origin => origin);
  allowedOrigins.push(...additionalOrigins);
}

// Vercel preview deployments get a unique hostname per deploy
// (e.g. trendorabay-platform-<hash>-<team>.vercel.app), so exact-match
// whitelisting can't keep up — allow any trendorabay* Vercel host instead.
const VERCEL_PREVIEW_ORIGIN = /^https:\/\/trendorabay[a-z0-9-]*\.vercel\.app$/;

const isAllowedOrigin = (origin) =>
  allowedOrigins.indexOf(origin) !== -1 || VERCEL_PREVIEW_ORIGIN.test(origin);

export const corsMiddleware = cors({
  origin: function (origin, callback) {
    // Allow requests without origin header (same-origin requests, health checks, monitoring)
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = normalizeOrigin(origin);

    if (isAllowedOrigin(normalizedOrigin)) {
      callback(null, true);
    } else {
      console.error(`CORS: Origin ${normalizedOrigin} not allowed.`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400, // Cache preflight requests for 24 hours
  preflightContinue: false,
  optionsSuccessStatus: 204 // Some legacy browsers choke on 204
});

// Middleware to ensure CORS headers are always set, even for error responses
export function ensureCorsHeaders(req, res, next) {
  const origin = req.headers.origin;
  const normalizedOrigin = normalizeOrigin(origin);

  if (origin && isAllowedOrigin(normalizedOrigin)) {
    res.setHeader('Access-Control-Allow-Origin', normalizedOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }

  next();
}
