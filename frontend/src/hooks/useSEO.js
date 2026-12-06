import { useEffect } from 'react';

export const SITE_URL = 'https://www.trendorabay.com';
export const SITE_NAME = 'Trendorabay';
export const DEFAULT_TITLE = 'Trendorabay | Digital Magazine, Stories, Podcasts & Culture';
export const DEFAULT_DESCRIPTION =
  'Trendorabay is a digital media platform featuring stories, magazines, podcasts, music, fashion, gaming, travel, photography, parenting, youth policy, automotive and culture.';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/logo.jpeg`;

// Convert relative/upload URLs to absolute so crawlers can fetch them.
export const absoluteUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

// Strip HTML tags and collapse whitespace for meta descriptions.
export const toPlainText = (value = '', maxLength = 160) =>
  String(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);

const upsertMeta = (attr, key, content) => {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertCanonical = (href) => {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

const JSONLD_ID = 'trendorabay-jsonld';

const setJSONLD = (data) => {
  let el = document.getElementById(JSONLD_ID);
  if (!data) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = JSONLD_ID;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
};

/**
 * Per-page SEO: sets document.title, meta description, canonical,
 * Open Graph / Twitter cards, robots directive and optional JSON-LD.
 *
 * @param {object} options
 * @param {string} [options.title]       Full <title> content
 * @param {string} [options.description] Meta description (plain text)
 * @param {string} [options.path]        Canonical path, e.g. /stories/my-story
 * @param {string} [options.image]       Absolute image URL for og:image
 * @param {'website'|'article'} [options.type]
 * @param {boolean} [options.noindex]    Emit noindex,nofollow
 * @param {object} [options.jsonLd]      schema.org object (memoize it)
 */
export default function useSEO({ title, description, path, image, type = 'website', noindex = false, jsonLd = null } = {}) {
  const json = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    const pageTitle = title || DEFAULT_TITLE;
    const pageDescription = description || DEFAULT_DESCRIPTION;
    const pageUrl = path ? `${SITE_URL}${path}` : null;
    const pageImage = absoluteUrl(image) || DEFAULT_OG_IMAGE;

    document.title = pageTitle;
    upsertMeta('name', 'description', pageDescription);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    if (pageUrl) upsertCanonical(pageUrl);

    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:title', pageTitle);
    upsertMeta('property', 'og:description', pageDescription);
    if (pageUrl) upsertMeta('property', 'og:url', pageUrl);
    upsertMeta('property', 'og:image', pageImage);
    upsertMeta('property', 'og:image:alt', pageTitle);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', pageTitle);
    upsertMeta('name', 'twitter:description', pageDescription);
    upsertMeta('name', 'twitter:image', pageImage);

    setJSONLD(json ? JSON.parse(json) : null);

    return () => setJSONLD(null);
  }, [title, description, path, image, type, noindex, json]);
}
