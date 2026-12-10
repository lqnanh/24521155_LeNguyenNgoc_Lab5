import mongoose from 'mongoose';

const evidenceReelSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    player: {
      type: String,
      enum: ['Himass', 'TanVuu'],
    },
    // Vòng đấu: không bắt buộc, không mặc định
    stage: {
      type: String,
      enum: ['qualifier', 'group', 'final', 'scrim'],
    },
    videoUrl: {
      type: String,
      required: true,
    },
    fps: {
      type: Number,
      required: true,
      default: 60,
    },
    // Độ lệch hình và tiếng (ms), không âm
    syncOffsetMs: {
      type: Number,
      default: 0,
      min: 0,
    },
    verticalRecoilDeg: {
      type: Number,
      required: true,
    },
    endorsements: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Ngày giờ quay video, chưa rõ thì null
    recordedAt: {
      type: Date,
      default: null,
    },
    // Ngày bị cấm thi đấu, để trống là null
    bannedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema);

export default EvidenceReel;
