import pool from '../config/database.js';

const queries = [
  ['podcasts', 'cover_art_url'], ['podcasts', 'audio_file_url'], ['podcasts', 'video_file_url'],
  ['pitch_submissions', 'article_attachment'], ['community_posts', 'image_url'],
  ['listings', 'image_url'], ['stores', 'logo_url'], ['stores', 'cover_url'],
];

for (const [t, c] of queries) {
  const [rows] = await pool.query(`SELECT id, \`${c}\` AS v FROM \`${t}\` WHERE \`${c}\` LIKE '/uploads/%'`);
  for (const r of rows) console.log(`${t}.${c} [${r.id}] = ${r.v}`);
}
await pool.end();
