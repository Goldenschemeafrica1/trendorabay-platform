/**
 * Media URL helpers
 *
 * Locally-uploaded files are stored in the DB as root-relative
 * `/uploads/...` paths. The Vite dev server proxies `/uploads` to the
 * backend, but in production the frontend is served from a different
 * origin — so API responses must return absolute backend URLs for
 * these paths or the browser resolves them against the frontend domain
 * and the images 404.
 */

export const toAbsoluteMediaUrl = (value, req) => {
  if (typeof value === 'string' && value.startsWith('/uploads/')) {
    return `${req.protocol}://${req.get('host')}${value}`;
  }
  return value;
};

/**
 * Return a shallow copy of `row` with the given fields rewritten to
 * absolute media URLs. Fields that are missing are left untouched.
 */
export const withAbsoluteMediaUrls = (row, req, fields) => {
  if (!row) return row;
  const out = { ...row };
  for (const field of fields) {
    if (out[field] !== undefined) {
      out[field] = toAbsoluteMediaUrl(out[field], req);
    }
  }
  return out;
};
