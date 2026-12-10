// Kiểm tra: 1 tài khoản bấm ủng hộ 50 lần cùng lúc cho 1 video thì số ủng hộ chỉ được tăng tối đa 1.
//
// Cách lấy token (Firebase ID token):
//   1. Đăng nhập trên trang web.
//   2. Mở F12, chọn tab Network, rồi bấm nút ủng hộ trên 1 video.
//   3. Chọn request "endorse", vào mục Headers, tìm dòng Authorization
//      và chép phần nằm sau chữ "Bearer ".
//   Token chỉ dùng được khoảng 1 giờ. Đây là thông tin đăng nhập: không dán vào code,
//   không commit, không gửi cho người khác.
//
// Cách chạy (đứng ở thư mục app/server):
//   Git Bash:   ID_TOKEN=<token> node scripts/stress-endorse.js <reelId>
//   PowerShell: $env:ID_TOKEN="<token>"; node scripts/stress-endorse.js <reelId>
//
// Muốn chạy với server trên Render thì đặt thêm API_URL, ví dụ (Git Bash):
//   API_URL=https://ten-server.onrender.com/api/v2 ID_TOKEN=<token> node scripts/stress-endorse.js <reelId>
// Không đặt API_URL thì mặc định là http://localhost:3001/api/v2.

const BASE_URL = (process.env.API_URL || 'http://localhost:3001/api/v2').replace(/\/+$/, '');
const TOTAL = 50;

const reelId = process.argv[2];

// Bỏ khoảng trắng thừa và chữ "Bearer " nếu lỡ chép cả vào. Tuyệt đối không in token ra màn hình
const idToken = (process.env.ID_TOKEN || '').trim().replace(/^Bearer\s+/i, '');

if (!reelId || !idToken) {
  if (!reelId) console.error('Thiếu reelId.');
  if (!idToken) console.error('Thiếu biến môi trường ID_TOKEN.');
  console.error('Cách dùng:');
  console.error('  Git Bash:   ID_TOKEN=<token> node scripts/stress-endorse.js <reelId>');
  console.error('  PowerShell: $env:ID_TOKEN="<token>"; node scripts/stress-endorse.js <reelId>');
  console.error('Xem chú thích ở đầu file để biết cách lấy token.');
  process.exit(1);
}

async function getEndorsements(id) {
  const res = await fetch(`${BASE_URL}/reels`);
  if (!res.ok) {
    throw new Error(`GET /reels thất bại: HTTP ${res.status}`);
  }

  const reels = await res.json();
  const reel = reels.find((r) => r._id === id);
  if (!reel) {
    throw new Error(`Không tìm thấy reel có _id ${id} trong danh sách`);
  }

  return reel.endorsements;
}

// Gửi 1 request ủng hộ, chỉ trả về mã HTTP (đọc hết body để giải phóng kết nối)
async function sendEndorse(id) {
  const res = await fetch(`${BASE_URL}/reels/${id}/endorse`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  await res.arrayBuffer().catch(() => {});
  return res.status;
}

async function main() {
  console.log(`Server: ${BASE_URL}`);

  const initial = await getEndorsements(reelId);
  console.log(`Số ban đầu: ${initial}`);

  console.log(`Gửi ${TOTAL} request PATCH cùng lúc (cùng 1 token)...`);
  const statuses = await Promise.all(
    Array.from({ length: TOTAL }, () => sendEndorse(reelId))
  );

  // Đếm theo từng mã trả về
  const ok200 = statuses.filter((s) => s === 200).length;
  const conflict409 = statuses.filter((s) => s === 409).length;
  const unauthorized401 = statuses.filter((s) => s === 401).length;
  const others = statuses.filter((s) => s !== 200 && s !== 409 && s !== 401);
  const otherCodes = [...new Set(others)].join(', ');

  console.log('Kết quả theo mã trả về:');
  console.log(`  200: ${ok200}`);
  console.log(`  409: ${conflict409}`);
  console.log(`  401: ${unauthorized401}`);
  console.log(`  Mã khác: ${others.length}${others.length > 0 ? ` (HTTP ${otherCodes})` : ''}`);

  const final = await getEndorsements(reelId);
  const delta = final - initial;
  console.log(`Số cuối:     ${final} (thay đổi ${delta >= 0 ? '+' : ''}${delta})`);

  if (unauthorized401 > 0) {
    console.log('SAI: Token sai hoặc đã hết hạn (token chỉ dùng được khoảng 1 giờ), hãy lấy token mới');
    process.exitCode = 1;
    return;
  }

  // Trường hợp 1: đúng 1 lần thành công, các lần còn lại bị chặn
  if (ok200 === 1 && conflict409 === TOTAL - 1 && delta === 1) {
    console.log(`ĐÚNG: 1 request 200, ${TOTAL - 1} request 409, số ủng hộ ${initial} + 1 = ${final}`);
    return;
  }

  // Trường hợp 2: tài khoản đã ủng hộ video này từ trước nên lần nào cũng bị chặn
  if (conflict409 === TOTAL && delta === 0) {
    console.log(`ĐÚNG: cả ${TOTAL} request đều 409, số ủng hộ giữ nguyên ${final}`);
    console.log('Gợi ý: tài khoản này đã ủng hộ video này từ trước. Hãy chạy lại với reelId của video khác (chưa ủng hộ) để thấy trường hợp có 1 lần thành công.');
    return;
  }

  console.log('SAI:');
  console.log(`  Mong đợi: 1 request 200 + ${TOTAL - 1} request 409 và số ủng hộ tăng đúng 1,`);
  console.log(`            hoặc ${TOTAL} request 409 và số ủng hộ không đổi.`);
  console.log(`  Nhận được: ${ok200} request 200, ${conflict409} request 409, ${others.length} request mã khác${others.length > 0 ? ` (HTTP ${otherCodes})` : ''}; số ủng hộ ${initial} -> ${final} (thay đổi ${delta >= 0 ? '+' : ''}${delta}).`);
  process.exitCode = 1;
}

try {
  await main();
} catch (err) {
  console.error('Lỗi:', err.cause?.code === 'ECONNREFUSED'
    ? `không kết nối được ${BASE_URL}, server đã chạy chưa?`
    : err.message);
  process.exitCode = 1;
}
