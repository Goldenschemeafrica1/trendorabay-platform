import pool from '../config/database.js';
import { generateSlug } from '../utils/storyHelpers.js';
import { logActivity } from './listingService.js';
import { isImageDataUrl, uploadDataUrlToCMS } from '../utils/uploadToCMS.js';
import { invalidateDirectoryCache } from './directoryService.js';

/**
 * Store Service
 * Business logic for user seller stores (one store per user)
 */

const STORE_FIELDS = `
  id, user_id, name, slug, seller_type, category, description,
  email, phone, whatsapp, location, website, social_media, logo_url, cover_url,
  status, created_at, updated_at
`;

// Short-lived in-process cache for the public store list — the DB is
// remote, so repeat requests would otherwise pay a round trip each time.
let publicStoresCache = null;
const PUBLIC_STORES_CACHE_TTL = 60 * 1000;

const invalidateStoreCaches = () => {
  publicStoresCache = null;
  invalidateDirectoryCache();
};

// Base64 data URLs stored in logo/cover fields bloat rows and make every
// list response huge — upload them to the CMS and store the URL instead.
const uploadInlineImages = async (data, keys, userId) => {
  for (const key of keys) {
    if (isImageDataUrl(data[key])) {
      data[key] = await uploadDataUrlToCMS(data[key], `store-${userId}-${key}`, 'stores');
    }
  }
};

/**
 * Get a user's store (null if not set up)
 */
export const getStoreByUserId = async (userId) => {
  const [rows] = await pool.query(
    `SELECT ${STORE_FIELDS} FROM stores WHERE user_id = ?`,
    [userId]
  );
  return rows[0] || null;
};

/**
 * Get a store by slug (public)
 */
export const getStoreBySlug = async (slug) => {
  const [rows] = await pool.query(
    `SELECT s.id, s.user_id, s.name, s.slug, s.seller_type, s.category, s.description,
            s.email, s.phone, s.whatsapp, s.location, s.website, s.social_media, s.logo_url, s.cover_url, s.status, s.created_at, s.updated_at,
            u.username AS owner_username, u.first_name AS owner_first_name, u.last_name AS owner_last_name,
            u.email AS owner_email,
            u.verified AS owner_verified, u.profile_image AS owner_image,
            u.city AS owner_city, u.country AS owner_country, u.location AS owner_location
     FROM stores s
     JOIN users u ON u.id = s.user_id
     WHERE s.slug = ? AND s.status != 'suspended'`,
    [slug]
  );
  return rows[0] || null;
};

/**
 * List all public stores with owner info and product counts
 */
export const getPublicStores = async () => {
  if (publicStoresCache && publicStoresCache.expires > Date.now()) {
    return publicStoresCache.data;
  }

  const [rows] = await pool.query(
    `SELECT s.id, s.user_id, s.name, s.slug, s.seller_type, s.category, s.description,
            s.email, s.phone, s.whatsapp, s.location, s.website, s.social_media, s.logo_url, s.status, s.created_at,
            u.username, u.verified, u.city, u.country, u.location AS owner_location,
            (SELECT COUNT(*) FROM listings l WHERE l.user_id = s.user_id AND l.status IN ('published', 'promoted')) AS product_count
     FROM stores s
     JOIN users u ON u.id = s.user_id
     WHERE s.status = 'active'
     ORDER BY s.id DESC`
  );

  publicStoresCache = { data: rows, expires: Date.now() + PUBLIC_STORES_CACHE_TTL };
  return rows;
};

/**
 * Get published listings belonging to a store owner
 */
export const getStoreListings = async (userId) => {
  const [rows] = await pool.query(
    `SELECT id, title, description, listing_type, category, location, price, sale_price, currency, image_url, status, showcase, created_at
     FROM listings WHERE user_id = ? AND status IN ('published', 'promoted')
     ORDER BY created_at DESC`,
    [userId]
  );
  return rows;
};

/**
 * Get published stories written by the store owner (matched via author email)
 */
