import express from 'express';
import auth from '../middleware/auth.js';
import {
  getBriefs,
  getBriefById,
  createBrief,
  updateBrief,
  deleteBrief,
  createProposal,
  getAppliedBriefIds,
  getBriefProposals
} from '../services/briefService.js';

const router = express.Router();

// GET /api/briefs/applied/mine — brief IDs the logged-in user applied to
router.get('/applied/mine', auth, async (req, res, next) => {
  try {
    const ids = await getAppliedBriefIds(req.userId);
    res.json({ success: true, data: ids });
  } catch (error) {
    next(error);
  }
});

// GET /api/briefs — list open briefs (public)
router.get('/', async (req, res, next) => {
  try {
    const { status, category } = req.query;
    const briefs = await getBriefs({ status: status || 'open', category });
    res.json({ success: true, data: briefs });
  } catch (error) {
    next(error);
  }
});

// GET /api/briefs/:id — single brief (public)
router.get('/:id', async (req, res, next) => {
  try {
    const brief = await getBriefById(req.params.id);
    if (!brief) {
      return res.status(404).json({ success: false, error: 'Brief not found' });
    }
    res.json({ success: true, data: brief });
  } catch (error) {
    next(error);
  }
});

// POST /api/briefs — post a brief (auth required)
router.post('/', auth, async (req, res, next) => {
  try {
    const { title, description } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ success: false, error: 'Description is required' });
    }

    const brief = await createBrief(req.userId, req.body);
    res.status(201).json({ success: true, data: brief });
  } catch (error) {
    next(error);
  }
});

// PUT /api/briefs/:id — edit a brief (owner only)
router.put('/:id', auth, async (req, res, next) => {
  try {
    const { title, description } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ success: false, error: 'Description is required' });
    }

    const brief = await updateBrief(req.params.id, req.userId, req.body);
    res.json({ success: true, data: brief });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
});

// DELETE /api/briefs/:id — delete a brief (owner only)
router.delete('/:id', auth, async (req, res, next) => {
  try {
    await deleteBrief(req.params.id, req.userId);
    res.json({ success: true });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
});

// POST /api/briefs/:id/proposals — submit a proposal (auth required)
router.post('/:id/proposals', auth, async (req, res, next) => {
  try {
    const { coverLetter } = req.body;

    if (!coverLetter || !coverLetter.trim()) {
      return res.status(400).json({ success: false, error: 'A cover letter is required' });
    }

    const proposal = await createProposal(req.params.id, req.userId, req.body);
    res.status(201).json({ success: true, data: proposal });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
});

// GET /api/briefs/:id/proposals — list proposals (brief owner only)
router.get('/:id/proposals', auth, async (req, res, next) => {
  try {
    const proposals = await getBriefProposals(req.params.id, req.userId);
    res.json({ success: true, data: proposals });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
});

export default router;
