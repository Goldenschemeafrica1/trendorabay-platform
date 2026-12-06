import pool from '../config/database.js';

const checkProductsTable = async () => {
  try {
    // Check if table exists
    const [tables] = await pool.query("SHOW TABLES LIKE 'products'");

    if (tables.length === 0) {
      return;
    }

    // Check table structure
    const [columns] = await pool.query("DESCRIBE products");

    // Check if there's data
    const [rows] = await pool.query("SELECT COUNT(*) as count FROM products");

    // Get sample data
    const [products] = await pool.query("SELECT * FROM products LIMIT 5");

    process.exit(0);
  } catch (error) {
    console.error('Error checking products table:', error);
    process.exit(1);
  }
};

checkProductsTable();
