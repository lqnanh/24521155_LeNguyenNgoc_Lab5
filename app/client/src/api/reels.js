const API_URL = import.meta.env.VITE_API_URL

export async function fetchReels(signal) {
  if (!API_URL) {
    throw new Error('Chưa cấu hình VITE_API_URL trong file .env của client')
  }

  let res
  try {
    res = await fetch(`${API_URL}/api/v2/reels`, { signal })
  } catch (err) {
    // Bị huỷ thì ném lại nguyên lỗi để hook nhận ra AbortError
    if (err.name === 'AbortError') throw err
    throw new Error('Không kết nối được máy chủ. Hãy kiểm tra backend đã chạy chưa.', { cause: err })
  }

  if (!res.ok) {
    let message = `Không tải được danh sách video (HTTP ${res.status})`
    try {
      const body = await res.json()
      if (body?.error) message += `: ${body.error}`
    } catch {
      // Body không phải JSON thì giữ thông báo mặc định
    }
    throw new Error(message)
  }

  return res.json()
}
