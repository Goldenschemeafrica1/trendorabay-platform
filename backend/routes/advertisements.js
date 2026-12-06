import express from 'express';
import pool from '../config/database.js';
import { cache } from '../middleware/cacheMiddleware.js';
import adminAuth from '../middleware/adminAuth.js';

const router = express.Router();

// Helper function to get image URL - handle Cloudinary and CMS uploads
const getImageUrl = (url) => {
  if (!url || url === 'undefined' || url === '/uploads/advertisements/undefined' || url === '/uploads/stories/undefined') return '/automotives.jpeg';
  
  // Return full URLs as-is (Cloudinary, external images)
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  // If it's a relative path starting with /uploads, serve from CMS
  if (url.startsWith('/uploads/')) {
    const cmsUrl = process.env.CMS_URL || 'https://trendorabay-content-management-system.onrender.com';
    return `${cmsUrl}${url}`;
  }
  
  // If it starts with /, it's in the frontend public folder - return as-is
  if (url.startsWith('/')) {
    return url;
  }
  
  // If it's just a filename, it's in the frontend public folder
  if (!url.includes('/')) {
    return `/${url}`;
  }
  
  // If it has a path, return as-is
  return url;
};

// Get all advertisements
router.get('/', async (req, res, next) => {
  try {
    const { location, active } = req.query;

    let query = 'SELECT * FROM advertisements WHERE 1=1';
    const params = [];

    if (location) {
      query += ' AND location = ?';
      params.push(location);
    }

    // Only active ads unless explicitly asking for all statuses
    if (active !== 'all') {
      query += ' AND active = 1';
    } else if (active === '0' || active === 'false') {
      query += ' AND active = 0';
    }

    // Respect campaign scheduling windows when set
    query += ` AND (start_date IS NULL OR start_date <= NOW())
               AND (end_date IS NULL OR end_date >= NOW())`;

    query += ' ORDER BY priority ASC, rotation ASC, created_at DESC';

    const [rows] = await pool.query(query, params);


    const transformed = rows.map(ad => {
      const originalImageUrl = ad.image_url;
      const transformedImageUrl = getImageUrl(ad.image_url);

      return {
        ...ad,
        image_url: transformedImageUrl,
        mobile_image_url: ad.mobile_image_url ? getImageUrl(ad.mobile_image_url) : null
      };
    });

    res.json({ success: true, data: transformed });
  } catch (error) {
    next(error);
  }
});

// Get advertisement by ID
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM advertisements WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Advertisement not found' });
    }
    const transformed = {
      ...rows[0],
      image_url: getImageUrl(rows[0].image_url),
      mobile_image_url: rows[0].mobile_image_url ? getImageUrl(rows[0].mobile_image_url) : null
    };
    res.json({ success: true, data: transformed });
  } catch (error) {
    next(error);
  }
});

// Create advertisement (admin only)
router.post('/', adminAuth, async (req, res, next) => {
  try {
    const { title, image_url, link_url, position, status } = req.body;
    const [result] = await pool.query(
      `INSERT INTO advertisements (title, image_url, link_url, position, status) 
       VALUES (?, ?, ?, ?, ?)`,
      [title, image_url, link_url, position, status || 'active']
    );
    const [newAd] = await pool.query(
      'SELECT * FROM advertisements WHERE id = ?',
      [result.insertId]
    );
    const transformed = {
      ...newAd[0],
      image_url: getImageUrl(newAd[0].image_url),
      mobile_image_url: newAd[0].mobile_image_url ? getImageUrl(newAd[0].mobile_image_url) : null
    };
    res.status(201).json({ success: true, data: transformed });
  } catch (error) {
    next(error);
  }
});

// Update advertisement (admin only)
router.put('/:id', adminAuth, async (req, res, next) => {
  try {
    const { title, image_url, link_url, position, status } = req.body;
    await pool.query(
      `UPDATE advertisements 
       SET title = ?, image_url = ?, link_url = ?, position = ?, status = ?
       WHERE id = ?`,
      [title, image_url, link_url, position, status, req.params.id]
    );
    const [updated] = await pool.query(
      'SELECT * FROM advertisements WHERE id = ?',
      [req.params.id]
    );
    const transformed = {
      ...updated[0],
      image_url: getImageUrl(updated[0].image_url),
      mobile_image_url: updated[0].mobile_image_url ? getImageUrl(updated[0].mobile_image_url) : null
    };
    res.json({ success: true, data: transformed });
  } catch (error) {
    next(error);
  }
});

// Delete advertisement (admin only)
router.delete('/:id', adminAuth, async (req, res, next) => {
  try {
    await pool.query(
      'DELETE FROM advertisements WHERE id = ?',
      [req.params.id]
    );
    res.json({ success: true, message: 'Advertisement deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Track ad events (impression / click)
router.post('/:id/track', async (req, res, next) => {
  try {
    const { type } = req.body || {};
    const column = type === 'click' ? 'clicks' : type === 'impression' ? 'impressions' : null;

    if (!column) {
      return res.status(400).json({ success: false, error: 'type must be "impression" or "click"' });
    }

    await pool.query(
      `UPDATE advertisements SET ${column} = ${column} + 1 WHERE id = ?`,
      [req.params.id]
    );

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
