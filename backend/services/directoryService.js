import pool from '../config/database.js';

const VALID_TYPES = ['creator', 'business', 'seller'];
const PRIVACY_TOGGLE = { creator: 'showCreator', business: 'showBusiness', seller: 'showSeller' };

// Short-lived in-process cache — the DB is remote, so repeat list
// requests would otherwise pay a full round trip every page load.
const directoryCache = new Map();
const DIRECTORY_CACHE_TTL = 60 * 1000;

export const invalidateDirectoryCache = () => directoryCache.clear();

// Fields the listing cards actually render; everything else stored as a
// base64 data URL (legacy rows) is blanked in list responses to keep
// payloads small. Single-entry responses keep the full capability object.
const CARD_IMAGE_FIELDS = new Set(['logo', 'photo', 'cover']);

const stripInlineImages = (cap) => {
  if (!cap || typeof cap !== 'object') return cap;
  const cleaned = { ...cap };
  for (const [key, value] of Object.entries(cleaned)) {
    if (!CARD_IMAGE_FIELDS.has(key) && typeof value === 'string' && value.startsWith('data:')) {
      cleaned[key] = '';
    }
  }
  return cleaned;
};

const parseJson = (v) => {
  if (!v) return null;
  if (typeof v === 'object') return v;
  try { return JSON.parse(v); } catch { return null; }
};

const toEntry = (row, type) => {
  const capabilities = parseJson(row.capabilities) || {};
  const cap = capabilities[type];
  if (!cap || cap.active !== true) return null;

  const privacy = parseJson(row.privacy_settings) || {};
  if (privacy.publicProfile === false) return null;
  const toggle = PRIVACY_TOGGLE[type];
  if (toggle && privacy[toggle] === false) return null;

  const fullName = [row.first_name, row.last_name].filter(Boolean).join(' ').trim();
  const name = cap.displayName || cap.name || cap.storeName || fullName || row.username;
  const location = cap.location || row.location || [row.city, row.country].filter(Boolean).join(', ');

  return {
    user_id: row.id,
    username: row.username,
    first_name: row.first_name || '',
    last_name: row.last_name || '',
    verified: !!row.verified,
    created_at: row.created_at,
    name,
    location,
    profile_image: row.profile_image || '',
    store_slug: row.store_slug || null,
    allowHire: privacy.allowHire !== false,
    capability: cap
  };
};

export async function getDirectory(type) {
  if (!VALID_TYPES.includes(type)) {
    const err = new Error('Invalid capability type');
    err.status = 400;
    throw err;
  }

  const cached = directoryCache.get(`list:${type}`);
  if (cached && cached.expires > Date.now()) return cached.data;

  const [rows] = await pool.query(
    `SELECT u.id, u.username, u.first_name, u.last_name, u.profile_image, u.verified, u.created_at,
            u.city, u.country, u.location, u.capabilities, u.privacy_settings,
            s.slug AS store_slug
     FROM users u
     LEFT JOIN stores s ON s.user_id = u.id AND s.status = 'active'
     WHERE u.capabilities IS NOT NULL
       AND JSON_UNQUOTE(JSON_EXTRACT(u.capabilities, ?)) = 'true'
       AND COALESCE(u.membership_status, 'active') != 'deactivated'
     ORDER BY u.id DESC`,
    [`$.${type}.active`]
  );

  const data = rows.map(r => {
    const entry = toEntry(r, type);
    if (entry) entry.capability = stripInlineImages(entry.capability);
    return entry;
  }).filter(Boolean);

  directoryCache.set(`list:${type}`, { data, expires: Date.now() + DIRECTORY_CACHE_TTL });
  return data;
}

export async function getDirectoryEntry(type, userId) {
  if (!VALID_TYPES.includes(type)) {
    const err = new Error('Invalid capability type');
    err.status = 400;
    throw err;
  }

  const cacheKey = `entry:${type}:${userId}`;
  const cached = directoryCache.get(cacheKey);
  if (cached && cached.expires > Date.now()) return cached.data;

  const [rows] = await pool.query(
    `SELECT u.id, u.username, u.first_name, u.last_name, u.profile_image, u.verified, u.created_at,
            u.city, u.country, u.location, u.capabilities, u.privacy_settings,
            s.slug AS store_slug
     FROM users u
     LEFT JOIN stores s ON s.user_id = u.id AND s.status = 'active'
     WHERE u.id = ? AND COALESCE(u.membership_status, 'active') != 'deactivated'`,
    [userId]
  );

  const data = rows.length ? toEntry(rows[0], type) : null;
  directoryCache.set(cacheKey, { data, expires: Date.now() + DIRECTORY_CACHE_TTL });
  return data;
}
