import express from 'express';
import EvidenceReel from '../models/EvidenceReel.js';

const router = express.Router();

// ObjectId hợp lệ: đúng 24 ký tự hex
const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

// GET /api/v2/reels — danh sách reel, mới nhất trước
router.get('/', async (req, res) => {
  const reels = await EvidenceReel.find()
    .sort({ createdAt: -1, endorsements: -1 })
    .lean();

  res.json(reels);
});

// PATCH /api/v2/reels/:id/endorse — tăng endorsements thêm 1 (atomic)
router.patch('/:id/endorse', async (req, res) => {
  const { id } = req.params;

  if (!OBJECT_ID_RE.test(id)) {
    return res.status(400).json({ error: `Id không hợp lệ: ${id}` });
  }

  const reel = await EvidenceReel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
  );

  if (!reel) {
    return res.status(404).json({ error: `Không tìm thấy reel: ${id}` });
  }

  res.json(reel);
});

export default router;
