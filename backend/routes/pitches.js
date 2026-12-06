import express from 'express';
import pool from '../config/database.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { uploadToCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import auth from '../middleware/auth.js';
import adminAuth from '../middleware/adminAuth.js';
import { validateMagicNumber, supportsMagicValidation } from '../middleware/fileValidator.js';

const router = express.Router();

// Configure multer for file uploads (memory storage for Cloudinary)
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // First check extension
    const allowedExtensions = ['.doc', '.docx', '.pdf', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      return cb(new Error('Invalid file type. Only .doc, .docx, .pdf, and .txt files are allowed.'), false);
    }

    // Map extensions to MIME types for magic number validation
    const extToMime = {
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.pdf': 'application/pdf',
      '.txt': 'text/plain'
    };

    const expectedMime = extToMime[ext];

    // For text files, skip magic number validation
    if (ext === '.txt') {
      return cb(null, true);
    }

    // Validate magic numbers for binary files
    if (file.buffer) {
      const isValid = validateMagicNumber(file.buffer, expectedMime);
      if (!isValid) {
        return cb(new Error('File content does not match the declared file type. This may indicate a spoofed file.'), false);
      }
    }

    cb(null, true);
  }
});

// Get all pitches (admin only — contains applicant PII)
router.get('/', adminAuth, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    
    let query = 'SELECT * FROM pitch_submissions WHERE 1=1';
    const params = [];
    
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// Get current user's pitches (dashboard)
router.get('/mine', auth, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM pitch_submissions WHERE (user_id = ? OR (user_id IS NULL AND email = ?))';
    const params = [req.userId, req.userEmail || ''];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    let rows;
    try {
      [rows] = await pool.query(query, params);
    } catch (queryError) {
      // user_id column may not exist yet — fall back to email-only match
      if (queryError.code !== 'ER_BAD_FIELD_ERROR') throw queryError;
      const fallbackParams = [req.userEmail || ''];
      let fallback = 'SELECT * FROM pitch_submissions WHERE email = ?';
      if (status) {
        fallback += ' AND status = ?';
        fallbackParams.push(status);
      }
      fallback += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
      fallbackParams.push(parseInt(limit), offset);
      [rows] = await pool.query(fallback, fallbackParams);
    }
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// Get pitch by ID (owner or admin)
router.get('/:id', auth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM pitch_submissions WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Pitch not found' });
    }

    const pitch = rows[0];
    const isOwner = pitch.user_id === req.userId || (!pitch.user_id && pitch.email === req.userEmail);
    const isAdmin = req.userRole === 'admin' || req.userRole === 'superadmin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, error: 'Not authorized to view this pitch' });
    }

    res.json({ success: true, data: pitch });
  } catch (error) {
    next(error);
  }
});

