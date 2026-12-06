import pool from '../config/database.js';

async function fixDisplaySectionEnum() {
  try {

    // Step 1: Temporarily allow any string value
    await pool.query(
      `ALTER TABLE stories MODIFY COLUMN display_section VARCHAR(50) DEFAULT 'featured'`
    );

    // Step 2: Update existing values to match new ENUM
    await pool.query(
      `UPDATE stories SET display_section = 'featured' WHERE display_section = 'default'`
    );

    await pool.query(
      `UPDATE stories SET display_section = 'must_read' WHERE display_section = 'innovation'`
    );

    // Step 3: Change back to ENUM with correct values
    await pool.query(
      `ALTER TABLE stories MODIFY COLUMN display_section ENUM('featured', 'horizontal', 'must_read', 'text_only') DEFAULT 'featured'`
    );

    // Verify the changes
    const [counts] = await pool.query(
      'SELECT display_section, COUNT(*) as count FROM stories GROUP BY display_section'
    );

    counts.forEach(row => {
      console.log(`${row.display_section}: ${row.count}`);
    });

    console.log('✅ display_section column fixed successfully!');
  } catch (error) {
    console.error('Error:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

fixDisplaySectionEnum();
