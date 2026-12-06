import pool from '../config/database.js';

async function runMigration() {
  try {
    
    // Check if columns already exist
    const [columns] = await pool.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'stories' 
      AND TABLE_SCHEMA = DATABASE()
    `);
    
    const columnNames = columns.map(col => col.COLUMN_NAME);
    
    if (columnNames.includes('featured_image_url_2') && columnNames.includes('featured_image_url_3')) {
      process.exit(0);
    }
    
    // Add columns one at a time
    if (!columnNames.includes('featured_image_url_2')) {
      await pool.query('ALTER TABLE stories ADD COLUMN featured_image_url_2 VARCHAR(500) AFTER featured_image_url');
    }
    
    if (!columnNames.includes('featured_image_url_3')) {
      await pool.query('ALTER TABLE stories ADD COLUMN featured_image_url_3 VARCHAR(500) AFTER featured_image_url_2');
    }
    
    
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
