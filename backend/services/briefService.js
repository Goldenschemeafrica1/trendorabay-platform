import pool from '../config/database.js';

/**
 * Brief Service
 * Business logic for client briefs posted to creators
 */

const BRIEF_FIELDS = `
  b.id, b.user_id, b.title, b.category, b.description, b.budget,
  b.timeline, b.location, b.skills, b.urgent, b.status, b.created_at
`;

/**
 * Get open briefs with the posting client's name and proposal counts
 */
export const getBriefs = async ({ status = 'open', category } = {}) => {
  let query = `
    SELECT ${BRIEF_FIELDS},
      COALESCE(
        NULLIF(TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))), ''),
        u.username,
        'Client'
      ) AS client_name,
      u.profile_image AS client_avatar,
      (SELECT COUNT(*) FROM brief_proposals bp WHERE bp.brief_id = b.id) AS proposal_count
    FROM briefs b
    LEFT JOIN users u ON b.user_id = u.id
    WHERE b.status = ?
  `;
  const params = [status];

  if (category) {
    query += ' AND b.category = ?';
    params.push(category);
  }

  query += ' ORDER BY b.urgent DESC, b.created_at DESC';

  const [rows] = await pool.query(query, params);
  return rows;
};

/**
 * Get a single brief by ID
 */
export const getBriefById = async (id) => {
  const [rows] = await pool.query(
    `SELECT ${BRIEF_FIELDS},
       COALESCE(
         NULLIF(TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))), ''),
         u.username,
         'Client'
       ) AS client_name,
       u.profile_image AS client_avatar
     FROM briefs b
     LEFT JOIN users u ON b.user_id = u.id
     WHERE b.id = ?`,
    [id]
  );
  return rows[0] || null;
};

/**
 * Create a new brief
 */
export const createBrief = async (userId, data) => {
  const {
    title,
    category,
    description,
    budget,
    timeline,
    location,
    skills,
    urgent = false
  } = data;

  const [result] = await pool.query(
    `INSERT INTO briefs
      (user_id, title, category, description, budget, timeline, location, skills, urgent, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')`,
    [
      userId,
      title,
      category || null,
      description || null,
      budget || null,
      timeline || null,
      location || null,
      skills || null,
      urgent ? 1 : 0
    ]
  );

  return getBriefById(result.insertId);
};

/**
 * Update a brief (owner only)
 */
export const updateBrief = async (id, userId, data) => {
  const brief = await getBriefById(id);
  if (!brief || brief.user_id !== userId) {
    const err = new Error('Not authorized to edit this brief');
    err.statusCode = 403;
    throw err;
  }

  const {
    title,
    category,
    description,
    budget,
    timeline,
    location,
    skills,
    urgent = false
  } = data;

  await pool.query(
    `UPDATE briefs
     SET title = ?, category = ?, description = ?, budget = ?, timeline = ?,
         location = ?, skills = ?, urgent = ?
     WHERE id = ?`,
    [
      title,
      category || null,
      description || null,
      budget || null,
      timeline || null,
      location || null,
      skills || null,
      urgent ? 1 : 0,
      id
    ]
  );

  return getBriefById(id);
};

/**
 * Delete a brief (owner only)
 */
export const deleteBrief = async (id, userId) => {
  const brief = await getBriefById(id);
  if (!brief || brief.user_id !== userId) {
    const err = new Error('Not authorized to delete this brief');
    err.statusCode = 403;
    throw err;
  }
  await pool.query('DELETE FROM briefs WHERE id = ?', [id]);
};

/**
 * Submit a proposal on a brief (creator applies)
 * Returns the created proposal, or null if already applied / brief not open
 */
export const createProposal = async (briefId, userId, data) => {
  const brief = await getBriefById(briefId);
  if (!brief || brief.status !== 'open') {
    const err = new Error('Brief is not open for proposals');
    err.statusCode = 404;
    throw err;
  }
  if (brief.user_id === userId) {
    const err = new Error('You cannot apply to your own brief');
    err.statusCode = 400;
    throw err;
  }

  const { coverLetter, proposedRate, timeline } = data;

  try {
    const [result] = await pool.query(
      `INSERT INTO brief_proposals (brief_id, user_id, cover_letter, proposed_rate, timeline)
       VALUES (?, ?, ?, ?, ?)`,
      [briefId, userId, coverLetter, proposedRate || null, timeline || null]
    );

    const [rows] = await pool.query(
      `SELECT id, brief_id, user_id, cover_letter, proposed_rate, timeline, status, created_at
       FROM brief_proposals WHERE id = ?`,
      [result.insertId]
    );
    return rows[0];
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      const err = new Error('You have already applied to this brief');
      err.statusCode = 409;
      throw err;
    }
    throw error;
  }
};

/**
 * Get the brief IDs a user has already applied to
 */
export const getAppliedBriefIds = async (userId) => {
  const [rows] = await pool.query(
    'SELECT brief_id FROM brief_proposals WHERE user_id = ?',
    [userId]
  );
  return rows.map(r => r.brief_id);
};

/**
 * Get proposals for a brief (owner view)
 */
export const getBriefProposals = async (briefId, ownerId) => {
  const brief = await getBriefById(briefId);
  if (!brief || brief.user_id !== ownerId) {
    const err = new Error('Not authorized to view proposals for this brief');
    err.statusCode = 403;
    throw err;
  }

  const [rows] = await pool.query(
    `SELECT bp.id, bp.user_id, bp.cover_letter, bp.proposed_rate, bp.timeline,
            bp.status, bp.created_at,
       COALESCE(
         NULLIF(TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))), ''),
         u.username,
         'Creator'
       ) AS creator_name,
       u.profile_image AS creator_avatar
     FROM brief_proposals bp
     LEFT JOIN users u ON bp.user_id = u.id
     WHERE bp.brief_id = ?
     ORDER BY bp.created_at DESC`,
    [briefId]
  );
  return rows;
};
