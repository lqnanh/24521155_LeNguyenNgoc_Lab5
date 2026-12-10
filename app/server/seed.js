import mongoose from 'mongoose';
import EvidenceReel from './models/EvidenceReel.js';

const { MONGODB_URI } = process.env;

// Ngày cấm thi đấu của cả Himass và TanVuu (0h giờ Việt Nam)
const BANNED_AT = new Date('2026-09-23T00:00:00+07:00');

// Dữ liệu mẫu để thử giao diện, không phải số liệu thật. Chỉ ngày cấm 23/9/2026 là thật.
const reels = [
  {
    title: 'Himass handcam POV - ghì tâm M416 tầm xa',
    player: 'Himass',
    stage: 'group',
    videoUrl: 'https://test-videos.co.uk/vids/jellyfish/mp4/h264/720/Jellyfish_720_10s_1MB.mp4',
    fps: 60,
    syncOffsetMs: 0,
    verticalRecoilDeg: 2.4,
    // Quay trước ngày cấm
    recordedAt: new Date('2026-08-14T20:30:00+07:00'),
    bannedAt: BANNED_AT,
  },
  {
    title: 'TanVuu handcam POV - spray Beryl cận chiến',
    player: 'TanVuu',
    stage: 'qualifier',
    videoUrl: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4',
    fps: 58,
    syncOffsetMs: 40,
    verticalRecoilDeg: 4.1,
    // Quay trước ngày cấm
    recordedAt: new Date('2026-07-26T19:15:00+07:00'),
    bannedAt: BANNED_AT,
  },
  {
    title: 'Himass - pha xử lý bị báo cáo, xem lại góc tay',
    player: 'Himass',
    stage: 'final',
    videoUrl: 'https://test-videos.co.uk/vids/sintel/mp4/h264/720/Sintel_720_10s_1MB.mp4',
    fps: 54,
    syncOffsetMs: 120,
    verticalRecoilDeg: 0.6,
    // Quay trước ngày cấm
    recordedAt: new Date('2026-09-13T21:40:00+07:00'),
    bannedAt: BANNED_AT,
  },
  {
    title: 'TanVuu - so sánh màn hình và tay cầm chuột',
    player: 'TanVuu',
    stage: 'scrim',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    fps: 60,
    syncOffsetMs: 0,
    verticalRecoilDeg: 3.5,
    // Cố ý để trống để thử trường hợp chưa rõ ngày quay
    recordedAt: null,
    bannedAt: BANNED_AT,
  },
  {
    // Cố ý bỏ trống stage để thử trường hợp chưa rõ vòng
    title: 'Himass - livestream sau khi nhận thông báo ban',
    player: 'Himass',
    videoUrl: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4',
    fps: 56,
    syncOffsetMs: 250,
    verticalRecoilDeg: 2.9,
    // Quay sau ngày cấm, khớp với tiêu đề
    recordedAt: new Date('2026-09-24T20:00:00+07:00'),
    bannedAt: BANNED_AT,
  },
];

async function seed() {
  if (!MONGODB_URI) {
    console.error('Thiếu biến môi trường MONGODB_URI');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Đã kết nối MongoDB');

    const { deletedCount } = await EvidenceReel.deleteMany({});
    console.log(`Đã xoá ${deletedCount} reel cũ`);

    // Gán createdAt cách nhau 1 phút để thứ tự "mới nhất trước" cố định:
    // reel số 1 là mới nhất, reel số 5 là cũ nhất.
    const now = Date.now();
    const docs = reels.map((reel, i) => {
      const time = new Date(now - i * 60_000);
      return { ...reel, createdAt: time, updatedAt: time };
    });

    const inserted = await EvidenceReel.insertMany(docs);
    console.log(`Đã thêm ${inserted.length} reel mẫu`);
  } catch (err) {
    console.error('Seed thất bại:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Đã ngắt kết nối MongoDB');
  }
}

await seed();
