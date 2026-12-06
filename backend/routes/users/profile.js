import express from 'express';
import multer from 'multer';
import path from 'path';
import bcrypt from 'bcryptjs';
import pool from '../../config/database.js';
import auth from '../../middleware/auth.js';
import { uploadToCMS, uploadDataUrlToCMS, isImageDataUrl } from '../../utils/uploadToCMS.js';
import { invalidateDirectoryCache } from '../../services/directoryService.js';

const router = express.Router();

const upload = multer({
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
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

router.get('/profile', auth, async (req, res, next) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Invalid user ID from token'
      });
    }

    let users;
    try {
      const [usersWithProfile] = await pool.query(
        'SELECT id, username, email, first_name, last_name, profile_image, cover_image, role, created_at, membership_number, membership_status, bio, location, city, country, website, phone, interests, instagram, twitter, linkedin, facebook, privacy_settings, capabilities, verified FROM users WHERE id = ?',
        [userId]
      );
      users = usersWithProfile;
    } catch (error) {
      const [usersWithoutProfile] = await pool.query(
        'SELECT id, username, email, first_name, last_name, role, created_at FROM users WHERE id = ?',
        [userId]
      );
      users = usersWithoutProfile;
    }

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({ success: true, data: users[0] });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch profile',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

router.put('/profile', auth, upload.fields([{ name: 'profile_image', maxCount: 1 }, { name: 'cover_image', maxCount: 1 }]), async (req, res, next) => {
  try {
    const userId = req.userId;
    const { first_name, last_name, bio, phone, location, city, country, website, instagram, twitter, linkedin, facebook } = req.body;

    const fieldMap = { first_name, last_name, bio, phone, location, city, country, website, instagram, twitter, linkedin, facebook };
    const sets = [];
    const params = [];

    for (const [column, value] of Object.entries(fieldMap)) {
      if (value !== undefined) {
        sets.push(`${column} = ?`);
        params.push(value);
      }
    }

    const profileFile = req.files?.profile_image?.[0];
    const coverFile = req.files?.cover_image?.[0];

    if (sets.length === 0 && !profileFile && !coverFile) {
      return res.status(400).json({ success: false, error: 'No fields provided to update' });
    }

    let query = `UPDATE users SET ${sets.join(', ') || 'first_name = first_name'}`;

    let profileImageUrl;
    if (profileFile) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const filename = 'profile-' + uniqueSuffix + path.extname(profileFile.originalname);
      profileImageUrl = await uploadToCMS(profileFile, filename, 'profiles');
      query += `, profile_image = ?`;
      params.push(profileImageUrl);
    }

    if (coverFile) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const filename = 'cover-' + uniqueSuffix + path.extname(coverFile.originalname);
      const coverImageUrl = await uploadToCMS(coverFile, filename, 'profiles');
      query += `, cover_image = ?`;
      params.push(coverImageUrl);
    }

    query += ` WHERE id = ?`;
    params.push(userId);

    try {
      await pool.query(query, params);
    } catch (updateError) {
      // bio/location/website columns may not exist yet — retry with core fields only
      if (updateError.code !== 'ER_BAD_FIELD_ERROR') throw updateError;
      const coreSets = [];
      const coreParams = [];
      if (first_name !== undefined) { coreSets.push('first_name = ?'); coreParams.push(first_name); }
      if (last_name !== undefined) { coreSets.push('last_name = ?'); coreParams.push(last_name); }
      if (profileImageUrl) {
        coreSets.push('profile_image = ?');
        coreParams.push(profileImageUrl);
      }
      if (coreSets.length === 0) throw updateError;
      coreParams.push(userId);
      await pool.query(`UPDATE users SET ${coreSets.join(', ')} WHERE id = ?`, coreParams);
    }

    let updatedUser;
    try {
      const [userWithProfile] = await pool.query(
        'SELECT id, username, email, first_name, last_name, profile_image, cover_image, role, created_at, membership_number, membership_status, bio, location, city, country, website, phone, interests, instagram, twitter, linkedin, facebook, privacy_settings, capabilities, verified FROM users WHERE id = ?',
        [userId]
      );
      updatedUser = userWithProfile[0];
    } catch (error) {
      const [userWithoutProfile] = await pool.query(
        'SELECT id, username, email, first_name, last_name, role, created_at FROM users WHERE id = ?',
        [userId]
      );
      updatedUser = userWithoutProfile[0];
    }

    invalidateDirectoryCache();
    res.json({ success: true, data: updatedUser });
  } catch (error) {
    next(error);
  }
});

