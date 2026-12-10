const API_URL = import.meta.env.VITE_API_URL

export async function request(path, options, fallbackMessage) {
  if (!API_URL) {
    throw new Error('Chưa cấu hình VITE_API_URL trong file .env của client')
  }

  let res
  try {
    res = await fetch(`${API_URL}${path}`, options)
  } catch (err) {
    // Bị huỷ thì ném lại nguyên lỗi để nơi gọi nhận ra AbortError
    if (err.name === 'AbortError') throw err
    throw new Error('Không kết nối được máy chủ. Hãy kiểm tra backend đã chạy chưa.', { cause: err })
  }

  if (!res.ok) {
    let message = `${fallbackMessage} (HTTP ${res.status})`
    try {
      const body = await res.json()
      if (body?.error) message = body.error
    } catch {
      // Body không phải JSON thì giữ thông báo mặc định
    }
    throw new Error(message)
  }

  return res.json()
}

export function fetchReels(signal) {
  return request('/api/v2/reels', { signal }, 'Không tải được danh sách video')
}

// Thông số của 1 video, không cần đăng nhập
export function fetchReelTelemetry(id, signal) {
  return request(
    `/api/v2/reels/${encodeURIComponent(id)}/telemetry`,
    { signal },
    'Không tải được thông số video'
  )
}

// Gửi kèm Firebase ID token để server xác minh người ủng hộ
export function endorseReel(id, idToken) {
  return request(
    `/api/v2/reels/${encodeURIComponent(id)}/endorse`,
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${idToken}` },
    },
    'Không gửi được lượt ủng hộ'
  )
}
