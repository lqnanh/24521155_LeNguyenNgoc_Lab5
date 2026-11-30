import Message from './models/Message.js';
import pusher from './lib/pusher.js';

const RESTART_DELAY_MS = 5000;

let stream = null; // Stream đang chạy (chỉ có tối đa 1)
let restartTimer = null; // Hẹn giờ mở lại (chỉ có tối đa 1)

async function pushMessage(doc) {
  try {
    await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
      _id: doc._id.toString(),
      roomId: doc.roomId,
      senderUid: doc.senderUid,
      senderName: doc.senderName,
      role: doc.role,
      text: doc.text,
      createdAt: doc.createdAt,
    });
  } catch (err) {
    // Pusher lỗi chỉ in ra, không làm sập server
    console.error(`Pusher trigger thất bại (tin ${doc._id}):`, err.message);
  }
}

function scheduleRestart(s, reason) {
  // Sự kiện đến từ stream cũ đã xử lý rồi thì bỏ qua
  if (stream !== s) return;

  console.warn(`Change stream dừng (${reason}), mở lại sau ${RESTART_DELAY_MS / 1000}s`);
  stream = null;

  // Đảm bảo stream cũ đóng hẳn. 'close' phát ra sau đó sẽ bị bỏ qua nhờ kiểm tra ở trên
  s.close().catch(() => {});

  if (restartTimer) return;
  restartTimer = setTimeout(openStream, RESTART_DELAY_MS);
}

function openStream() {
  restartTimer = null;
  if (stream) return;

  const s = Message.watch([{ $match: { operationType: 'insert' } }]);
  stream = s;

  s.on('change', (change) => {
    pushMessage(change.fullDocument);
  });

  s.on('error', (err) => {
    console.error('Change stream lỗi:', err.message);
    scheduleRestart(s, 'error');
  });

  s.on('close', () => {
    scheduleRestart(s, 'close');
  });

  console.log('Đang theo dõi tin nhắn mới bằng Change Stream');
}

export function startMessageStream() {
  // Đã có stream hoặc đang chờ mở lại thì không mở thêm
  if (stream || restartTimer) return;
  openStream();
}
