import express from 'express';
import { getDirectory, getDirectoryEntry } from '../../services/directoryService.js';

const router = express.Router();

// Public directory of users with an activated capability profile
router.get('/directory/:type', async (req, res, next) => {
  try {
    const entries = await getDirectory(req.params.type);
    res.json({ success: true, data: entries });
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
    res.json({ success: true, data: entry });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, error: error.message });
    }
    next(error);
  }
});

export default router;