// Create pitch
router.post('/', auth, upload.single('articleAttachment'), async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone,
      topic,
      pitchTitle,
      pitchDescription,
      authorBio,
      socialMedia,
      topicsOfInterest,
      previousPublications,
      experience,
      wordCount,
      timeline
    } = req.body;

    // Validate required fields
    if (!fullName || !email || !pitchTitle) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: fullName, email, and pitchTitle are required'
      });
    }

    let articleAttachment = null;

    // Upload file to Cloudinary if present
    if (req.file) {
      // file.buffer is populated here (unlike inside multer's fileFilter) —
      // verify content matches the declared type before doing anything with it.
      const expectedMime = {
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.pdf': 'application/pdf'
      }[path.extname(req.file.originalname).toLowerCase()];

      if (expectedMime && supportsMagicValidation(expectedMime) &&
          !validateMagicNumber(req.file.buffer, expectedMime)) {
        return res.status(400).json({
          success: false,
          error: 'File content does not match the declared file type'
        });
      }

      if (!isCloudinaryConfigured()) {
        console.warn('Cloudinary not configured. Skipping file upload.');
        // Continue without file upload - pitch will be saved without attachment
      } else {
        try {
          // Create a temporary file for Cloudinary upload.
          // Use a sanitized basename only — never trust client filenames.
          const tempDir = path.join(process.cwd(), 'temp');
          if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
          }

          const safeName = path.basename(req.file.originalname).replace(/[^a-zA-Z0-9._-]/g, '-');
          const tempFilePath = path.join(tempDir, `${Date.now()}-${safeName}`);
          fs.writeFileSync(tempFilePath, req.file.buffer);

          // Upload to Cloudinary
          const uploadResult = await uploadToCloudinary(
            { path: tempFilePath },
            'pitch-submissions'
          );

          articleAttachment = uploadResult.url;

          // Clean up temp file
          fs.unlinkSync(tempFilePath);

        } catch (uploadError) {
          console.error('Cloudinary upload error:', uploadError);
          // Continue without file upload - pitch will be saved without attachment
          console.warn('Continuing without file attachment due to upload error');
        }
      }
    }


    // user_id / word_count / timeline columns are added by the dashboard migration;
    // fall back to the original insert if they don't exist yet
    let result;
    try {
      [result] = await pool.query(
        `INSERT INTO pitch_submissions (
          user_id,
          full_name,
          email,
          phone,
          topic,
          pitch_title,
          pitch_description,
          author_bio,
          social_media,
          topics_of_interest,
          previous_publications,
          experience,
          article_attachment,
          word_count,
          timeline,
          submitted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
          req.userId || null,
          fullName || null,
          email || null,
          phone || null,
          topic || null,
          pitchTitle,
          pitchDescription,
          authorBio || null,
          socialMedia ? JSON.stringify(socialMedia) : null,
          topicsOfInterest ? JSON.stringify(topicsOfInterest) : null,
          previousPublications || null,
          experience || null,
          articleAttachment || null,
          wordCount || null,
          timeline || null
        ]
      );
    } catch (insertError) {
      if (insertError.code !== 'ER_BAD_FIELD_ERROR') throw insertError;
      [result] = await pool.query(
        `INSERT INTO pitch_submissions (
          full_name,
          email,
          phone,
          topic,
          pitch_title,
          pitch_description,
          author_bio,
          social_media,
          topics_of_interest,
          previous_publications,
          experience,
          article_attachment
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          fullName || null,
          email || null,
          phone || null,
          topic || null,
          pitchTitle,
          pitchDescription,
          authorBio || null,
          socialMedia ? JSON.stringify(socialMedia) : null,
          topicsOfInterest ? JSON.stringify(topicsOfInterest) : null,
          previousPublications || null,
          experience || null,
          articleAttachment || null
        ]
      );
    }

    const [newPitch] = await pool.query(
      'SELECT * FROM pitch_submissions WHERE id = ?',
      [result.insertId]
    );
    res.status(201).json({ success: true, data: newPitch[0] });
  } catch (error) {
    console.error('Pitch submission error:', error);

    // Check if table doesn't exist
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.status(500).json({
        success: false,
        error: 'Database table does not exist. Please contact administrator.'
      });
    }

    next(error);
  }
});

// Update pitch status (admin only)
router.patch('/:id/status', adminAuth, async (req, res, next) => {
  try {
    const { status } = req.body;
    await pool.query(
      'UPDATE pitch_submissions SET status = ? WHERE id = ?',
      [status, req.params.id]
    );
    const [updated] = await pool.query(
      'SELECT * FROM pitch_submissions WHERE id = ?',
      [req.params.id]
    );
    res.json({ success: true, data: updated[0] });
  } catch (error) {
    next(error);
  }
});

// Delete pitch (owner or admin)
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const [pitches] = await pool.query(
      'SELECT user_id, email FROM pitch_submissions WHERE id = ?',
      [req.params.id]
    );
    if (pitches.length === 0) {
      return res.status(404).json({ success: false, error: 'Pitch not found' });
    }

    const pitch = pitches[0];
    const isOwner = pitch.user_id === req.userId || (!pitch.user_id && pitch.email === req.userEmail);
    const isAdmin = req.userRole === 'admin' || req.userRole === 'superadmin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, error: 'Not authorized to delete this pitch' });
    }

    await pool.query(
      'DELETE FROM pitch_submissions WHERE id = ?',
      [req.params.id]
    );
    res.json({ success: true, message: 'Pitch deleted successfully' });
  } catch (error) {
    // user_id column may not exist yet — fall back to email check
    if (error.code === 'ER_BAD_FIELD_ERROR') {
      try {
        const [pitches] = await pool.query(
          'SELECT email FROM pitch_submissions WHERE id = ?',
          [req.params.id]
        );
        if (pitches.length === 0) {
          return res.status(404).json({ success: false, error: 'Pitch not found' });
        }
        const isAdmin = req.userRole === 'admin' || req.userRole === 'superadmin';
        if (pitches[0].email !== req.userEmail && !isAdmin) {
          return res.status(403).json({ success: false, error: 'Not authorized to delete this pitch' });
        }
        await pool.query('DELETE FROM pitch_submissions WHERE id = ?', [req.params.id]);
        return res.json({ success: true, message: 'Pitch deleted successfully' });
      } catch (fallbackError) {
        return next(fallbackError);
      }
    }
    next(error);
  }
});

export default router;
