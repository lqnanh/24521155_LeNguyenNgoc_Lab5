import { useEffect, useRef } from 'react'
import { useAppDispatch } from '../context/AppProvider.jsx'
import { fetchReelTelemetry } from '../api/reels.js'
import { toTelemetry } from './useTelemetryMcp.js'
import {
  appealInputJsonSchema,
  cleanText,
  parseAppealInput,
} from '../agent/appealSchema.js'

const TOOL_NAME = 'draftCommunityAppeal'

const AI_WARNING = 'Đơn này do trợ lý AI soạn, hãy đọc kỹ trước khi đồng ý.'

function jsonResult(value) {
  return {
    content: [{ type: 'text', text: JSON.stringify(value) }],
  }
}

function errorResult(message) {
  return {
    content: [{ type: 'text', text: message }],
    isError: true,
  }
}

function errorMessage(err, fallback) {
  return err instanceof Error && err.message ? err.message : fallback
}

// Tên video do người dùng nhập: gộp về 1 dòng để không giả được nội dung hộp hỏi
function toOneLine(value) {
  if (typeof value !== 'string') return '—'
  const text = cleanText(value).replace(/\s+/g, ' ').trim()
  return text || '—'
}

// Nội dung hộp hỏi người dùng
function buildConfirmText(title, appeal) {
  const points = appeal.points.map((point) => `- ${point}`).join('\n')

  return [
    AI_WARNING,
    'Trợ lý AI muốn soạn nháp đơn kháng cáo. Đơn chỉ lưu trên trang này, không gửi đi đâu.',
    '',
    `Video: ${toOneLine(title)}`,
    '',
    'Lý do:',
    appeal.reason,
    '',
    'Ý chính:',
    points,
    '',
    'Bấm OK để lưu nháp, Cancel để hủy.',
  ].join('\n')
}

function useAppealMcp() {
  const dispatch = useAppDispatch()

  // Giữ dispatch mới nhất để execute() đọc, không cần đăng ký lại tool
  const dispatchRef = useRef(dispatch)

  useEffect(() => {
    dispatchRef.current = dispatch
  }, [dispatch])

  // Chỉ chạy 1 lần lúc mount (StrictMode: mount -> cleanup -> mount)
  useEffect(() => {
    const modelContext =
      typeof navigator !== 'undefined' ? navigator.modelContext : undefined

    // Trình duyệt chưa hỗ trợ WebMCP -> bỏ qua, không báo lỗi
    if (!modelContext || typeof modelContext.registerTool !== 'function') return

    const safeUnregister = () => {
      try {
        if (typeof modelContext.unregisterTool === 'function') {
          modelContext.unregisterTool(TOOL_NAME)
        }
      } catch {
        // Tool chưa được đăng ký -> bỏ qua
      }
    }

    // Dọn bản đăng ký cũ còn sót (StrictMode / HMR) -> tránh lỗi trùng tên
    safeUnregister()

    let registered = false
    try {
      modelContext.registerTool({
        name: TOOL_NAME,
        description:
          'Soạn nháp đơn kháng cáo cho 1 video bằng chứng. Chỉ lưu bản nháp trên trang, không gửi đi đâu, không ghi vào server. Luôn hỏi người dùng trước khi lưu, người dùng có thể từ chối. Chỉ nhận reelId, reason (20-1000 ký tự) và points (1-5 ý, mỗi ý 5-200 ký tự), không được chứa link hay dấu < >. Tên video và thông số do app tự lấy từ server, không nhận thông số từ trợ lý. Trả về { ok, reelId }.',
        inputSchema: appealInputJsonSchema,
        annotations: { readOnlyHint: false },
        async execute(input, client) {
          // a. Kiểm tra input, sai thì dừng
          let appeal
          try {
            appeal = parseAppealInput(input)
          } catch (err) {
            return errorResult(errorMessage(err, 'Input không hợp lệ'))
          }

          // b. Lấy tên video và thông số từ server, không lấy từ input của trợ lý
          let telemetry
          try {
            const data = await fetchReelTelemetry(appeal.reelId)
            telemetry = toTelemetry(data)
          } catch (err) {
            return errorResult(errorMessage(err, 'Không tải được thông số video'))
          }

          // c. Không hỏi được người dùng thì không lưu
          if (!client || typeof client.requestUserInteraction !== 'function') {
            return errorResult(
              'Không thể xin xác nhận của người dùng (thiếu requestUserInteraction), đơn nháp không được lưu'
            )
          }

          // d. Hỏi người dùng
          let confirmed
          try {
            confirmed = await client.requestUserInteraction(async () =>
              window.confirm(buildConfirmText(telemetry.title, appeal))
            )
          } catch (err) {
            return errorResult(
              errorMessage(err, 'Không hỏi được người dùng, đơn nháp không được lưu')
            )
          }

          // e. Người dùng không đồng ý -> không lưu gì
          if (confirmed !== true) {
            return errorResult('Action canceled by user')
          }

          // f. Lưu nháp vào state, giờ tạo nháp lấy ở đây (không tạo trong reducer)
          const draft = {
            reelId: appeal.reelId,
            title: telemetry.title,
            reason: appeal.reason,
            points: appeal.points,
            telemetry: {
              fps: telemetry.fps,
              fpsStatus: telemetry.fpsStatus,
              verticalRecoilDeg: telemetry.verticalRecoilDeg,
              syncOffsetMs: telemetry.syncOffsetMs,
              bannedAt: telemetry.bannedAt,
            },
            createdAt: new Date().toISOString(),
          }
          dispatchRef.current({ type: 'SET_APPEAL_DRAFT', payload: draft })

          // g. Báo lại cho trợ lý
          return jsonResult({ ok: true, reelId: appeal.reelId })
        },
      })
      registered = true
    } catch (err) {
      console.warn(`[WebMCP] Không đăng ký được tool "${TOOL_NAME}":`, err)
    }

    return () => {
      if (registered) safeUnregister()
    }
  }, [])
}

export { useAppealMcp }
export default useAppealMcp
