import { useEffect, useState } from 'react'
import { fetchReels } from '../api/reels.js'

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

  return { reels, loading, error }
}
