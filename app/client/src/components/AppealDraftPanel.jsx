import { useState } from 'react'
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx'
import '../styles/AppealDraft.css'

const EMPTY = '—'

// Hiện ngày giờ theo giờ Việt Nam
const DATE_FORMAT = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

// Thiếu hoặc null thì hiện "—"
function showValue(value, unit = '') {
  if (value === null || value === undefined || value === '') return EMPTY
  return `${value}${unit}`
}

function showDate(value, format) {
  if (value === null || value === undefined) return EMPTY
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? EMPTY : format.format(date)
}

// fps kèm nhãn, ví dụ "54 (DESYNC)"
function showFps(fps, fpsStatus) {
  if (fps === null || fps === undefined) return EMPTY
  return fpsStatus ? `${fps} (${fpsStatus})` : String(fps)
}

// Gom dữ liệu hiển thị, dùng chung cho giao diện và nội dung sao chép
function toView(draft) {
  const telemetry = draft.telemetry && typeof draft.telemetry === 'object' ? draft.telemetry : {}

  return {
    reelId: showValue(draft.reelId),
    title: showValue(draft.title),
    reason: showValue(draft.reason),
    points: Array.isArray(draft.points) ? draft.points.map((point) => String(point)) : [],
    fps: showFps(telemetry.fps, telemetry.fpsStatus),
    recoil: showValue(telemetry.verticalRecoilDeg, '°'),
    syncOffset: showValue(telemetry.syncOffsetMs, ' ms'),
    bannedAt: showDate(telemetry.bannedAt, DATE_FORMAT),
    createdAt: showDate(draft.createdAt, DATE_TIME_FORMAT),
  }
}

// Nội dung dạng chữ thường để dán vào nơi khác
function toPlainText(view) {
  const points = view.points.length > 0 ? view.points.map((point) => `- ${point}`) : [EMPTY]

  return [
    'ĐƠN KHÁNG CÁO',
    `Video: ${view.title}`,
    `Mã video: ${view.reelId}`,
    '',
    'Lý do:',
    view.reason,
    '',
    'Ý chính:',
    ...points,
    '',
    'Thông số:',
    `- FPS: ${view.fps}`,
    `- Độ giật dọc: ${view.recoil}`,
    `- Độ lệch hình/tiếng: ${view.syncOffset}`,
    `- Ngày bị cấm: ${view.bannedAt}`,
  ].join('\n')
}

const COPY_MESSAGES = {
  copied: 'Đã sao chép',
  error: 'Không sao chép được. Hãy chọn chữ và sao chép thủ công.',
}

function AppealDraftPanel() {
  const { appealDraft } = useAppState()
  const dispatch = useAppDispatch()

  // Trạng thái sao chép gắn với đúng bản nháp, có nháp mới thì tự về idle
  const [copyState, setCopyState] = useState({ draft: null, status: 'idle' })
  const copyStatus = copyState.draft === appealDraft ? copyState.status : 'idle'

  const view = appealDraft ? toView(appealDraft) : null

  async function handleCopy() {
    if (!view) return
    const draft = appealDraft

    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        throw new Error('Clipboard API không khả dụng')
      }
      await navigator.clipboard.writeText(toPlainText(view))
      setCopyState({ draft, status: 'copied' })
    } catch (err) {
      console.warn('[AppealDraftPanel] Sao chép thất bại:', err)
      setCopyState({ draft, status: 'error' })
    }
  }

  function handleClear() {
    dispatch({ type: 'CLEAR_APPEAL_DRAFT' })
  }

  // Khung aria-live luôn có sẵn để trình đọc màn hình báo khi nháp mới xuất hiện
  return (
    <div className="appeal-draft" aria-live="polite">
      {view && (
        <>
          <h2>Đơn kháng cáo (bản nháp)</h2>

          <p className="appeal-draft__notice">
            Bản nháp do trợ lý AI soạn, bạn đã đồng ý. Chưa được gửi đi đâu.
          </p>

          <h3>Video</h3>
          <p>{view.title}</p>

          <h3>Lý do</h3>
          <p className="appeal-draft__reason">{view.reason}</p>

          <h3>Ý chính</h3>
          {view.points.length > 0 ? (
            <ul>
              {view.points.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          ) : (
            <p>{EMPTY}</p>
          )}

          <h3>Thông số</h3>
          <dl className="appeal-draft__telemetry">
            <dt>FPS</dt>
            <dd>{view.fps}</dd>
            <dt>Độ giật dọc</dt>
            <dd>{view.recoil}</dd>
            <dt>Độ lệch hình/tiếng</dt>
            <dd>{view.syncOffset}</dd>
            <dt>Ngày bị cấm</dt>
            <dd>{view.bannedAt}</dd>
          </dl>

          <p className="appeal-draft__time">Tạo nháp lúc: {view.createdAt}</p>

          <div className="appeal-draft__actions">
            <button type="button" className="btn appeal-draft__btn" onClick={handleCopy}>
              Sao chép
            </button>
            <button type="button" className="btn appeal-draft__btn" onClick={handleClear}>
              Xoá nháp
            </button>
          </div>

          {copyStatus !== 'idle' && (
            <p className={`appeal-draft__copy appeal-draft__copy--${copyStatus}`}>
              {COPY_MESSAGES[copyStatus]}
            </p>
          )}
        </>
      )}
    </div>
  )
}

export default AppealDraftPanel
