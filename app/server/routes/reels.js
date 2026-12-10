import express from 'express';
import { createHash } from 'node:crypto';
import EvidenceReel from '../models/EvidenceReel.js';
import AppealSignature from '../models/AppealSignature.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

const router = express.Router();

// ObjectId hợp lệ: đúng 24 ký tự hex
const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

// Các trường thông số được trả ra (_id luôn có sẵn)
const TELEMETRY_FIELDS =
  'title player stage fps verticalRecoilDeg syncOffsetMs recordedAt bannedAt';

// Băm uid bằng sha256, chỉ dùng uid
function hashUid(uid) {
  return createHash('sha256').update(uid).digest('hex');
}

// GET /api/v2/reels — danh sách reel, mới nhất trước (ai cũng xem được)
router.get('/', async (req, res) => {
  const reels = await EvidenceReel.find()
    .sort({ createdAt: -1, endorsements: -1 })
    .lean();

  res.json(reels);
});

// GET /api/v2/reels/:id/telemetry — thông số 1 reel (ai cũng xem được)
router.get('/:id/telemetry', async (req, res) => {
  const { id } = req.params;

  // Id sai định dạng
  if (!OBJECT_ID_RE.test(id)) {
    return res.status(400).json({ error: `Invalid id: ${id}` });
  }

  // Chỉ lấy đúng các trường thông số
  const telemetry = await EvidenceReel.findById(id)
    .select(TELEMETRY_FIELDS)
    .lean();

  // Không có video
  if (!telemetry) {
    return res.status(404).json({ error: `Reel not found: ${id}` });
  }

  res.json(telemetry);
});

// PATCH /api/v2/reels/:id/endorse — phải đăng nhập, mỗi người ủng hộ 1 lần
router.patch('/:id/endorse', verifyFirebaseToken, async (req, res) => {
  const { id } = req.params;

  // a. Id sai định dạng
  if (!OBJECT_ID_RE.test(id)) {
    return res.status(400).json({ error: `Invalid id: ${id}` });
  }

  // b. Không có video
  const exists = await EvidenceReel.exists({ _id: id });
  if (!exists) {
    return res.status(404).json({ error: `Reel not found: ${id}` });
  }

  // uid lấy từ token đã xác minh, không lấy từ body
  const voterHash = hashUid(req.user.uid);

  // c. Ghi chữ ký, d. trùng thì trả 409
  try {
    await AppealSignature.create({ reelId: id, voterHash });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'You have already endorsed this reel' });
    }
    throw err; // Lỗi khác để Express 5 xử lý
  }

  // e. Ghi được chữ ký mới tăng số (atomic)
  const reel = await EvidenceReel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
  );

  // Video bị xoá giữa chừng
  if (!reel) {
    return res.status(404).json({ error: `Reel not found: ${id}` });
  }

  res.json(reel);
});

export default router;
