import mongoose from 'mongoose';

export const ROOM_IDS = ['appeal-hub', 'hen-ho'];

const messageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: [true, 'Thiếu roomId'],
      enum: { values: ROOM_IDS, message: 'Phòng không hợp lệ: {VALUE}' },
    },
    senderUid: {
      type: String,
      required: [true, 'Thiếu senderUid'],
    },
    senderName: {
      type: String,
      required: [true, 'Thiếu senderName'],
      trim: true,
      maxlength: [50, 'senderName tối đa 50 ký tự'],
    },
    role: {
      type: String,
      enum: { values: ['member', 'agent'], message: 'role không hợp lệ: {VALUE}' },
      default: 'member',
    },
    text: {
      type: String,
      required: [true, 'Tin nhắn không được để trống'],
      trim: true,
      maxlength: [500, 'Tin nhắn tối đa 500 ký tự'],
    },
  },
  { timestamps: true }
);

messageSchema.index({ roomId: 1, createdAt: -1 });

const Message = mongoose.model('Message', messageSchema);

export default Message;
