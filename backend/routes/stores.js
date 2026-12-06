import express from 'express';
import pool from '../config/database.js';
import auth from '../middleware/auth.js';
import { withAbsoluteMediaUrls } from '../utils/mediaUrl.js';
import {
  getStoreByUserId,
  getStoreBySlug,
  getStoreListings,
  getStoreStories,
  getPublicStores,
  createStore,
  updateStore,
  getStoreStats
} from '../services/storeService.js';

const router = express.Router();

// List all public stores
router.get('/', async (req, res, next) => {
  try {
    const stores = await getPublicStores();
    res.json({ success: true, data: stores.map((s) => withAbsoluteMediaUrls(s, req, ['logo_url'])) });
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.json({ success: true, data: [] });
    }
    next(error);
  }
});

// Get current user's store
router.get('/mine', auth, async (req, res, next) => {
  try {
    const store = await getStoreByUserId(req.userId);
    res.json({ success: true, data: store });
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.json({ success: true, data: null });
    }
    next(error);
  }
});

// Get current user's store stats
router.get('/mine/stats', auth, async (req, res, next) => {
  try {
    const stats = await getStoreStats(req.userId);
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
});

// Create store for current user
router.post('/', auth, async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: name and email are required'
      });
    }

    const result = await createStore(req.userId, req.body);
    if (result.error === 'exists') {
      return res.status(409).json({
        success: false,
        error: 'Store already exists for this account',
        data: result.store
      });
    }

    res.status(201).json({ success: true, data: result.store });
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

// Update current user's store
router.put('/mine', auth, async (req, res, next) => {
  try {
    const result = await updateStore(req.userId, req.body);
    if (result.error === 'not_found') {
      return res.status(404).json({ success: false, error: 'Store not found' });
    }
    res.json({ success: true, data: result.store });
  } catch (error) {
    next(error);
  }
});

// Public: get store by ID (with its published listings)
router.get('/id/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.id, s.user_id, s.name, s.slug, s.seller_type, s.category, s.description,
              s.email, s.phone, s.whatsapp, s.location, s.website, s.social_media, s.logo_url, s.cover_url, s.status, s.created_at, s.updated_at,
              u.username AS owner_username, u.first_name AS owner_first_name, u.last_name AS owner_last_name,
              u.email AS owner_email,
              u.verified AS owner_verified, u.profile_image AS owner_image,
              u.city AS owner_city, u.country AS owner_country, u.location AS owner_location
       FROM stores s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.status != 'suspended'`,
      [req.params.id]
    );
    const store = rows[0];
    if (!store) {
      return res.status(404).json({ success: false, error: 'Store not found' });
    }
    const [listings, stories] = await Promise.all([
      getStoreListings(store.user_id),
      getStoreStories([store.owner_email, store.email])
    ]);
    res.json({
      success: true,
      data: {
        ...withAbsoluteMediaUrls(store, req, ['logo_url', 'cover_url', 'owner_image']),
        listings: listings.map((l) => withAbsoluteMediaUrls(l, req, ['image_url'])),
        stories
      }
    });
  } catch (error) {
    next(error);
  }
});

// Public: get store by slug (with its published listings)
router.get('/:slug', async (req, res, next) => {
  try {
    const store = await getStoreBySlug(req.params.slug);
    if (!store) {
      return res.status(404).json({ success: false, error: 'Store not found' });
    }
    const [listings, stories] = await Promise.all([
      getStoreListings(store.user_id),
      getStoreStories([store.owner_email, store.email])
    ]);
    res.json({
      success: true,
      data: {
        ...withAbsoluteMediaUrls(store, req, ['logo_url', 'cover_url', 'owner_image']),
        listings: listings.map((l) => withAbsoluteMediaUrls(l, req, ['image_url'])),
        stories
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
