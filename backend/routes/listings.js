import express from 'express';
import multer from 'multer';
import path from 'path';
import pool from '../config/database.js';
import auth from '../middleware/auth.js';
import { uploadToCMS } from '../utils/uploadToCMS.js';
import { withAbsoluteMediaUrls, toAbsoluteMediaUrl } from '../utils/mediaUrl.js';
import {
  getUserListings,
  getListingById,
  getPublicListingBySlugOrId,
  getListingSlug,
  createListing,
  updateListing,
  deleteListing
} from '../services/listingService.js';

const router = express.Router();

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files (jpeg, jpg, png, gif, webp) are allowed'));
  }
});

const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (/^audio\//.test(file.mimetype)) {
      return cb(null, true);
    }
    cb(new Error('Only audio files are allowed'));
  }
});

const withAbsoluteMedia = (row, req) => {
  const out = withAbsoluteMediaUrls(row, req, ['image_url', 'audio_url', 'seller_logo']);
  let urls = out.image_urls;
  if (typeof urls === 'string') {
    try { urls = JSON.parse(urls); } catch { urls = null; }
  }
  if (Array.isArray(urls)) {
    out.image_urls = JSON.stringify(urls.map((u) => toAbsoluteMediaUrl(u, req)));
  }
  return out;
};

// Get current user's listings (with optional filters)
router.get('/mine', auth, async (req, res, next) => {
  try {
    const { status, type, search } = req.query;
    const listings = await getUserListings(req.userId, { status, type, search });
    res.json({ success: true, data: listings.map((l) => withAbsoluteMedia(l, req)) });
  } catch (error) {
    next(error);
  }
});

// Public: browse all published/promoted listings (marketplace "Shop Everything")
router.get('/', async (req, res, next) => {
  try {
    const { search, category, type, user_id, sort = 'newest', limit = 60, offset = 0 } = req.query;

    let query = `
      SELECT l.id, l.title, l.description, l.listing_type, l.category, l.location,
             l.price, l.sale_price, l.currency, l.image_url, l.image_urls, l.audio_url, l.status, l.showcase, l.views, l.created_at,
             COALESCE(s.name, u.username) AS seller,
             COALESCE(s.seller_type, 'creator') AS seller_type,
             s.slug AS store_slug,
             s.logo_url AS seller_logo,
             s.whatsapp AS seller_whatsapp,
             s.phone AS seller_phone
      FROM listings l
      LEFT JOIN stores s ON l.user_id = s.user_id
      LEFT JOIN users u ON l.user_id = u.id
      WHERE l.status IN ('published', 'promoted')
    `;
    const params = [];

    if (search) {
      query += ' AND (l.title LIKE ? OR l.description LIKE ? OR l.category LIKE ? OR l.location LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    if (category) {
      query += ' AND l.category = ?';
      params.push(category);
    }

    if (type) {
      query += ' AND l.listing_type = ?';
      params.push(type);
    }

    if (user_id) {
      query += ' AND l.user_id = ?';
      params.push(parseInt(user_id));
    }

    const sorts = {
      newest: 'l.created_at DESC',
      priceLow: 'COALESCE(l.sale_price, l.price) ASC',
      priceHigh: 'COALESCE(l.sale_price, l.price) DESC',
      popular: 'l.views DESC'
    };
    query += ` ORDER BY ${sorts[sort] || sorts.newest} LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(query, params);
    const data = rows.map((row) => ({
      ...withAbsoluteMedia(row, req),
      slug: getListingSlug(row)
    }));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// Get listing categories (public)
router.get('/categories', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, slug FROM categories ORDER BY name'
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// Public: single published/promoted listing by SEO slug or id.
// Powers the public product page (/product/:slug) — no auth required.
router.get('/public/:slug', async (req, res, next) => {
  try {
    const listing = await getPublicListingBySlugOrId(req.params.slug);
    if (!listing) {
      return res.status(404).json({ success: false, error: 'Listing not found' });
    }
    Object.assign(listing, withAbsoluteMedia(listing, req));

    // Best-effort view counter for the public page
    pool.query('UPDATE listings SET views = views + 1 WHERE id = ?', [listing.id]).catch(() => {});

    res.json({ success: true, data: listing });
  } catch (error) {
    next(error);
  }
});

// Get listing by ID
router.get('/:id', auth, async (req, res, next) => {
  try {
    const listing = await getListingById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, error: 'Listing not found' });
    }
    res.json({ success: true, data: listing });
  } catch (error) {
    next(error);
  }
});

// Upload listing image(s), returns the hosted URL(s).
// Accepts either a single 'image' file or up to 10 'images' files.
router.post('/upload-image', auth, imageUpload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'images', maxCount: 10 }
]), async (req, res, next) => {
  try {
    const files = [...(req.files?.image || []), ...(req.files?.images || [])];
    if (!files.length) {
      return res.status(400).json({ success: false, error: 'No image file provided' });
    }

    const urls = [];
    for (const file of files) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const filename = 'listing-' + uniqueSuffix + path.extname(file.originalname);
      urls.push(await uploadToCMS(file, filename, 'listings'));
    }

    res.json({ success: true, data: { url: urls[0], urls } });
  } catch (error) {
    next(error);
  }
});

// Upload a listing audio file (e.g. producer beats), returns the hosted URL
router.post('/upload-audio', auth, (req, res, next) => {
  audioUpload.single('audio')(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ success: false, error: 'File too large — maximum size is 50MB' });
    }
    return res.status(400).json({ success: false, error: err.message || 'Upload failed' });
  });
}, async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No audio file provided' });
    }

    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = 'listing-audio-' + uniqueSuffix + path.extname(req.file.originalname);
    const url = await uploadToCMS(req.file, filename, 'listings');

    res.json({ success: true, data: { url } });
  } catch (error) {
    next(error);
  }
});

// Create listing
router.post('/', auth, async (req, res, next) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: title'
      });
    }

    const listing = await createListing(req.userId, req.body);
    res.status(201).json({ success: true, data: listing });
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.status(500).json({
        success: false,
        error: 'Database table does not exist. Please contact administrator.'
      });
    }
    next(error);
  }
});

// Update listing
router.put('/:id', auth, async (req, res, next) => {
  try {
    const result = await updateListing(req.params.id, req.userId, req.body);
    if (result.error === 'not_found') {
      return res.status(404).json({ success: false, error: 'Listing not found' });
    }
    if (result.error === 'forbidden') {
      return res.status(403).json({ success: false, error: 'Not authorized to update this listing' });
    }
    res.json({ success: true, data: result.listing });
  } catch (error) {
    next(error);
  }
});

// Delete listing
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const result = await deleteListing(req.params.id, req.userId);
    if (result.error === 'not_found') {
      return res.status(404).json({ success: false, error: 'Listing not found' });
    }
    if (result.error === 'forbidden') {
      return res.status(403).json({ success: false, error: 'Not authorized to delete this listing' });
    }
    res.json({ success: true, message: 'Listing deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
