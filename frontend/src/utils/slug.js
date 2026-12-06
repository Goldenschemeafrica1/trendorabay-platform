// Deterministic, unique, SEO-friendly slug for a marketplace listing.
// MUST stay in sync with getListingSlug() in backend/services/listingService.js
// Format: <title-slug>-<id> — unique even with duplicate titles.
export const listingSlug = (listing) => {
  if (!listing) return null;
  const id = listing.id;
  const titleSlug = listing.title
    ? String(listing.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    : '';
  return titleSlug ? `${titleSlug}-${id}` : `listing-${id}`;
};
