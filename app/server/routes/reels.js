import express from 'express';
import EvidenceReel from '../models/EvidenceReel.js';

const router = express.Router();

// GET /api/v2/reels — danh sách reel, mới nhất trước
router.get('/', async (req, res) => {
  const reels = await EvidenceReel.find()
    .sort({ createdAt: -1, endorsements: -1 })
    .lean();

  res.json(reels);
});

export default router;
