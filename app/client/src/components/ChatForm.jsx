import { useId, useRef, useState } from 'react'
import { sendMessage } from '../api/messages.js'
import { useAppDispatch } from '../context/AppProvider.jsx'

const MAX_LENGTH = 500

function ChatForm({ roomId, senderUid }) {
  const dispatch = useAppDispatch()

  const baseId = useId()
  const nameId = `${baseId}-name`
  const nameErrorId = `${baseId}-name-error`
  const textId = `${baseId}-text`
  const textErrorId = `${baseId}-text-error`
  const textCountId = `${baseId}-text-count`

  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  // Ref chặn gửi trùng ngay lập tức, không phải chờ render lại
  const sendingRef = useRef(false)
  const nameRef = useRef(null)
  const textRef = useRef(null)

  // Lỗi tính ngay lúc render, giống quy tắc của server
  const trimmedName = name.trim()
  const trimmedText = text.trim()
  const isTooLong = trimmedText.length > MAX_LENGTH

  const nameError = trimmedName === '' ? 'Vui lòng nhập tên.' : ''

  let textError = ''
  if (trimmedText === '') {
    textError = 'Vui lòng nhập tin nhắn.'
  } else if (isTooLong) {
    textError = `Tin nhắn tối đa ${MAX_LENGTH} ký tự, hiện có ${trimmedText.length}.`
  }

  // Lỗi rỗng chỉ hiện sau khi bấm gửi; lỗi quá dài hiện ngay khi gõ
  const showNameError = attempted && nameError !== ''
  const showTextError = (attempted || isTooLong) && textError !== ''

  const textDescribedBy = showTextError ? `${textCountId} ${textErrorId}` : textCountId

  async function handleSubmit(event) {
    event.preventDefault()
    if (sendingRef.current) return

    setAttempted(true)
    setSendError('')

    if (nameError) {
      nameRef.current?.focus()
      return
    }
    if (textError) {
      textRef.current?.focus()
      return
    }

    sendingRef.current = true
    setSending(true)

    try {
      const created = await sendMessage(roomId, {
        senderUid,
        senderName: trimmedName,
        text: trimmedText,
      })

      if (created && created._id) {
        // Đặt roomId trước để tin từ server (nếu có roomId) ghi đè lên
        dispatch({ type: 'APPEND_MESSAGE', payload: { roomId, ...created } })
      }

      // Chỉ xoá nếu người dùng chưa gõ thêm gì trong lúc chờ gửi
      setText((current) => (current.trim() === trimmedText ? '' : current))
      setAttempted(false)
    } catch (err) {
      setSendError((err && err.message) || 'Không gửi được tin nhắn.')
    } finally {
      sendingRef.current = false
      setSending(false)
    }
  }

  function handleTextKeyDown(event) {
    // Enter để gửi, Shift+Enter để xuống dòng.
    // Bỏ qua khi bộ gõ tiếng Việt đang ghép chữ (isComposing / keyCode 229)
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing &&
      event.keyCode !== 229
    ) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <form className="chat-form" onSubmit={handleSubmit} noValidate>
      <div className="chat-form__field">
        <label htmlFor={nameId} className="chat-form__label">
          Tên của bạn
        </label>
        <input
          ref={nameRef}
          id={nameId}
          className="chat-form__input"
          type="text"
          autoComplete="nickname"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={showNameError}
          aria-describedby={showNameError ? nameErrorId : undefined}
        />
        {showNameError && (
          <p id={nameErrorId} className="chat-form__error">
            {nameError}
          </p>
        )}
      </div>

      <div className="chat-form__field">
        <label htmlFor={textId} className="chat-form__label">
          Tin nhắn
        </label>
        <textarea
          ref={textRef}
          id={textId}
          className="chat-form__input chat-form__textarea"
          rows={3}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleTextKeyDown}
          aria-invalid={showTextError}
          aria-describedby={textDescribedBy}
        />
        <p id={textCountId} className="chat-form__hint">
          {trimmedText.length}/{MAX_LENGTH} ký tự. Enter để gửi, Shift+Enter để xuống dòng.
        </p>
        {showTextError && (
          <p id={textErrorId} className="chat-form__error">
            {textError}
          </p>
        )}
      </div>

      {sendError && (
        <p className="chat-form__error" role="alert">
          {sendError}
        </p>
      )}

      <div className="chat-form__actions">
        <button type="submit" className="chat-form__submit" aria-disabled={sending}>
          {sending ? 'Đang gửi...' : 'Gửi'}
        </button>
      </div>
    </form>
  )
}

export default ChatForm
