import { useEffect, useId, useRef, useState } from 'react'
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
  const roomsNavId = useId()
  const listRef = useRef(null)
  const roomsToggleRef = useRef(null)

  // Trạng thái đóng/mở ngăn kéo phòng chỉ là trạng thái giao diện nên giữ ngay trong component
  const [isRoomsOpen, setIsRoomsOpen] = useState(false)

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

  // Đóng ngăn kéo rồi đưa focus về nút mở/đóng.
  // Khi khung rộng, nút đang display: none nên focus() không làm gì, focus giữ nguyên chỗ cũ
  function closeRooms() {
    setIsRoomsOpen(false)
    const toggle = roomsToggleRef.current
    if (toggle) toggle.focus()
  }

  function handleSelectRoom(roomId) {
    dispatch({ type: 'SET_ROOM', payload: roomId })
    if (isRoomsOpen) closeRooms()
  }

  // Escape chỉ đóng ngăn kéo khi focus đang ở nút mở/đóng hoặc ở các nút phòng
  function handleRoomsKeyDown(event) {
    if (event.key === 'Escape' && isRoomsOpen) {
      event.preventDefault()
      closeRooms()
    }
  }

  return (
    <section className="chat-room" aria-labelledby={headingId}>
      <AuthBar />

      <h2 id={headingId} className="chat-room__title">
        {currentRoom ? currentRoom.label : activeRoom}
      </h2>

      <div className="chat-room__body">
        <div className="chat-room__sidebar">
          {/* Nút mở/đóng chỉ hiện khi khung chat hẹp hơn 600px (xem @container trong Chat.css) */}
          <button
            ref={roomsToggleRef}
            type="button"
            className="btn chat-room__toggle"
            aria-expanded={isRoomsOpen}
            aria-controls={roomsNavId}
            onClick={() => setIsRoomsOpen((open) => !open)}
            onKeyDown={handleRoomsKeyDown}
          >
            Phòng chat
          </button>

          <nav
            id={roomsNavId}
            className={isRoomsOpen ? 'chat-room__nav is-open' : 'chat-room__nav'}
            aria-label="Danh sách phòng chat"
          >
            <div className="chat-room__rooms" role="group" aria-label="Chọn phòng chat">
              {ROOMS.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  className="btn chat-room__room-btn"
                  aria-pressed={room.id === activeRoom}
                  onClick={() => handleSelectRoom(room.id)}
                  onKeyDown={handleRoomsKeyDown}
                >
                  {room.label}
                </button>
              ))}
            </div>
          </nav>
        </div>

        <div className="chat-room__main">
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
        </div>
      </div>
    </section>
  )
}

export default ChatRoom