export const getStoreStories = async (emails = []) => {
  const list = emails.map(e => (e || '').trim().toLowerCase()).filter(Boolean);
  if (!list.length) return [];
  const placeholders = list.map(() => '?').join(',');
  const [rows] = await pool.query(
    `SELECT s.id, s.slug, s.title, s.excerpt, s.content, s.featured_image_url, s.read_time, s.views,
            s.published_at, s.created_at, a.name AS author_name, c.name AS category_name
     FROM stories s
     JOIN authors a ON a.id = s.author_id
     LEFT JOIN categories c ON c.id = s.category_id
     WHERE s.status = 'published' AND LOWER(TRIM(a.email)) IN (${placeholders})
     ORDER BY s.published_at DESC, s.id DESC
     LIMIT 12`,
    list
  );
  return rows.map(({ content, ...r }) => ({
    ...r,
    excerpt: r.excerpt || String(content || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  }));
};

/**
 * Create a store for a user
 */
export const createStore = async (userId, data) => {
  const existing = await getStoreByUserId(userId);
  if (existing) return { error: 'exists', store: existing };

  await uploadInlineImages(data, ['logoUrl', 'coverUrl'], userId);

  const {
    name,
    sellerType = 'creator',
    category,
    description,
    email,
    phone,
    whatsapp,
    location,
    website,
    socialMedia,
    logoUrl,
    coverUrl
  } = data;

  const slug = `${generateSlug(name, userId)}-${userId}`;

  const [result] = await pool.query(
    `INSERT INTO stores
      (user_id, name, slug, seller_type, category, description, email, phone, whatsapp, location, website, social_media, logo_url, cover_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      name,
      slug,
      sellerType,
      category || null,
      description || null,
      email || null,
      phone || null,
      whatsapp || null,
      location || null,
      website || null,
      socialMedia || null,
      logoUrl || null,
      coverUrl || null
    ]
  );

  await logActivity(userId, 'store_created', `Store "${name}" set up`, result.insertId, 'store');

  // Creating a store makes the user a seller — activate the seller
  // capability so seller surfaces (My Store, header menu) appear.
  const [userRows] = await pool.query('SELECT capabilities FROM users WHERE id = ?', [userId]);
  let capabilities = userRows[0]?.capabilities;
  if (typeof capabilities === 'string') {
    try { capabilities = JSON.parse(capabilities); } catch { capabilities = null; }
  }
  capabilities = capabilities && typeof capabilities === 'object' ? capabilities : {};
  capabilities.seller = { ...(capabilities.seller || {}), active: true };
  await pool.query('UPDATE users SET capabilities = ? WHERE id = ?', [JSON.stringify(capabilities), userId]);

  invalidateStoreCaches();
  return { store: await getStoreByUserId(userId) };
};

/**
 * Update the user's store
 */
export const updateStore = async (userId, data) => {
  const existing = await getStoreByUserId(userId);
  if (!existing) return { error: 'not_found' };

  await uploadInlineImages(data, ['logoUrl', 'coverUrl'], userId);

  const fieldMap = {
    name: 'name',
    sellerType: 'seller_type',
    category: 'category',
    description: 'description',
    email: 'email',
    phone: 'phone',
    whatsapp: 'whatsapp',
    location: 'location',
    website: 'website',
    socialMedia: 'social_media',
    logoUrl: 'logo_url',
    coverUrl: 'cover_url',
    status: 'status'
  };

  const sets = [];
  const params = [];

  for (const [key, column] of Object.entries(fieldMap)) {
    if (data[key] !== undefined) {
      sets.push(`${column} = ?`);
      params.push(data[key]);
    }
  }

  if (sets.length > 0) {
    params.push(userId);
    await pool.query(
      `UPDATE stores SET ${sets.join(', ')} WHERE user_id = ?`,
      params
    );
    invalidateStoreCaches();
  }

  return { store: await getStoreByUserId(userId) };
};

/**
 * Get store stats (listings counts, inquiry count, revenue)
 */
export const getStoreStats = async (userId) => {
  const [[listings], [inquiries], [orders]] = await Promise.all([
    pool.query('SELECT COUNT(*) as count FROM listings WHERE user_id = ?', [userId]),
    pool.query('SELECT COUNT(*) as count FROM listing_inquiries WHERE owner_id = ?', [userId]),
    pool.query("SELECT COALESCE(SUM(amount), 0) as total FROM listing_orders WHERE seller_id = ? AND status = 'paid'", [userId])
  ]);

  return {
    listings: listings[0].count,
    inquiries: inquiries[0].count,
    revenue: Number(orders[0].total) || 0
  };
};
