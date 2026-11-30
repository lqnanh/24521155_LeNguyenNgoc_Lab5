import { useCallback, useEffect, useState } from 'react'
import { endorseReel, fetchReels } from '../api/reels.js'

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
    const updated = await endorseReel(id)
    setReels((prev) => prev.map((r) => (r._id === updated._id ? updated : r)))
    return updated
  }, [])

  return { reels, loading, error, endorse }
}
