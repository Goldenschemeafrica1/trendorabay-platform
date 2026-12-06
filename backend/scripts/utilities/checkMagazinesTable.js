import pool from '../config/database.js';

const checkMagazinesTable = async () => {
  try {
    // Get table structure
    const [columns] = await pool.query('DESCRIBE magazines');
    columns.forEach(col => {
    });
    
    // Get sample data
    const [rows] = await pool.query('SELECT * FROM magazines LIMIT 3');
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking magazines table:', error);
    process.exit(1);
  }
};

checkMagazinesTable();
