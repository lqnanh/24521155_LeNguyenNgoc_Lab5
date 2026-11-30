import { request } from './reels.js'

function messagesPath(roomId) {
  return `/api/v2/rooms/${encodeURIComponent(roomId)}/messages`
}

export async function fetchMessages(roomId, signal) {
  const data = await request(
    messagesPath(roomId),
    { signal },
    'Không tải được lịch sử tin nhắn.'
  )

  // Server trả mảng; phòng trường hợp bọc trong { messages }
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.messages)) return data.messages
  return []
}

export function sendMessage(roomId, { senderUid, senderName, text }) {
  return request(
    messagesPath(roomId),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senderUid, senderName, text }),
    },
    'Không gửi được tin nhắn.'
  )
}
