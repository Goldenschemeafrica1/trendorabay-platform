import pool from '../config/database.js';

async function addAllImageColumns() {
  try {
    
    // Check existing columns
    const [columns] = await pool.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'stories' 
      AND TABLE_SCHEMA = DATABASE()
    `);
    
    const columnNames = columns.map(col => col.COLUMN_NAME);
    
    // Add featured_image_url_2 if it doesn't exist
    if (!columnNames.includes('featured_image_url_2')) {
      await pool.query('ALTER TABLE stories ADD COLUMN featured_image_url_2 VARCHAR(500) AFTER featured_image_url');
    } else {
    }
    
    // Add featured_image_url_3 if it doesn't exist
    if (!columnNames.includes('featured_image_url_3')) {
      await pool.query('ALTER TABLE stories ADD COLUMN featured_image_url_3 VARCHAR(500) AFTER featured_image_url_2');
    } else {
    }
    
    // Add featured_image_url_4 if it doesn't exist
    if (!columnNames.includes('featured_image_url_4')) {
      await pool.query('ALTER TABLE stories ADD COLUMN featured_image_url_4 VARCHAR(500) AFTER featured_image_url_3');
    } else {
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

addAllImageColumns();
