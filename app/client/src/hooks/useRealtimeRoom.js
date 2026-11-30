import { useEffect } from 'react'
import Pusher from 'pusher-js'
import { useAppDispatch } from '../context/AppProvider.jsx'

export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER

    if (!key) {
      console.warn('Thiếu VITE_PUSHER_KEY trong .env, chat realtime không kết nối.')
      return
    }
    if (!roomId) return

    const channelName = `room-${roomId}`
    const pusher = new Pusher(key, { cluster })
    const channel = pusher.subscribe(channelName)

    channel.bind('chat-message', (data) => {
      dispatch({ type: 'APPEND_MESSAGE', payload: data })
    })

    return () => {
      channel.unbind_all()
      pusher.unsubscribe(channelName)
      pusher.disconnect()
    }
    // Chỉ roomId và dispatch. Không đưa messages vào đây,
    // nếu không mỗi tin mới sẽ ngắt rồi kết nối lại WebSocket
  }, [roomId, dispatch])
}

export default useRealtimeRoom
