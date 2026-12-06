import express from 'express';
import multer from 'multer';
import path from 'path';
import pool from '../config/database.js';
import auth from '../middleware/auth.js';
import { uploadToCMS } from '../utils/uploadToCMS.js';

const router = express.Router();

const mediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^(image|video|audio)\//.test(file.mimetype)) return cb(null, true);
    cb(new Error('Only image, video or audio files are allowed'));
  }
});

const uploadMedia = (req, res, next) => {
  mediaUpload.single('media')(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ success: false, error: 'File too large — maximum size is 200MB' });
    }
    return res.status(400).json({ success: false, error: err.message || 'Upload failed' });
  });
};

// Upload post media (image/video/audio), returns the hosted URL
router.post('/upload', auth, uploadMedia, async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No media file provided' });
    }
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const filename = 'post-' + uniqueSuffix + path.extname(req.file.originalname);
    const url = await uploadToCMS(req.file, filename, 'community-posts');
    res.json({ success: true, data: { url } });
  } catch (error) {
    next(error);
  }
});

// Get posts for a community
router.get('/community/:communityId', async (req, res, next) => {
  try {
    const { communityId } = req.params;
    const { page = 1, limit = 20, user_id } = req.query;
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(
      `SELECT cp.*, u.username, u.first_name, u.last_name, u.profile_image
       FROM community_posts cp
       INNER JOIN users u ON cp.user_id = u.id
       WHERE cp.community_id = ?
       ORDER BY cp.created_at DESC
       LIMIT ? OFFSET ?`,
      [communityId, parseInt(limit), offset]
    );

    // Which posts this user already liked
    let likedIds = new Set();
    if (user_id) {
      const [liked] = await pool.query(
        `SELECT cpl.post_id FROM community_post_likes cpl
         INNER JOIN community_posts cp ON cpl.post_id = cp.id
         WHERE cpl.user_id = ? AND cp.community_id = ?`,
        [user_id, communityId]
      );
      likedIds = new Set(liked.map(l => l.post_id));
    }

    // Add likes and comments counts to each post
    const postsWithCounts = await Promise.all(rows.map(async (post) => {
      const [likes] = await pool.query(
        'SELECT COUNT(*) as count FROM community_post_likes WHERE post_id = ?',
        [post.id]
      );
      const [comments] = await pool.query(
        'SELECT COUNT(*) as count FROM community_post_comments WHERE post_id = ?',
        [post.id]
      );
      return {
        ...post,
        likes_count: likes[0].count,
        comments_count: comments[0].count,
        liked: likedIds.has(post.id)
      };
    }));

    res.json({ success: true, data: postsWithCounts });
  } catch (error) {
    console.error('Error fetching community posts:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get a single post with comments
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const [posts] = await pool.query(
      `SELECT cp.*, u.username, u.first_name, u.last_name, u.profile_image
       FROM community_posts cp
       INNER JOIN users u ON cp.user_id = u.id
       WHERE cp.id = ?`,
      [id]
    );

    if (posts.length === 0) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    const post = posts[0];

    // Get comments
    const [comments] = await pool.query(
      `SELECT cpc.*, u.username, u.first_name, u.last_name, u.profile_image
       FROM community_post_comments cpc
       INNER JOIN users u ON cpc.user_id = u.id
       WHERE cpc.post_id = ?
       ORDER BY cpc.created_at ASC`,
      [id]
    );

    res.json({ success: true, data: { ...post, comments } });
  } catch (error) {
    next(error);
  }
});

// Create a new post
router.post('/', auth, async (req, res, next) => {
  try {
    const { community_id, content, image_url, poll_data } = req.body;
    const user_id = req.userId;

    if (!community_id) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    if (!content && !image_url) {
      return res.status(400).json({ success: false, error: 'Post must have either content or an image' });
    }

    // Check if user is a member of the community
    const [membership] = await pool.query(
      'SELECT * FROM community_members WHERE user_id = ? AND community_id = ? AND status = "active"',
      [user_id, community_id]
    );

    if (membership.length === 0) {
      return res.status(403).json({ success: false, error: 'You must join this community to post' });
    }

    const [result] = await pool.query(
      `INSERT INTO community_posts (community_id, user_id, content, image_url, poll_data)
       VALUES (?, ?, ?, ?, ?)`,
      [community_id, user_id, content || '', image_url || null, poll_data ? JSON.stringify(poll_data) : null]
    );

    const [newPost] = await pool.query(
      `SELECT cp.*, u.username, u.first_name, u.last_name, u.profile_image
       FROM community_posts cp
       INNER JOIN users u ON cp.user_id = u.id
       WHERE cp.id = ?`,
      [result.insertId]
    );

    res.status(201).json({ success: true, data: newPost[0] });
  } catch (error) {
    next(error);
  }
});

// Toggle like on a post
router.post('/:id/like', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const user_id = req.userId;

    // Check if already liked
    const [existing] = await pool.query(
      'SELECT * FROM community_post_likes WHERE post_id = ? AND user_id = ?',
      [id, user_id]
    );

    if (existing.length > 0) {
      // Unlike
      await pool.query(
        'DELETE FROM community_post_likes WHERE post_id = ? AND user_id = ?',
        [id, user_id]
      );
      await pool.query(
        'UPDATE community_posts SET likes_count = GREATEST(0, likes_count - 1) WHERE id = ?',
        [id]
      );
      res.json({ success: true, liked: false });
    } else {
      // Like
      await pool.query(
        'INSERT INTO community_post_likes (post_id, user_id) VALUES (?, ?)',
        [id, user_id]
      );
      await pool.query(
        'UPDATE community_posts SET likes_count = likes_count + 1 WHERE id = ?',
        [id]
      );
      res.json({ success: true, liked: true });
    }
  } catch (error) {
    next(error);
  }
});

