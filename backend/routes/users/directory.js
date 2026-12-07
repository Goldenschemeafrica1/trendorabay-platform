import express from 'express';
import { getDirectory, getDirectoryEntry } from '../../services/directoryService.js';
import { toAbsoluteMediaUrl } from '../../utils/mediaUrl.js';

const router = express.Router();

// Capability logos/photos and profile images can be stored as root-relative
// /uploads/... paths — absolutize them so they resolve on the backend domain
// (the Vite dev proxy hides this locally, but production serves the frontend
// from a different origin).
const absolutizeEntry = (entry, req) => {
  if (!entry) return entry;
  const out = { ...entry, profile_image: toAbsoluteMediaUrl(entry.profile_image, req) };
  if (out.capability && typeof out.capability === 'object') {
    out.capability = { ...out.capability };
    for (const key of ['logo', 'photo', 'coverImage', 'cover_image', 'banner']) {
      if (out.capability[key] !== undefined) {
        out.capability[key] = toAbsoluteMediaUrl(out.capability[key], req);
      }
    }
  }
  return out;
};

// Public directory of users with an activated capability profile
router.get('/directory/:type', async (req, res, next) => {
  try {
    const entries = await getDirectory(req.params.type);
    res.json({ success: true, data: entries.map((e) => absolutizeEntry(e, req)) });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, error: error.message });
    }
    next(error);
  }
});

// Single public directory entry (e.g. a creator's public profile)
router.get('/directory/:type/:userId', async (req, res, next) => {
  try {
    const entry = await getDirectoryEntry(req.params.type, req.params.userId);
    if (!entry) {
      return res.status(404).json({ success: false, error: 'Profile not found' });
    }
    res.json({ success: true, data: absolutizeEntry(entry, req) });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, error: error.message });
    }
    next(error);
  }
});

export default router;
