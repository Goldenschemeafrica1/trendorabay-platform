import pool from '../config/database.js';

// Find every column containing root-relative /uploads/ paths
const [tables] = await pool.query('SHOW TABLES');
const tableNames = tables.map((r) => Object.values(r)[0]);

const [cols] = await pool.query(
  `SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND DATA_TYPE IN ('varchar','text','longtext','mediumtext','char')`
);

const hits = [];
for (const { TABLE_NAME: t, COLUMN_NAME: c } of cols) {
  try {
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS n FROM \`${t}\` WHERE \`${c}\` LIKE '/uploads/%'`
    );
    if (rows[0].n > 0) hits.push({ table: t, column: c, count: rows[0].n });
  } catch { /* skip */ }
}

console.log(JSON.stringify(hits, null, 2));
await pool.end();
