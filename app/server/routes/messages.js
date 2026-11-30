import express from 'express';
import mongoose from 'mongoose';
import Message, { ROOM_IDS } from '../models/Message.js';

const router = express.Router();

const PAGE_SIZE = 50;

// Phòng không tồn tại thì trả 404 trước khi vào route
function requireRoom(req, res, next) {
  if (!ROOM_IDS.includes(req.params.roomId)) {
    return res.status(404).json({ error: `Không tìm thấy phòng: ${req.params.roomId}` });
  }
  next();
}

// GET /api/v2/rooms/:roomId/messages — 50 tin mới nhất, trả theo thứ tự cũ → mới
router.get('/:roomId/messages', requireRoom, async (req, res) => {
  const latest = await Message.find({ roomId: req.params.roomId })
    .sort({ createdAt: -1 })
    .limit(PAGE_SIZE)
    .lean();

  res.json(latest.reverse());
});

// POST /api/v2/rooms/:roomId/messages — tạo tin nhắn mới
router.post('/:roomId/messages', requireRoom, async (req, res) => {
  // Express 5: không có body thì req.body là undefined
  const { senderUid, senderName, text } = req.body ?? {};

  try {
    // Chỉ lấy đúng 3 trường từ client, roomId lấy từ URL, role để mặc định
    const message = await Message.create({
      roomId: req.params.roomId,
      senderUid,
      senderName,
      text,
    });

    res.status(201).json(message);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      const error = Object.values(err.errors)
        .map((e) => e.message)
        .join('; ');
      return res.status(400).json({ error });
    }
    throw err; // Lỗi khác để middleware chung trả 500
  }
});

export default router;
