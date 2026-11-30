import { useEffect, useId, useRef } from 'react'
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx'
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js'
import { useRoomHistory } from '../hooks/useRoomHistory.js'
import { useAuth } from '../hooks/useAuth.js'
import { useWebMcpChatTools } from '../hooks/useWebMcpChatTools.js'
import AuthBar from './AuthBar.jsx'
import ChatForm from './ChatForm.jsx'
import '../styles/Chat.css'

const ROOMS = [
  { id: 'appeal-hub', label: 'Community Appeal Hub' },
  { id: 'hen-ho', label: 'Hẹn Hò Nhưng Không Yêu' },
]

const timeFormatter = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
})

function formatTime(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : timeFormatter.format(date)
}

function ChatRoom() {
  const { activeRoom, messages } = useAppState()
  const dispatch = useAppDispatch()
  const { user, loading: authLoading } = useAuth()
  const headingId = useId()
  const listRef = useRef(null)

  useRealtimeRoom(activeRoom)
  const { loading, error } = useRoomHistory(activeRoom)
  useWebMcpChatTools({ user, roomId: activeRoom })

  // Đồng bộ DOM: có tin mới thì cuộn danh sách xuống cuối
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    list.scrollTop = list.scrollHeight
  }, [messages.length])

  const currentRoom = ROOMS.find((room) => room.id === activeRoom)
  const isEmpty = !loading && !error && messages.length === 0
  const myUid = user ? user.uid : null

  return (
    <section className="chat-room" aria-labelledby={headingId}>
      <AuthBar />

      <h2 id={headingId} className="chat-room__title">
        {currentRoom ? currentRoom.label : activeRoom}
      </h2>

      <div className="chat-room__rooms" role="group" aria-label="Chọn phòng chat">
        {ROOMS.map((room) => (
          <button
            key={room.id}
            type="button"
            className="btn chat-room__room-btn"
            aria-pressed={room.id === activeRoom}
            onClick={() => dispatch({ type: 'SET_ROOM', payload: room.id })}
          >
            {room.label}
          </button>
        ))}
      </div>

      <div className="chat-room__log" aria-busy={loading}>
        {loading && (
          <p className="chat-room__status" role="status">
            Đang tải...
          </p>
        )}

        {error && (
          <p className="chat-room__error" role="alert">
            {error}
          </p>
        )}

        {isEmpty && (
          <p className="chat-room__status">Chưa có tin nhắn nào trong phòng này.</p>
        )}

        <ul
          ref={listRef}
          className="chat-room__list"
          aria-live="polite"
          aria-label="Tin nhắn"
          tabIndex={0}
        >
          {messages.map((message) => {
            const isOwn = myUid !== null && message.senderUid === myUid
            const time = formatTime(message.createdAt)

            return (
              <li
                key={message._id}
                className={isOwn ? 'chat-message is-own' : 'chat-message'}
              >
                <div className="chat-message__meta">
                  <span className="chat-message__sender">
                    {isOwn ? `${message.senderName} (bạn)` : message.senderName}
                  </span>
                  {time && <time dateTime={message.createdAt}>{time}</time>}
                </div>
                <p className="chat-message__text">{message.text}</p>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Chờ Firebase xác định trạng thái đăng nhập để không nháy câu "Đăng nhập để gửi" */}
      {authLoading ? (
        <p className="chat-room__status" role="status">
          Đang kiểm tra đăng nhập...
        </p>
      ) : (
        <ChatForm roomId={activeRoom} user={user} />
      )}
    </section>
  )
}

export default ChatRoom
