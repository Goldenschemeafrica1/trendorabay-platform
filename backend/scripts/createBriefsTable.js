import pool from '../config/database.js';

const createBriefsTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS briefs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(100),
        description TEXT,
        budget VARCHAR(100),
        timeline VARCHAR(100),
        location VARCHAR(255),
        skills TEXT,
        urgent TINYINT(1) DEFAULT 0,
        status ENUM('open', 'closed') DEFAULT 'open',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user (user_id),
        INDEX idx_status (status),
        INDEX idx_category (category),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    process.exit(0);
  } catch (error) {
    console.error('Error creating briefs table:', error);
    process.exit(1);
  }
};

createBriefsTable();
