import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

// Nạp model ngay khi khởi động để Mongoose tạo index lúc kết nối
import './models/EvidenceReel.js';
import './models/Message.js';
import './models/AppealSignature.js';
import reelsRouter from './routes/reels.js';
import messagesRouter from './routes/messages.js';
import { startMessageStream } from './changeStream.js';

const PORT = Number(process.env.PORT) || 3001;
const { MONGODB_URI, CLIENT_ORIGIN } = process.env;

// CLIENT_ORIGIN có thể chứa nhiều địa chỉ cách nhau bằng dấu phẩy.
// Bỏ khoảng trắng thừa, bỏ dấu / ở cuối (trình duyệt gửi Origin không có /), bỏ phần tử rỗng
const allowedOrigins = (CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const app = express();

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// Health check
app.get('/api/v2/health', (req, res) => {
  res.json({ ok: true });
});

// Routes
app.use('/api/v2/reels', reelsRouter);
app.use('/api/v2/rooms', messagesRouter);

// 404 cho mọi đường dẫn không khớp route nào
app.use((req, res) => {
  res.status(404).json({ error: `Not found: ${req.method} ${req.originalUrl}` });
});

// Middleware bắt lỗi cuối cùng (phải đủ 4 tham số)
app.use((err, req, res, next) => {
  console.error(err);

  // Lỗi 4xx có sẵn status (vd: body JSON sai cú pháp từ express.json) thì giữ nguyên
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  const message = status === 500 ? 'Internal Server Error' : err.message;

  res.status(status).json({ error: message });
});

async function start() {
  if (!MONGODB_URI) {
    console.error('Thiếu biến môi trường MONGODB_URI');
    process.exit(1);
  }

  // Thiếu CLIENT_ORIGIN hoặc tách ra không còn địa chỉ nào thì dừng luôn, không kết nối MongoDB
  if (allowedOrigins.length === 0) {
    console.error('Thiếu biến môi trường CLIENT_ORIGIN (hoặc không có địa chỉ hợp lệ nào)');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Đã kết nối MongoDB');
  } catch (err) {
    console.error('Kết nối MongoDB thất bại:', err.message);
    process.exit(1);
  }

  startMessageStream();

  // Express 5 truyền lỗi (vd: EADDRINUSE) vào callback thay vì ném ra ngoài
  app.listen(PORT, (err) => {
    if (err) {
      console.error(`Không thể chạy server ở cổng ${PORT}:`, err.message);
      process.exit(1);
    }
    console.log(`Server chạy tại http://localhost:${PORT}`);
    console.log(`Client được phép (CORS): ${allowedOrigins.join(', ')}`);
  });
}

await start();
