import pool from '../config/database.js';

const createBriefProposalsTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS brief_proposals (
        id INT AUTO_INCREMENT PRIMARY KEY,
        brief_id INT NOT NULL,
        user_id INT NOT NULL,
        cover_letter TEXT NOT NULL,
        proposed_rate VARCHAR(100),
        timeline VARCHAR(100),
        status ENUM('pending', 'shortlisted', 'accepted', 'rejected') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (brief_id) REFERENCES briefs(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY uq_brief_user (brief_id, user_id),
        INDEX idx_user (user_id),
        INDEX idx_status (status),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    process.exit(0);
  } catch (error) {
    console.error('Error creating brief proposals table:', error);
    process.exit(1);
  }
};

createBriefProposalsTable();
