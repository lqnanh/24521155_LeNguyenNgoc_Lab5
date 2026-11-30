const BASE_URL = 'http://localhost:3001/api/v2';
const TOTAL = 50;

const reelId = process.argv[2];

if (!reelId) {
  console.error('Cách dùng: node scripts/stress-endorse.js <reelId>');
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

async function main() {
  const initial = await getEndorsements(reelId);
  console.log(`Số ban đầu: ${initial}`);

  console.log(`Gửi ${TOTAL} request PATCH cùng lúc...`);
  const responses = await Promise.all(
    Array.from({ length: TOTAL }, () =>
      fetch(`${BASE_URL}/reels/${reelId}/endorse`, { method: 'PATCH' })
    )
  );

  const failed = responses.filter((r) => !r.ok);
  if (failed.length > 0) {
    const statuses = [...new Set(failed.map((r) => r.status))].join(', ');
    console.log(`Có ${failed.length} request lỗi (HTTP ${statuses})`);
  }

  const final = await getEndorsements(reelId);
  console.log(`Số cuối:     ${final}`);

  const expected = initial + TOTAL;
  if (final === expected) {
    console.log(`ĐÚNG: ${initial} + ${TOTAL} = ${final}`);
  } else {
    console.log(`SAI: mong đợi ${expected}, nhận được ${final} (lệch ${expected - final})`);
    process.exitCode = 1;
  }
}

try {
  await main();
} catch (err) {
  console.error('Lỗi:', err.cause?.code === 'ECONNREFUSED'
    ? `không kết nối được ${BASE_URL}, server đã chạy chưa?`
    : err.message);
  process.exitCode = 1;
}
