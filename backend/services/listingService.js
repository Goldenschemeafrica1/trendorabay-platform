import pool from '../config/database.js';
import { isImageDataUrl, uploadDataUrlToCMS } from '../utils/uploadToCMS.js';

/**
 * Listing Service
 * Business logic for user marketplace listings
 */

const LISTING_FIELDS = `
  id, user_id, title, description, listing_type, category, location,
  price, sale_price, currency, image_url, image_urls, audio_url, status, showcase, views, created_at, updated_at
`;

// Accepts an array (or JSON string) of image URLs and returns a JSON string
// for the image_urls column. Returns null for empty input.
const normalizeImageUrls = (value) => {
  if (value === undefined || value === null || value === '') return null;
  let arr = value;
  if (typeof value === 'string') {
    try { arr = JSON.parse(value); } catch { arr = [value]; }
  }
  if (!Array.isArray(arr)) arr = [arr];
  const cleaned = arr.filter((u) => typeof u === 'string' && u.trim());
  return cleaned.length ? JSON.stringify(cleaned) : null;
};

// Deterministic, unique, SEO-friendly slug for a listing.
// Format: <title-slug>-<id> so URLs stay unique even with duplicate titles
// and resolvable without a dedicated slug column.
export const getListingSlug = (listing) => {
  if (!listing) return null;
  const titleSlug = listing.title
    ? String(listing.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    : '';
  return titleSlug ? `${titleSlug}-${listing.id}` : `listing-${listing.id}`;
};

// Resolve a public slug-or-id route param to a listing id.
// Slugs always end with "-<id>", so the trailing digits identify the row.
export const resolveListingId = (param) => {
  const str = String(param || '');
  const match = str.match(/(\d+)$/);
  return match ? parseInt(match[1], 10) : null;
};

// Base64 data URLs bloat listing rows and every list response — push them
// to the CMS and store the returned URL instead.
const uploadInlineImage = async (data, userId) => {
  if (isImageDataUrl(data.imageUrl)) {
    data.imageUrl = await uploadDataUrlToCMS(data.imageUrl, `listing-${userId}-${Date.now()}`, 'listings');
  }
};

/**
 * Get listings for a specific user with optional filters
 */
export const getUserListings = async (userId, { status, type, search } = {}) => {
  let query = `SELECT ${LISTING_FIELDS} FROM listings WHERE user_id = ?`;
  const params = [userId];

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  if (type) {
    query += ' AND listing_type = ?';
    params.push(type);
  }

  if (search) {
    query += ' AND (title LIKE ? OR description LIKE ? OR category LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  query += ' ORDER BY created_at DESC';

  const [rows] = await pool.query(query, params);
  return rows;
};

/**
 * Get a single listing by ID
 */
export const getListingById = async (id) => {
  const [rows] = await pool.query(
    `SELECT ${LISTING_FIELDS} FROM listings WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
};

/**
 * Get a single PUBLIC listing (published/promoted only) by slug or id,
 * joined with seller/store info for the public product page.
 */
export const getPublicListingBySlugOrId = async (param) => {
  const id = resolveListingId(param);
  if (!id) return null;

  const [rows] = await pool.query(
    `SELECT l.id, l.user_id, l.title, l.description, l.listing_type, l.category, l.location,
            l.price, l.sale_price, l.currency, l.image_url, l.image_urls, l.audio_url, l.status, l.showcase, l.views,
            l.created_at, l.updated_at,
            COALESCE(s.name, u.username) AS seller,
            COALESCE(s.seller_type, 'creator') AS seller_type,
            s.slug AS store_slug,
            s.logo_url AS seller_logo,
            s.whatsapp AS seller_whatsapp,
            s.phone AS seller_phone,
            u.username AS owner_username
     FROM listings l
     LEFT JOIN stores s ON l.user_id = s.user_id
     LEFT JOIN users u ON l.user_id = u.id
     WHERE l.id = ? AND l.status IN ('published', 'promoted')`,
    [id]
  );

  const row = rows[0];
  if (!row) return null;
  row.slug = getListingSlug(row);
  return row;
};

/**
 * Create a new listing
 */
export const createListing = async (userId, data) => {
  await uploadInlineImage(data, userId);
  const {
    title,
    description,
    listingType = 'product',
    category,
    location,
    price = 0,
    salePrice,
    currency = 'KES',
    imageUrl,
    imageUrls,
    audioUrl,
    status = 'draft',
    showcase = 0
  } = data;

  const imageUrlsJson = normalizeImageUrls(imageUrls);
  const imageUrlsArr = imageUrlsJson ? JSON.parse(imageUrlsJson) : [];
  const coverUrl = imageUrl || imageUrlsArr[0] || null;

  // New listings always go through admin review — only 'draft' stays unpublished
  const finalStatus = status === 'draft' ? 'draft' : 'pending';

  const [result] = await pool.query(
    `INSERT INTO listings
      (user_id, title, description, listing_type, category, location, price, sale_price, currency, image_url, image_urls, audio_url, status, showcase)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      title,
      description || null,
      listingType,
      category || null,
      location || null,
      price,
      salePrice ?? null,
      currency,
      coverUrl,
      imageUrlsJson,
      audioUrl || null,
      finalStatus,
      showcase ? 1 : 0
    ]
  );

  await logActivity(userId, 'listing_created', `"${title}" listing created`, result.insertId, 'listing');

  return getListingById(result.insertId);
};

/**
 * Update a listing (only if owned by user)
 */
export const updateListing = async (id, userId, data) => {
  const existing = await getListingById(id);
  if (!existing) return { error: 'not_found' };
  if (existing.user_id !== userId) return { error: 'forbidden' };

  await uploadInlineImage(data, userId);

  const fieldMap = {
    title: 'title',
    description: 'description',
    listingType: 'listing_type',
    category: 'category',
    location: 'location',
    price: 'price',
    salePrice: 'sale_price',
    currency: 'currency',
    imageUrl: 'image_url',
    audioUrl: 'audio_url',
    status: 'status',
    showcase: 'showcase'
  };

  const sets = [];
  const params = [];

  if (data.imageUrls !== undefined) {
    const arr = normalizeImageUrls(data.imageUrls);
    sets.push('image_urls = ?');
    params.push(arr);
    if (data.imageUrl === undefined) {
      sets.push('image_url = ?');
      params.push(arr ? JSON.parse(arr)[0] : null);
    }
  }

  for (const [key, column] of Object.entries(fieldMap)) {
    if (key === 'status') continue; // handled below with moderation rules
    if (data[key] !== undefined) {
      sets.push(`${column} = ?`);
      params.push(data[key]);
    }
  }

  // Moderation: sellers can't self-publish, and editing a live listing
  // sends it back for admin review
  const LIVE_STATUSES = ['published', 'promoted'];
  const CONTENT_FIELDS = ['title', 'description', 'listingType', 'category', 'location', 'price', 'salePrice', 'currency', 'imageUrl', 'imageUrls', 'audioUrl'];
  const contentChanged = CONTENT_FIELDS.some(k => data[k] !== undefined);

  let newStatus;
  if (data.status !== undefined) {
    newStatus = LIVE_STATUSES.includes(data.status) ? 'pending' : data.status;
  } else if (LIVE_STATUSES.includes(existing.status) && contentChanged) {
    newStatus = 'pending';
  }
  if (newStatus !== undefined) {
    sets.push('status = ?');
    params.push(newStatus);
  }

  if (sets.length > 0) {
    params.push(id, userId);
    await pool.query(
      `UPDATE listings SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`,
      params
    );
  }

  return { listing: await getListingById(id) };
};

/**
 * Delete a listing (only if owned by user)
 */
export const deleteListing = async (id, userId) => {
  const existing = await getListingById(id);
  if (!existing) return { error: 'not_found' };
  if (existing.user_id !== userId) return { error: 'forbidden' };

  await pool.query('DELETE FROM listings WHERE id = ? AND user_id = ?', [id, userId]);
  return { deleted: true };
};

/**
 * Get count of user's listings (for sidebar badge)
 */
export const getUserListingCount = async (userId) => {
  const [rows] = await pool.query(
    'SELECT COUNT(*) as count FROM listings WHERE user_id = ?',
    [userId]
  );
  return rows[0].count;
};

/**
 * Record an entry in the user activity feed
 */
export const logActivity = async (userId, activityType, activityText, relatedId = null, relatedType = null) => {
  try {
    await pool.query(
      'INSERT INTO user_activity (user_id, activity_type, activity_text, related_id, related_type) VALUES (?, ?, ?, ?, ?)',
      [userId, activityType, activityText, relatedId, relatedType]
    );
  } catch (error) {
    // Activity logging is best-effort; never break the main flow
    console.error('Failed to log user activity:', error.message);
  }
};
