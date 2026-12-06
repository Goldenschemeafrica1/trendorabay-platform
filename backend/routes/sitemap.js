import express from 'express';
import pool from '../config/database.js';
import { generateSlug } from '../utils/storyHelpers.js';
import { getListingSlug } from '../services/listingService.js';

const router = express.Router();

const FRONTEND_URL = (process.env.FRONTEND_URL || 'https://www.trendorabay.com').replace(/\/$/, '');

const escapeXml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const toDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};

// Static, indexable pages. Keep in sync with frontend routes.
const STATIC_ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/magazines', changefreq: 'daily', priority: '0.9' },
  { path: '/stories', changefreq: 'daily', priority: '0.9' },
  { path: '/marketplace', changefreq: 'daily', priority: '0.8' },
  { path: '/communities', changefreq: 'daily', priority: '0.8' },
  { path: '/opportunities', changefreq: 'daily', priority: '0.8' },
  { path: '/events', changefreq: 'daily', priority: '0.7' },
  { path: '/community/music', changefreq: 'daily', priority: '0.7' },
  { path: '/business', changefreq: 'weekly', priority: '0.7' },
  { path: '/creators', changefreq: 'weekly', priority: '0.7' },
  { path: '/gallery', changefreq: 'weekly', priority: '0.7' },
  { path: '/writers', changefreq: 'weekly', priority: '0.7' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' },
  { path: '/innovation', changefreq: 'monthly', priority: '0.6' },
  { path: '/partner', changefreq: 'monthly', priority: '0.6' },
  { path: '/partner-with-us', changefreq: 'monthly', priority: '0.6' },
  { path: '/advertise', changefreq: 'monthly', priority: '0.6' },
  { path: '/subscribe', changefreq: 'monthly', priority: '0.6' },
  { path: '/donate', changefreq: 'monthly', priority: '0.6' },
  { path: '/terms', changefreq: 'monthly', priority: '0.4' },
  { path: '/privacy', changefreq: 'monthly', priority: '0.4' },
];

const urlEntry = ({ loc, lastmod, changefreq, priority }) => `  <url>
    <loc>${escapeXml(loc)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;

// Each section is queried independently so one failing table doesn't
// take down the whole sitemap.
const safeQuery = async (label, sql, params = []) => {
  try {
    const [rows] = await pool.query(sql, params);
    return rows;
  } catch (error) {
    console.error(`[sitemap] ${label} query failed:`, error.message);
    return [];
  }
};

router.get('/', async (req, res, next) => {
  try {
    const [stories, magazines, stores, communities, opportunities, listings, products] = await Promise.all([
      safeQuery(
        'stories',
        `SELECT id, slug, title, published_at, created_at, updated_at
         FROM stories WHERE status = 'published'`
      ),
      safeQuery(
        'magazines',
        `SELECT id, slug, title, published_date, publish_date, updated_at
         FROM magazines WHERE slug IS NOT NULL AND slug != ''`
      ),
      safeQuery(
        'stores',
        `SELECT id, slug, name, updated_at FROM stores WHERE status = 'active' AND slug IS NOT NULL AND slug != ''`
      ),
      safeQuery(
        'communities',
        `SELECT id, slug, name, updated_at FROM communities
         WHERE slug IS NOT NULL AND slug != '' AND (status = 'active' OR status IS NULL)`
      ),
      safeQuery(
        'opportunities',
        `SELECT id, slug, title, created_at, updated_at FROM opportunities
         WHERE slug IS NOT NULL AND slug != '' AND (status IS NULL OR status != 'draft')`
      ),
      safeQuery(
        'listings',
        `SELECT id, title, created_at, updated_at FROM listings
         WHERE status IN ('published', 'promoted')`
      ),
      safeQuery(
        'products',
        `SELECT id, name, created_at, updated_at FROM products
         WHERE status IS NULL OR status = 'active'`
      ),
    ]);

    const urls = STATIC_ROUTES.map((r) =>
      urlEntry({ loc: `${FRONTEND_URL}${r.path}`, changefreq: r.changefreq, priority: r.priority })
    );

    for (const s of stories) {
      const slug = s.slug || generateSlug(s.title, s.id);
      urls.push(
        urlEntry({
          loc: `${FRONTEND_URL}/stories/${slug}`,
          lastmod: toDate(s.updated_at || s.published_at || s.created_at),
          changefreq: 'weekly',
          priority: '0.8',
        })
      );
    }

    for (const m of magazines) {
      urls.push(
        urlEntry({
          loc: `${FRONTEND_URL}/magazines/${m.slug}`,
          lastmod: toDate(m.updated_at || m.published_date || m.publish_date),
          changefreq: 'weekly',
          priority: '0.8',
        })
      );
    }

    for (const s of stores) {
      urls.push(
        urlEntry({
          loc: `${FRONTEND_URL}/store/${s.slug}`,
          lastmod: toDate(s.updated_at),
          changefreq: 'weekly',
          priority: '0.6',
        })
      );
    }

    for (const c of communities) {
      urls.push(
        urlEntry({
          loc: `${FRONTEND_URL}/community/${c.slug}`,
          lastmod: toDate(c.updated_at),
          changefreq: 'weekly',
          priority: '0.6',
        })
      );
    }

    for (const o of opportunities) {
      urls.push(
        urlEntry({
          loc: `${FRONTEND_URL}/opportunities/${o.slug}`,
          lastmod: toDate(o.updated_at || o.created_at),
          changefreq: 'weekly',
          priority: '0.6',
        })
      );
    }

    // Public product pages: seller listings (/product/:slug) and official merch (/merch/:id)
    for (const l of listings) {
      urls.push(
        urlEntry({
          loc: `${FRONTEND_URL}/product/${getListingSlug(l)}`,
          lastmod: toDate(l.updated_at || l.created_at),
          changefreq: 'weekly',
          priority: '0.7',
        })
      );
    }

    for (const p of products) {
      urls.push(
        urlEntry({
          loc: `${FRONTEND_URL}/merch/${p.id}`,
          lastmod: toDate(p.updated_at || p.created_at),
          changefreq: 'weekly',
          priority: '0.7',
        })
      );
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  } catch (error) {
    next(error);
  }
});

export default router;