// Generic image upload for profile-related images (capability logos/photos)
router.post('/upload-image', auth, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image file provided' });
    }
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = 'profile-' + uniqueSuffix + path.extname(req.file.originalname);
    const url = await uploadToCMS(req.file, filename, 'profiles');
    res.json({ success: true, data: { url } });
  } catch (error) {
    next(error);
  }
});

// Save privacy & visibility settings
router.put('/privacy', auth, async (req, res, next) => {
  try {
    const settings = req.body;
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
      return res.status(400).json({ success: false, error: 'Invalid privacy settings' });
    }
    await pool.query('UPDATE users SET privacy_settings = ? WHERE id = ?', [JSON.stringify(settings), req.userId]);
    invalidateDirectoryCache();
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
});

// Save a capability profile (creator / business / seller)
router.put('/capabilities/:type', auth, async (req, res, next) => {
  try {
    const { type } = req.params;
    if (!['creator', 'business', 'seller'].includes(type)) {
      return res.status(400).json({ success: false, error: 'Invalid capability type' });
    }
    const data = req.body;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return res.status(400).json({ success: false, error: 'Invalid capability data' });
    }

    // Base64 data URLs bloat the capabilities JSON and make directory
    // reads extremely slow — upload them to the CMS and store the URL.
    for (const [key, value] of Object.entries(data)) {
      if (isImageDataUrl(value)) {
        data[key] = await uploadDataUrlToCMS(value, `cap-${type}-${req.userId}-${key}`, 'profiles');
      }
    }

    const [rows] = await pool.query('SELECT capabilities FROM users WHERE id = ?', [req.userId]);
    let capabilities = rows[0]?.capabilities;
    if (typeof capabilities === 'string') {
      try { capabilities = JSON.parse(capabilities); } catch { capabilities = null; }
    }
    capabilities = capabilities && typeof capabilities === 'object' ? capabilities : {};
    capabilities[type] = { ...capabilities[type], ...data };

    await pool.query('UPDATE users SET capabilities = ? WHERE id = ?', [JSON.stringify(capabilities), req.userId]);
    invalidateDirectoryCache();
    res.json({ success: true, data: capabilities[type] });
  } catch (error) {
    next(error);
  }
});

// Change password (authenticated)
router.post('/change-password', auth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Current and new password are required' });
    }
    if (newPassword.length < 8 ||
        !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      return res.status(400).json({ success: false, error: 'New password must be at least 8 characters and contain uppercase, lowercase, and a number' });
    }

    const [rows] = await pool.query('SELECT password FROM users WHERE id = ?', [req.userId]);
    if (!rows.length) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const match = await bcrypt.compare(currentPassword, rows[0].password || '');
    if (!match) {
      return res.status(401).json({ success: false, error: 'Current password is incorrect' });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hash, req.userId]);
    res.json({ success: true, message: 'Password updated' });
  } catch (error) {
    next(error);
  }
});

// Deactivate account (reversible)
router.post('/deactivate', auth, async (req, res, next) => {
  try {
    await pool.query("UPDATE users SET membership_status = 'deactivated' WHERE id = ?", [req.userId]);
    invalidateDirectoryCache();
    res.json({ success: true, message: 'Account deactivated' });
  } catch (error) {
    next(error);
  }
});

// Reactivate account (public — used on next login)
router.post('/reactivate', auth, async (req, res, next) => {
  try {
    await pool.query("UPDATE users SET membership_status = 'active' WHERE id = ?", [req.userId]);
    invalidateDirectoryCache();
    res.json({ success: true, message: 'Account reactivated' });
  } catch (error) {
    next(error);
  }
});

// Permanently delete account and owned data
router.delete('/account', auth, async (req, res, next) => {
  try {
    const { password } = req.body || {};
    if (password) {
      const [rows] = await pool.query('SELECT password FROM users WHERE id = ?', [req.userId]);
      const match = await bcrypt.compare(password, rows[0]?.password || '');
      if (!match) {
        return res.status(401).json({ success: false, error: 'Password is incorrect' });
      }
    }
    await pool.query('DELETE FROM users WHERE id = ?', [req.userId]);
    invalidateDirectoryCache();
    res.clearCookie('token');
    res.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    next(error);
  }
});

router.post('/clear-invalid-profile-images', auth, async (req, res, next) => {
  try {
    const userId = req.userId;
    
    await pool.query(
      'UPDATE users SET profile_image = NULL WHERE id = ? AND (profile_image LIKE "data:%" OR LENGTH(profile_image) > 500)',
      [userId]
    );
    
    res.json({ success: true, message: 'Invalid profile images cleared' });
  } catch (error) {
    console.error('Error clearing profile images:', error);
    next(error);
  }
});

export default router;