// Add comment to a post
router.post('/:id/comments', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const user_id = req.userId;

    if (!content) {
      return res.status(400).json({ success: false, error: 'Content required' });
    }

    const [result] = await pool.query(
      `INSERT INTO community_post_comments (post_id, user_id, content)
       VALUES (?, ?, ?)`,
      [id, user_id, content]
    );

    await pool.query(
      'UPDATE community_posts SET comments_count = comments_count + 1 WHERE id = ?',
      [id]
    );

    const [newComment] = await pool.query(
      `SELECT cpc.*, u.username, u.first_name, u.last_name, u.profile_image
       FROM community_post_comments cpc
       INNER JOIN users u ON cpc.user_id = u.id
       WHERE cpc.id = ?`,
      [result.insertId]
    );

    res.status(201).json({ success: true, data: newComment[0] });
  } catch (error) {
    next(error);
  }
});

// Delete a post (owner or admin)
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const user_id = req.userId;
    const isAdmin = req.userRole === 'admin' || req.userRole === 'superadmin';

    // Check if user owns the post
    const [post] = await pool.query(
      'SELECT * FROM community_posts WHERE id = ? AND user_id = ?',
      [id, user_id]
    );

    if (post.length === 0 && !isAdmin) {
      return res.status(403).json({ success: false, error: 'You can only delete your own posts' });
    }

    await pool.query('DELETE FROM community_posts WHERE id = ?', [id]);
    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Update a post (owner or admin)
router.put('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const user_id = req.userId;
    const isAdmin = req.userRole === 'admin' || req.userRole === 'superadmin';

    if (!content) {
      return res.status(400).json({ success: false, error: 'Content required' });
    }

    // Check if user owns the post
    const [post] = await pool.query(
      'SELECT * FROM community_posts WHERE id = ? AND user_id = ?',
      [id, user_id]
    );

    if (post.length === 0 && !isAdmin) {
      return res.status(403).json({ success: false, error: 'You can only edit your own posts' });
    }

    await pool.query(
      'UPDATE community_posts SET content = ? WHERE id = ?',
      [content, id]
    );

    const [updatedPost] = await pool.query(
      `SELECT cp.*, u.username, u.first_name, u.last_name, u.profile_image
       FROM community_posts cp
       INNER JOIN users u ON cp.user_id = u.id
       WHERE cp.id = ?`,
      [id]
    );

    res.json({ success: true, data: updatedPost[0] });
  } catch (error) {
    next(error);
  }
});

// Vote on a post poll
router.post('/:id/poll-vote', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { option_index } = req.body;
    const user_id = req.userId;

    if (option_index === undefined) {
      return res.status(400).json({ success: false, error: 'Option index required' });
    }

    const [posts] = await pool.query('SELECT poll_data FROM community_posts WHERE id = ?', [id]);
    if (posts.length === 0 || !posts[0].poll_data) {
      return res.status(404).json({ success: false, error: 'Poll not found' });
    }

    let pollData = posts[0].poll_data;
    if (typeof pollData === 'string') pollData = JSON.parse(pollData);

    const voters = pollData.voters || [];
    if (voters.includes(user_id)) {
      return res.json({ success: true, data: pollData, alreadyVoted: true });
    }

    if (!pollData.options[option_index]) {
      return res.status(400).json({ success: false, error: 'Invalid option' });
    }

    pollData.options[option_index].votes = (pollData.options[option_index].votes || 0) + 1;
    pollData.voters = [...voters, user_id];

    await pool.query('UPDATE community_posts SET poll_data = ? WHERE id = ?', [JSON.stringify(pollData), id]);
    res.json({ success: true, data: pollData });
  } catch (error) {
    next(error);
  }
});

export default router;
