import pool from '../config/database.js';

/**
 * Dashboard Service
 * Aggregated data for the user dashboard overview
 */

const PROFILE_FIELDS = [
  'username',
  'email',
  'first_name',
  'last_name',
  'phone',
  'country',
  'bio',
  'location',
  'website',
  'profile_image',
  'interests'
];

/**
 * Calculate profile completion percentage from filled user fields
 */
const calculateProfileCompletion = (user) => {
  if (!user) return 0;
  const filled = PROFILE_FIELDS.filter((field) => {
    const value = user[field];
    if (value === null || value === undefined) return false;
    if (typeof value === 'string') return value.trim() !== '';
    if (Array.isArray(value)) return value.length > 0;
    return true;
  });
  return Math.round((filled.length / PROFILE_FIELDS.length) * 100);
};

/**
 * Safe query helpers — return 0 if the table/column doesn't exist yet
 * (e.g. before the dashboard migrations have been run)
 */
const GRACEFUL_ERROR_CODES = new Set(['ER_NO_SUCH_TABLE', 'ER_BAD_FIELD_ERROR']);

const safeCount = async (query, params) => {
  try {
    const [rows] = await pool.query(query, params);
    return rows[0]?.count ?? 0;
  } catch (error) {
    if (GRACEFUL_ERROR_CODES.has(error.code)) return 0;
    throw error;
  }
};

const safeSum = async (query, params) => {
  try {
    const [rows] = await pool.query(query, params);
    return Number(rows[0]?.total) || 0;
  } catch (error) {
    if (GRACEFUL_ERROR_CODES.has(error.code)) return 0;
    throw error;
  }
};

/**
 * Get dashboard overview for a user:
 * stats, sidebar counts, and profile completion
 */
export const getDashboardOverview = async (userId) => {
  // Never SELECT capabilities wholesale — it can hold MBs of image data.
  // Pull only the small profile fields and the per-capability `active` flags.
  const fetchUser = async () => {
    const userSelect = PROFILE_FIELDS.map(f => `\`${f}\``).join(', ');
    const capFlags = `
      JSON_UNQUOTE(JSON_EXTRACT(capabilities, '$.creator.active'))  AS creator_active,
      JSON_UNQUOTE(JSON_EXTRACT(capabilities, '$.business.active')) AS business_active,
      JSON_UNQUOTE(JSON_EXTRACT(capabilities, '$.seller.active'))   AS seller_active`;
    try {
      const [rows] = await pool.query(`SELECT id, ${userSelect}, ${capFlags} FROM users WHERE id = ?`, [userId]);
      return rows[0];
    } catch (error) {
      if (error.code !== 'ER_BAD_FIELD_ERROR') throw error;
      const [rows] = await pool.query('SELECT id, username, email, first_name, last_name FROM users WHERE id = ?', [userId]);
      return rows[0];
    }
  };

  const [
    userResult,
    profileViews,
    activeListings,
    totalListings,
    inquiries,
    revenue,
    totalPitches,
    hasStore
  ] = await Promise.all([
    fetchUser(),
    safeCount('SELECT COUNT(*) as count FROM profile_views WHERE user_id = ?', [userId]),
    safeCount("SELECT COUNT(*) as count FROM listings WHERE user_id = ? AND status IN ('published', 'promoted')", [userId]),
    safeCount('SELECT COUNT(*) as count FROM listings WHERE user_id = ?', [userId]),
    safeCount('SELECT COUNT(*) as count FROM listing_inquiries WHERE owner_id = ?', [userId]),
    safeSum("SELECT COALESCE(SUM(amount), 0) as total FROM listing_orders WHERE seller_id = ? AND status = 'paid'", [userId]),
    safeCount(
      `SELECT COUNT(*) as count FROM pitch_submissions
       WHERE user_id = ? OR (user_id IS NULL AND email = (SELECT email FROM users WHERE id = ?))`,
      [userId, userId]
    ),
    safeCount('SELECT COUNT(*) as count FROM stores WHERE user_id = ?', [userId])
  ]);
  const user = userResult;

  const capabilityFlags = ['creator', 'business', 'seller'].reduce((acc, key) => {
    acc[key] = { active: user?.[`${key}_active`] === 'true' };
    return acc;
  }, {});

  return {
    stats: {
      profileViews,
      activeListings,
      inquiries,
      revenue,
      currency: 'KES'
    },
    counts: {
      listings: totalListings,
      pitches: totalPitches
    },
    capabilities: capabilityFlags,
    hasStore: hasStore > 0,
    profileImage: user?.profile_image,
    profileCompletion: calculateProfileCompletion(user)
  };
};

/**
 * Get recent activity for the dashboard feed
 */
export const getRecentActivity = async (userId, limit = 10) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, activity_type, activity_text, related_id, related_type, created_at
       FROM user_activity
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ?`,
      [userId, limit]
    );
    return rows;
  } catch (error) {
    if (GRACEFUL_ERROR_CODES.has(error.code)) return [];
    throw error;
  }
};
