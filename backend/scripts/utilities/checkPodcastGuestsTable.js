import pool from '../config/database.js';

const checkPodcastGuestsTable = async () => {
  try {
    // Check if podcast_guests table exists
    const [tables] = await pool.query("SHOW TABLES LIKE 'podcast_%'");
    
    // Check if podcast_guests table exists and its structure
    try {
      const [columns] = await pool.query('DESCRIBE podcast_guests');
      columns.forEach(col => {
      });
      
      // Get sample data
      const [rows] = await pool.query('SELECT * FROM podcast_guests LIMIT 5');
    } catch (error) {
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking podcast guests table:', error);
    process.exit(1);
  }
};

checkPodcastGuestsTable();
