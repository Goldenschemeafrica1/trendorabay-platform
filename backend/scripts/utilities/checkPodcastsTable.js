import pool from '../config/database.js';

const checkPodcastsTable = async () => {
  try {
    // Get table structure
    const [columns] = await pool.query('DESCRIBE podcasts');
    columns.forEach(col => {
    });
    
    // Get sample data
    const [rows] = await pool.query('SELECT * FROM podcasts LIMIT 3');
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking podcasts table:', error);
    process.exit(1);
  }
};

checkPodcastsTable();
