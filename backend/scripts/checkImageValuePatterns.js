import pool from '../config/database.js';

const checks = [
  ['users', 'profile_image'], ['users', 'cover_image'],
  ['listings', 'image_url'], ['stores', 'logo_url'], ['stores', 'cover_url'],
];

for (const [t, c] of checks) {
  const [rows] = await pool.query(
    `SELECT
       SUM(${c} LIKE 'http%') AS http,
       SUM(${c} LIKE 'data:%') AS dataurl,
       SUM(${c} LIKE '/uploads/%') AS uploads,
       SUM(${c} IS NOT NULL AND ${c} != '' AND ${c} NOT LIKE 'http%' AND ${c} NOT LIKE 'data:%' AND ${c} NOT LIKE '/uploads/%') AS other
     FROM \`${t}\` WHERE \`${c}\` IS NOT NULL AND \`${c}\` != ''`
  );
  console.log(t + '.' + c, rows[0]);
}

// sample "other" values
for (const [t, c] of checks) {
  const [rows] = await pool.query(
    `SELECT id, \`${c}\` AS v FROM \`${t}\` WHERE \`${c}\` IS NOT NULL AND \`${c}\` != ''
     AND \`${c}\` NOT LIKE 'http%' AND \`${c}\` NOT LIKE 'data:%' AND \`${c}\` NOT LIKE '/uploads/%' LIMIT 5`
  );
  for (const r of rows) console.log('OTHER', t, r.id, String(r.v).slice(0, 120));
}
await pool.end();
