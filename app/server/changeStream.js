import Message from './models/Message.js';
import pusher from './lib/pusher.js';

const RESTART_DELAY_MS = 5000;
const PIPELINE = [{ $match: { operationType: 'insert' } }];

// Mã lỗi MongoDB khi không thể resume bằng token
const TOKEN_ERROR_CODES = new Set([
  286, // ChangeStreamHistoryLost: token đã trôi khỏi oplog
  280, // ChangeStreamFatalError: không tìm thấy token
]);

let stream = null; // Stream đang chạy (chỉ có tối đa 1)
let restartTimer = null; // Hẹn giờ mở lại (chỉ có tối đa 1)
let resumeToken = null; // Token của change gần nhất đã nhận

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

function isTokenError(err) {
  return (
    TOKEN_ERROR_CODES.has(err?.code) ||
    err?.codeName === 'ChangeStreamHistoryLost' ||
    err?.codeName === 'ChangeStreamFatalError'
  );
}

function scheduleRestart(s, reason, delay = RESTART_DELAY_MS) {
  // Sự kiện đến từ stream cũ đã xử lý rồi thì bỏ qua
  if (stream !== s) return;

  console.warn(`Change stream dừng (${reason}), mở lại sau ${delay / 1000}s`);
  stream = null;

  // Đảm bảo stream cũ đóng hẳn. 'close' phát ra sau đó sẽ bị bỏ qua nhờ kiểm tra ở trên
  s.close().catch(() => {});

  if (restartTimer) return;
  restartTimer = setTimeout(openStream, delay);
}

function openStream() {
  restartTimer = null;
  if (stream) return;

  const usedToken = resumeToken;
  const options = usedToken ? { resumeAfter: usedToken } : {};

  const s = Message.watch(PIPELINE, options);
  stream = s;

  s.on('change', (change) => {
    // Lưu token ngay khi nhận, trước khi đẩy qua Pusher
    resumeToken = change._id;
    pushMessage(change.fullDocument);
  });

  s.on('error', (err) => {
    // Mở bằng token mà token không dùng được: bỏ token, mở mới ngay
    if (usedToken && resumeToken === usedToken && isTokenError(err)) {
      console.warn(
        'Không resume được change stream (token quá cũ hoặc không còn trong oplog).',
        'Bỏ token và theo dõi từ thời điểm hiện tại, các tin trong khoảng gián đoạn sẽ không được đẩy.',
        `Chi tiết: ${err.message}`
      );
      resumeToken = null;
      scheduleRestart(s, 'token không hợp lệ', 0);
      return;
    }

    console.error('Change stream lỗi:', err.message);
    scheduleRestart(s, 'error');
  });

  s.on('close', () => {
    scheduleRestart(s, 'close');
  });

  console.log(
    usedToken
      ? 'Đang theo dõi tin nhắn mới bằng Change Stream (resume từ token cũ)'
      : 'Đang theo dõi tin nhắn mới bằng Change Stream'
  );
}

export function startMessageStream() {
  // Đã có stream hoặc đang chờ mở lại thì không mở thêm
  if (stream || restartTimer) return;
  openStream();
}
