import pool from '../config/database.js';

const run = async () => {
  try {
    const [cols] = await pool.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'listings' AND COLUMN_NAME = 'showcase'`
    );
    if (cols.length) {
      process.exit(0);
    }
    await pool.query('ALTER TABLE listings ADD COLUMN showcase TINYINT(1) NOT NULL DEFAULT 0 AFTER status');
    process.exit(0);
  } catch (error) {
    console.error('Error adding showcase column:', error);
    process.exit(1);
  }
};

run();
