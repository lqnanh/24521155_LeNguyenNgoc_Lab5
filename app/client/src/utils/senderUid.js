const STORAGE_KEY = 'chat-sender-uid'

let cachedUid = null

function createUid() {
  // crypto.randomUUID chỉ có trong secure context (https hoặc localhost).
  // Mở bằng IP mạng LAN qua http (thử trên điện thoại) thì dùng cách dự phòng
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID()
  }
  return `uid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

// Tạo senderUid một lần, lưu trong sessionStorage để F5 không đổi
export function getSenderUid() {
  if (cachedUid) return cachedUid

  try {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    if (saved) {
      cachedUid = saved
      return saved
    }
  } catch {
    // sessionStorage có thể bị chặn (chế độ riêng tư, iframe), vẫn chạy tiếp
  }

  const uid = createUid()
  try {
    sessionStorage.setItem(STORAGE_KEY, uid)
  } catch {
    // Không lưu được thì uid chỉ sống tới khi tải lại trang
  }
  cachedUid = uid
  return uid
}
