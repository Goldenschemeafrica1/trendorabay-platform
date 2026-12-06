import express from 'express';
import { StoryService } from '../services/storyService.js';
import { getPublicListingBySlugOrId } from '../services/listingService.js';
import pool from '../config/database.js';

const router = express.Router();

const FRONTEND_URL = (process.env.FRONTEND_URL || 'https://www.trendorabay.com').replace(/\/$/, '');

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const toAbsoluteUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${FRONTEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

const buildDescription = (content = '') =>
  String(content)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);

const renderPage = ({ target, title, description, image, url }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <link rel="canonical" href="${url}" />

  <meta property="og:site_name" content="Trendorabay" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:url" content="${url}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${image}" />

  <meta http-equiv="refresh" content="0; url=${target}" />
  <script>window.location.replace(${JSON.stringify(target)});</script>
</head>
<body>
  <p>Redirecting to <a href="${target}">${title}</a>…</p>
</body>
</html>`;

const BOT_UA = /facebookexternalhit|Facebot|WhatsApp|Twitterbot|LinkedInBot|Slackbot|TelegramBot|Discordbot|Googlebot|bingbot|Pinterest|Applebot|redditbot|Embedly|vkShare|iMessage|Snapchat|Snap URL Preview|Cardyb|Mastodon|SkypeUriPreview|Microsoft Teams|Viber|Google-InspectionTool/i;

// Serves crawler-friendly Open Graph HTML for shared story links.
// Social bots get the meta tags; real browsers get an instant HTTP
// redirect to the SPA with no intermediate page.
router.get('/story/:slug', async (req, res, next) => {
  const redirectTarget = `${FRONTEND_URL}/stories/${encodeURIComponent(req.params.slug)}`;

  if (!BOT_UA.test(req.get('user-agent') || '')) {
    return res.redirect(302, redirectTarget);
  }

  const fallbackTarget = redirectTarget;

  try {
    const story = await StoryService.getStoryByIdOrId(req.params.slug);

    if (!story) {
      res.setHeader('Cache-Control', 'public, max-age=60');
      return res.send(
        renderPage({
          target: fallbackTarget,
          title: 'Trendorabay',
          description: 'Digital Magazine, Stories, Podcasts & Culture',
          image: `${FRONTEND_URL}/logo.jpeg`,
          url: fallbackTarget
        })
      );
    }

    const images = Array.isArray(story.featured_image_url)
      ? story.featured_image_url
      : [story.featured_image_url];
    const image = toAbsoluteUrl(images.find(Boolean)) || `${FRONTEND_URL}/logo.jpeg`;
    const storyUrl = `${FRONTEND_URL}/stories/${story.slug || req.params.slug}`;

    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(
      renderPage({
        target: storyUrl,
        title: escapeHtml(story.title || 'Trendorabay'),
        description: escapeHtml(buildDescription(story.content) || 'Read this story on Trendorabay'),
        image: escapeHtml(image),
        url: escapeHtml(storyUrl)
      })
    );
  } catch (error) {
    next(error);
  }
});

// Serves crawler-friendly Open Graph HTML for shared magazine links.
router.get('/magazine/:slug', async (req, res, next) => {
  const redirectTarget = `${FRONTEND_URL}/magazines/${encodeURIComponent(req.params.slug)}`;

  if (!BOT_UA.test(req.get('user-agent') || '')) {
    return res.redirect(302, redirectTarget);
  }

  try {
    const [rows] = await pool.query(
      'SELECT slug, title, description, cover_image_url, published_date, publish_date FROM magazines WHERE slug = ?',
      [req.params.slug]
    );
    const magazine = rows[0];

    if (!magazine) {
      res.setHeader('Cache-Control', 'public, max-age=60');
      return res.send(
        renderPage({
          target: redirectTarget,
          title: 'Trendorabay Magazine',
          description: 'Digital Magazine, Stories, Podcasts & Culture',
          image: `${FRONTEND_URL}/logo.jpeg`,
          url: redirectTarget
        })
      );
    }

    const magazineUrl = `${FRONTEND_URL}/magazines/${magazine.slug}`;
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(
      renderPage({
        target: magazineUrl,
        title: escapeHtml(`${magazine.title} | Trendorabay Magazine`),
        description: escapeHtml(buildDescription(magazine.description) || 'Read this magazine on Trendorabay'),
        image: escapeHtml(toAbsoluteUrl(magazine.cover_image_url) || `${FRONTEND_URL}/logo.jpeg`),
        url: escapeHtml(magazineUrl)
      })
    );
  } catch (error) {
    next(error);
  }
});

// Serves crawler-friendly Open Graph HTML for shared seller-listing links.
router.get('/product/:slug', async (req, res, next) => {
  const fallbackSlug = encodeURIComponent(req.params.slug);
  const fallbackTarget = `${FRONTEND_URL}/product/${fallbackSlug}`;

  if (!BOT_UA.test(req.get('user-agent') || '')) {
    return res.redirect(302, fallbackTarget);
  }

  try {
    const listing = await getPublicListingBySlugOrId(req.params.slug);

    if (!listing) {
      res.setHeader('Cache-Control', 'public, max-age=60');
      return res.send(
        renderPage({
          target: fallbackTarget,
          title: 'Product | Trendorabay',
          description: 'Shop products and services on Trendorabay',
          image: `${FRONTEND_URL}/logo.jpeg`,
          url: fallbackTarget
        })
      );
    }

    const productUrl = `${FRONTEND_URL}/product/${listing.slug}`;
    const price = listing.sale_price ?? listing.price;
    const priceLabel = price != null ? ` — KES ${Number(price).toLocaleString()}` : '';

    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(
      renderPage({
        target: productUrl,
        title: escapeHtml(`${listing.title}${priceLabel} | Trendorabay`),
        description: escapeHtml(
          buildDescription(listing.description) ||
          `${listing.title}${priceLabel} — shop on Trendorabay`
        ),
        image: escapeHtml(toAbsoluteUrl(listing.image_url) || `${FRONTEND_URL}/logo.jpeg`),
        url: escapeHtml(productUrl)
      })
    );
  } catch (error) {
    next(error);
  }
});

// Serves crawler-friendly Open Graph HTML for shared official-merch links.
router.get('/merch/:id', async (req, res, next) => {
  const fallbackTarget = `${FRONTEND_URL}/merch/${encodeURIComponent(req.params.id)}`;

  if (!BOT_UA.test(req.get('user-agent') || '')) {
    return res.redirect(302, fallbackTarget);
  }

  try {
    const [rows] = await pool.query(
      "SELECT id, name, description, price, image_url, category FROM products WHERE id = ? AND (status IS NULL OR status = 'active')",
      [req.params.id]
    );
    const product = rows[0];

    if (!product) {
      res.setHeader('Cache-Control', 'public, max-age=60');
      return res.send(
        renderPage({
          target: fallbackTarget,
          title: 'Product | Trendorabay',
          description: 'Shop official Trendorabay merchandise',
          image: `${FRONTEND_URL}/logo.jpeg`,
          url: fallbackTarget
        })
      );
    }

    const productUrl = `${FRONTEND_URL}/merch/${product.id}`;
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(
      renderPage({
        target: productUrl,
        title: escapeHtml(`${product.name} | Trendorabay`),
        description: escapeHtml(
          buildDescription(product.description) ||
          `${product.name} — official Trendorabay merchandise`
        ),
        image: escapeHtml(toAbsoluteUrl(product.image_url) || `${FRONTEND_URL}/logo.jpeg`),
        url: escapeHtml(productUrl)
      })
    );
  } catch (error) {
    next(error);
  }
});

export default router;
