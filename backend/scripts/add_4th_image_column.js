import pool from '../config/database.js';

async function addFourthImageColumn() {
  try {
    
    // Check if column already exists
    const [columns] = await pool.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'stories' 
      AND TABLE_SCHEMA = DATABASE()
    `);
    
    const columnNames = columns.map(col => col.COLUMN_NAME);
    
    if (columnNames.includes('featured_image_url_4')) {
      process.exit(0);
    }
    
    // Add the 4th image column
    await pool.query('ALTER TABLE stories ADD COLUMN featured_image_url_4 VARCHAR(500) AFTER featured_image_url_3');
    
    
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

addFourthImageColumn();
