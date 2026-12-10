import mongoose from 'mongoose';

const appealSignatureSchema = new mongoose.Schema(
  {
    // Video được ủng hộ
    reelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EvidenceReel',
      required: true,
    },
    // Mã người ủng hộ
    voterHash: {
      type: String,
      required: true,
    },
  },
  // Chỉ lưu thời gian tạo
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Mỗi cặp reelId + voterHash chỉ có 1 dòng, trùng thì báo lỗi
appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

const AppealSignature = mongoose.model('AppealSignature', appealSignatureSchema);

export default AppealSignature;
