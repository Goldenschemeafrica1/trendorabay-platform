import pool from '../../config/database.js';
import auth from '../../middleware/auth.js';
import express from 'express';

const router = express.Router();

// Get user's communities
router.get('/communities', auth, async (req, res) => {
  try {
    const userId = req.userId;
    
    const [communities] = await pool.query(
      `SELECT c.id, c.name, c.description, c.slug, cm.joined_at
       FROM communities c
       INNER JOIN community_members cm ON c.id = cm.community_id
       WHERE cm.user_id = ?
       ORDER BY cm.joined_at DESC`,
      [userId]
    );
    
    res.json({ success: true, data: communities });
  } catch (error) {
    console.error('Error fetching user communities:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch communities' });
  }
});

// Get user's posts (from community_posts)
router.get('/posts', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    
    const [posts] = await pool.query(
      `SELECT cp.id, cp.content, cp.image_url, cp.likes_count, cp.comments_count, cp.created_at,
              c.name as community_name, c.slug as community_slug
       FROM community_posts cp
       LEFT JOIN communities c ON cp.community_id = c.id
       WHERE cp.user_id = ?
       ORDER BY cp.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, limit, offset]
    );
    
    const [countResult] = await pool.query(
      'SELECT COUNT(*) as total FROM community_posts WHERE user_id = ?',
      [userId]
    );
    
    res.json({ 
      success: true, 
      data: posts,
      total: countResult[0].total
    });
  } catch (error) {
    console.error('Error fetching user posts:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch posts' });
  }
});

// Get user's saved items
router.get('/saved', auth, async (req, res) => {
  try {
    const userId = req.userId;
    
    const [saved] = await pool.query(
      `SELECT id, item_type, item_id, title, source, saved_at
       FROM saved_items
       WHERE user_id = ?
       ORDER BY saved_at DESC`,
      [userId]
    );
    
    res.json({ success: true, data: saved });
  } catch (error) {
    console.error('Error fetching saved items:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch saved items' });
  }
});

// Toggle saved item — saves if absent, unsaves if present
router.post('/saved/toggle', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { item_type, item_id, title, source } = req.body;

    if (!item_type || !item_id) {
      return res.status(400).json({ success: false, error: 'item_type and item_id are required' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM saved_items WHERE user_id = ? AND item_type = ? AND item_id = ?',
      [userId, item_type, item_id]
    );

    if (existing.length > 0) {
      await pool.query('DELETE FROM saved_items WHERE id = ?', [existing[0].id]);
      return res.json({ success: true, saved: false });
    }

    await pool.query(
      'INSERT INTO saved_items (user_id, item_type, item_id, title, source) VALUES (?, ?, ?, ?, ?)',
      [userId, item_type, item_id, (title || '').substring(0, 255), (source || '').substring(0, 255)]
    );
    res.json({ success: true, saved: true });
  } catch (error) {
    console.error('Error toggling saved item:', error);
    res.status(500).json({ success: false, error: 'Failed to save item' });
  }
});

// Remove saved item
router.delete('/saved/:id', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;
    
    await pool.query(
      'DELETE FROM saved_items WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    
    res.json({ success: true, message: 'Item removed from saved' });
  } catch (error) {
    console.error('Error removing saved item:', error);
    res.status(500).json({ success: false, error: 'Failed to remove item' });
  }
});

// Content & activity: articles, briefs, communities, saved items, opportunities
router.get('/content', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const ARTICLE_COND = `(article_attachment IS NOT NULL AND article_attachment != '')
      OR (topic IS NOT NULL AND topic != '') OR word_count IS NOT NULL`;

    const [articles] = await pool.query(
      `SELECT id, COALESCE(NULLIF(topic, ''), pitch_title) AS title, status, created_at
       FROM pitch_submissions
       WHERE user_id = ? AND (${ARTICLE_COND})
       ORDER BY created_at DESC`,
      [userId]
    );

    const [briefs] = await pool.query(
      `SELECT id, title, status, created_at
       FROM briefs
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    const [communities] = await pool.query(
      `SELECT c.id, c.name, c.slug, cm.joined_at
       FROM communities c
       INNER JOIN community_members cm ON c.id = cm.community_id
       WHERE cm.user_id = ?
       ORDER BY cm.joined_at DESC`,
      [userId]
    );

    const [savedStories] = await pool.query(
      `SELECT id, item_id, title, saved_at
       FROM saved_items WHERE user_id = ? AND item_type = 'story'
       ORDER BY saved_at DESC`,
      [userId]
    );

    const [savedOpportunities] = await pool.query(
      `SELECT id, item_id, title, saved_at
       FROM saved_items WHERE user_id = ? AND item_type = 'opportunity'
       ORDER BY saved_at DESC`,
      [userId]
    );

    const [savedPosts] = await pool.query(
      `SELECT si.id, si.item_id, si.saved_at, cp.community_id,
              COALESCE(NULLIF(LEFT(cp.content, 80), ''), 'Post') AS title
       FROM saved_items si
       LEFT JOIN community_posts cp ON cp.id = si.item_id
       WHERE si.user_id = ? AND si.item_type = 'community_post'
       ORDER BY si.saved_at DESC`,
      [userId]
    );

    const [opportunities] = await pool.query(
      `SELECT id, title, status, review_status, created_at
       FROM opportunities WHERE submitted_by = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    const [briefApplications] = await pool.query(
      `SELECT bp.id, bp.brief_id, bp.status, bp.proposed_rate, bp.timeline, bp.created_at,
              COALESCE(b.title, CONCAT('Brief #', bp.brief_id)) AS title
       FROM brief_proposals bp
       LEFT JOIN briefs b ON b.id = bp.brief_id
       WHERE bp.user_id = ?
       ORDER BY bp.created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        articles,
        briefs,
        briefApplications,
        communities,
        savedStories,
        savedOpportunities,
        savedPosts,
        opportunities
      }
    });
  } catch (error) {
    console.error('Error fetching user content:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch content' });
  }
});

// Get user's activity
router.get('/activity', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const limit = parseInt(req.query.limit) || 10;
    
    const [activity] = await pool.query(
      `SELECT id, activity_type, activity_text, related_id, related_type, created_at
       FROM user_activity
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ?`,
      [userId, limit]
    );
    
    res.json({ success: true, data: activity });
  } catch (error) {
    console.error('Error fetching user activity:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch activity' });
  }
});

// Get user's stats
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.userId;
    
    const [postsCount] = await pool.query(
      'SELECT COUNT(*) as count FROM community_posts WHERE user_id = ?',
      [userId]
    );
    
    const [discussionsCount] = await pool.query(
      'SELECT COUNT(*) as count FROM community_discussions WHERE user_id = ?',
      [userId]
    );
    
    const [communitiesCount] = await pool.query(
      'SELECT COUNT(*) as count FROM community_members WHERE user_id = ?',
      [userId]
    );
    
    const [followersCount] = await pool.query(
      'SELECT COUNT(*) as count FROM follows WHERE following_id = ?',
      [userId]
    );
    
    const [followingCount] = await pool.query(
      'SELECT COUNT(*) as count FROM follows WHERE follower_id = ?',
      [userId]
    );
    
    res.json({
      success: true,
      data: {
        posts: postsCount[0].count,
        discussions: discussionsCount[0].count,
        communities: communitiesCount[0].count,
        followers: followersCount[0].count,
        following: followingCount[0].count
      }
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch stats' });
  }
});

export default router;
