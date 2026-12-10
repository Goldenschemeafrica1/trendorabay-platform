import express from 'express';
import pool from '../../config/database.js';
import auth from '../../middleware/auth.js';

const router = express.Router();

// Get recent members across all communities (for the public communities page sidebar)
router.get('/members/recent', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.username, u.first_name, u.last_name,
              u.profile_image_url AS avatar, ANY_VALUE(c.name) AS community_name,
              MAX(cm.joined_at) AS joined_at
       FROM community_members cm
       JOIN users u ON cm.user_id = u.id
       JOIN communities c ON cm.community_id = c.id
       GROUP BY u.id
       ORDER BY joined_at DESC
       LIMIT 12`
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// Get community members
router.get('/:id/members', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.username, u.first_name, u.last_name, u.country, u.profile_image_url as avatar,
              cm.role, cm.joined_at
       FROM community_members cm
       JOIN users u ON cm.user_id = u.id
       WHERE cm.community_id = ?
       ORDER BY cm.joined_at DESC`,
      [req.params.id]
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// Join community
router.post('/:id/join', auth, async (req, res, next) => {
  try {
    const user_id = req.userId;

    // Check if already a member
    const [existing] = await pool.query(
      'SELECT * FROM community_members WHERE community_id = ? AND user_id = ?',
      [req.params.id, user_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ success: false, error: 'Already a member' });
    }

    await pool.query(
      `INSERT INTO community_members (community_id, user_id, role, joined_at)
       VALUES (?, ?, 'member', NOW())`,
      [req.params.id, user_id]
    );

    // Update member count
    await pool.query(
      'UPDATE communities SET member_count = member_count + 1 WHERE id = ?',
      [req.params.id]
    );

    res.json({ success: true, message: 'Joined community successfully' });
  } catch (error) {
    console.error('Error joining community:', error);
    next(error);
  }
});

// Leave community
router.post('/:id/leave', auth, async (req, res, next) => {
  try {
    const user_id = req.userId;

    await pool.query(
      'DELETE FROM community_members WHERE community_id = ? AND user_id = ?',
      [req.params.id, user_id]
    );
    
    // Update member count
    await pool.query(
      'UPDATE communities SET member_count = member_count - 1 WHERE id = ?',
      [req.params.id]
    );
    
    res.json({ success: true, message: 'Left community successfully' });
  } catch (error) {
    console.error('Error leaving community:', error);
    next(error);
  }
});



export default router;
