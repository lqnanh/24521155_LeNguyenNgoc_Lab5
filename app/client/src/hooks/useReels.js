import { useCallback, useEffect, useState } from 'react'
import { endorseReel, fetchReels } from '../api/reels.js'
import { auth } from '../lib/firebase.js'

export function useReels() {
  const [reels, setReels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const data = await fetchReels(controller.signal)
        setReels(data)
        setError(null)
      } catch (err) {
        if (err.name === 'AbortError') return
        setError(err.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()

    return () => controller.abort()
  }, [])

  // Lỗi được ném tiếp cho ReelCard tự hiển thị, không đụng tới error của cả danh sách
  const endorse = useCallback(async (id) => {
    // Chờ Firebase khôi phục phiên đăng nhập xong rồi mới đọc currentUser
    await auth.authStateReady()

    const user = auth.currentUser
    // Chưa đăng nhập thì báo lỗi, không gọi server
    if (!user) {
      throw new Error('Please sign in to endorse')
    }

    // getIdToken() tự làm mới token nếu đã hết hạn
    const idToken = await user.getIdToken()
    const updated = await endorseReel(id, idToken)
    setReels((prev) => prev.map((r) => (r._id === updated._id ? updated : r)))
    return updated
  }, [])

  return { reels, loading, error, endorse }
}
