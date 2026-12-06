import 'dotenv/config';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import pool from '../config/database.js';

/**
 * One-off migration: shrink base64 data-URL images embedded in
 * users.capabilities / profile_image / cover_image.
 *
 * These blobs (multi-MB) get dragged over the remote DB connection on every
 * profile/directory/dashboard query, making them 10-30x slower. Resizing
 * keeps the data-URL format (works in <img src> everywhere) while cutting
 * row size by ~20x. Uses macOS `sips` — no dependencies.
 *
 * Run: node scripts/shrinkEmbeddedImages.js [--dry-run]
 */

const DRY_RUN = process.argv.includes('--dry-run');
const MAX_DIM = { photo: 600, logo: 600, profile_image: 600, cover: 1200, cover_image: 1200 };
const JPEG_QUALITY = 70;

const parseDataUrl = (value) => {
  const m = /^data:(image\/[\w.+-]+);base64,(.+)$/s.exec(value || '');
  return m ? { mime: m[1], buffer: Buffer.from(m[2], 'base64') } : null;
};

const shrink = (buffer, maxDim, keepPng) => {
  const format = keepPng ? 'png' : 'jpeg';
  const tmpIn = path.join(os.tmpdir(), `shrink-in-${process.pid}-${Math.random().toString(36).slice(2)}`);
  const tmpOut = `${tmpIn}.${keepPng ? 'png' : 'jpg'}`;
  try {
    fs.writeFileSync(tmpIn, buffer);
    execFileSync('sips', [
      '-s', 'format', format,
      '-s', 'formatOptions', String(JPEG_QUALITY),
      '-Z', String(maxDim),
      tmpIn, '--out', tmpOut
    ], { stdio: 'pipe' });
    return fs.readFileSync(tmpOut);
  } finally {
    fs.rmSync(tmpIn, { force: true });
    fs.rmSync(tmpOut, { force: true });
  }
};

const shrinkIfDataUrl = (value, maxDim, keepPng = false) => {
  const parsed = parseDataUrl(value);
  if (!parsed) return { value, shrunk: false, before: 0, after: 0 };
  const usePng = keepPng && parsed.mime === 'image/png';
  const out = shrink(parsed.buffer, maxDim, usePng);
  const next = `data:image/${usePng ? 'png' : 'jpeg'};base64,${out.toString('base64')}`;
  // Keep the original if re-encoding didn't actually reduce size
  if (next.length >= value.length) {
    return { value, shrunk: false, before: value.length, after: next.length };
  }
  return { value: next, shrunk: true, before: value.length, after: next.length };
};

const kb = (n) => `${Math.round(n / 1024)}KB`;

const run = async () => {
  const [users] = await pool.query(
    `SELECT id, capabilities, profile_image, cover_image FROM users
     WHERE CAST(capabilities AS CHAR) LIKE '%data:image%'
        OR profile_image LIKE 'data:%'
        OR cover_image LIKE 'data:%'`
  );
  console.log(`Found ${users.length} user(s) with embedded base64 images${DRY_RUN ? ' (dry run)' : ''}`);

  for (const u of users) {
    let caps = u.capabilities;
    if (typeof caps === 'string') {
      try { caps = JSON.parse(caps); } catch { caps = null; }
    }

    let changed = false;
    let profileImage = u.profile_image;
    let coverImage = u.cover_image;

    if (caps && typeof caps === 'object') {
      for (const [capId, cap] of Object.entries(caps)) {
        for (const field of ['photo', 'logo', 'cover']) {
          if (typeof cap?.[field] === 'string' && cap[field].startsWith('data:')) {
            const r = shrinkIfDataUrl(cap[field], MAX_DIM[field], field === 'logo');
            console.log(`  user ${u.id} ${capId}.${field}: ${kb(r.before)} -> ${kb(r.after)}`);
            cap[field] = r.value;
            changed = changed || r.shrunk;
          }
        }
      }
    }

    for (const [col, field] of [['profile_image', 'profile_image'], ['cover_image', 'cover_image']]) {
      const current = field === 'profile_image' ? profileImage : coverImage;
      if (typeof current === 'string' && current.startsWith('data:')) {
        const r = shrinkIfDataUrl(current, MAX_DIM[field]);
        console.log(`  user ${u.id} ${col}: ${kb(r.before)} -> ${kb(r.after)}`);
        if (field === 'profile_image') profileImage = r.value; else coverImage = r.value;
        changed = changed || r.shrunk;
      }
    }

    if (changed && !DRY_RUN) {
      await pool.query(
        'UPDATE users SET capabilities = ?, profile_image = ?, cover_image = ? WHERE id = ?',
        [caps ? JSON.stringify(caps) : u.capabilities, profileImage, coverImage, u.id]
      );
      console.log(`  user ${u.id} updated`);
    }
  }

  const [stores] = await pool.query(
    `SELECT id, logo_url, cover_url FROM stores
     WHERE logo_url LIKE 'data:%' OR cover_url LIKE 'data:%'`
  );
  console.log(`Found ${stores.length} store(s) with embedded base64 images${DRY_RUN ? ' (dry run)' : ''}`);

  for (const s of stores) {
    let changed = false;
    let logoUrl = s.logo_url;
    let coverUrl = s.cover_url;

    for (const [col, maxDim, keepPng] of [['logo_url', MAX_DIM.logo, true], ['cover_url', MAX_DIM.cover, false]]) {
      const current = col === 'logo_url' ? logoUrl : coverUrl;
      if (typeof current === 'string' && current.startsWith('data:')) {
        const r = shrinkIfDataUrl(current, maxDim, keepPng);
        console.log(`  store ${s.id} ${col}: ${kb(r.before)} -> ${kb(r.after)}`);
        if (col === 'logo_url') logoUrl = r.value; else coverUrl = r.value;
        changed = changed || r.shrunk;
      }
    }

    if (changed && !DRY_RUN) {
      await pool.query(
        'UPDATE stores SET logo_url = ?, cover_url = ? WHERE id = ?',
        [logoUrl, coverUrl, s.id]
      );
      console.log(`  store ${s.id} updated`);
    }
  }

  const [listings] = await pool.query(
    `SELECT id, image_url FROM listings WHERE image_url LIKE 'data:%'`
  );
  console.log(`Found ${listings.length} listing(s) with embedded base64 images${DRY_RUN ? ' (dry run)' : ''}`);

  for (const l of listings) {
    const r = shrinkIfDataUrl(l.image_url, 1200, false);
    console.log(`  listing ${l.id} image_url: ${kb(r.before)} -> ${kb(r.after)}`);
    if (r.shrunk && !DRY_RUN) {
      await pool.query('UPDATE listings SET image_url = ? WHERE id = ?', [r.value, l.id]);
      console.log(`  listing ${l.id} updated`);
    }
  }

  console.log('Done.');
  process.exit(0);
};

run().catch((e) => { console.error(e); process.exit(1); });
