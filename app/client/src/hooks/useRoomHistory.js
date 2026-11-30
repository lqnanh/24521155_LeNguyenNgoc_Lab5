import { useEffect, useState } from 'react'
import { fetchMessages } from '../api/messages.js'
import { useAppDispatch } from '../context/AppProvider.jsx'

export function useRoomHistory(roomId) {
  const dispatch = useAppDispatch()
  // Lưu kết quả kèm roomId đã tải xong; roomId khác nghĩa là đang tải
  const [result, setResult] = useState({ roomId: null, error: null })

  useEffect(() => {
    if (!roomId) return

    const controller = new AbortController()

    fetchMessages(roomId, controller.signal)
      .then((list) => {
        // Đã đổi phòng hoặc gỡ component trong lúc chờ thì không dispatch
        if (controller.signal.aborted) return

        dispatch({ type: 'SET_MESSAGES', payload: { roomId, messages: list } })
        setResult({ roomId, error: null })
      })
      .catch((err) => {
        // Bị huỷ do đổi phòng hoặc gỡ component thì bỏ qua
        if (controller.signal.aborted || (err && err.name === 'AbortError')) return
        setResult({
          roomId,
          error: (err && err.message) || 'Không tải được lịch sử tin nhắn.',
        })
      })

    return () => {
      controller.abort()
    }
  }, [roomId, dispatch])

  const loading = Boolean(roomId) && result.roomId !== roomId
  const error = result.roomId === roomId ? result.error : null

  return { loading, error }
}

export default useRoomHistory
