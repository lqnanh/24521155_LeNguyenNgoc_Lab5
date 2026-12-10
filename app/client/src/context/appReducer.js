import clips from '../data/clips.js'

export const initialState = {
  theme: 'dark',
  activeTab: 'reels',
  evidenceList: clips,
  filterTag: '',
  currentPage: 1,
  pageSize: 6,
  activeRoom: 'appeal-hub',
  messages: [],
  // Đơn kháng cáo nháp do trợ lý AI soạn, chưa có thì null
  appealDraft: null,
}

function toTime(value) {
  const time = Date.parse(value)
  return Number.isNaN(time) ? 0 : time
}

// Gộp 2 danh sách, bỏ trùng theo _id (bản từ lịch sử server được ưu tiên),
// rồi sắp xếp theo createdAt tăng dần. Không sửa mảng đầu vào.
function mergeMessages(history, current) {
  const byId = new Map()
  current.forEach((message) => byId.set(message._id, message))
  history.forEach((message) => byId.set(message._id, message))

  return [...byId.values()].sort(
    (a, b) => toTime(a.createdAt) - toTime(b.createdAt)
  )
}

export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' }
    case 'SET_TAB':
      return { ...state, activeTab: action.payload }
    case 'SET_PAGE':
      return { ...state, currentPage: action.payload }
    case 'SET_FILTER':
      return { ...state, filterTag: action.payload, currentPage: 1 }
    case 'SET_ROOM': {
      // Chọn lại đúng phòng đang mở thì giữ nguyên, tránh xoá tin mà không tải lại
      if (action.payload === state.activeRoom) return state
      return { ...state, activeRoom: action.payload, messages: [] }
    }
    case 'SET_MESSAGES': {
      const { roomId, messages } = action.payload || {}
      // Lịch sử của phòng khác (về trễ sau khi đã đổi phòng) thì bỏ qua
      if (roomId !== state.activeRoom || !Array.isArray(messages)) return state

      return { ...state, messages: mergeMessages(messages, state.messages) }
    }
    case 'APPEND_MESSAGE': {
      const message = action.payload
      if (!message || message.roomId !== state.activeRoom) return state

      const exists = state.messages.some((item) => item._id === message._id)
      if (exists) return state

      return { ...state, messages: [...state.messages, message] }
    }
    case 'SET_APPEAL_DRAFT': {
      const draft = action.payload
      // Payload không phải object thì bỏ qua
      if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return state

      return { ...state, appealDraft: draft }
    }
    case 'CLEAR_APPEAL_DRAFT':
      // Đã trống thì giữ nguyên state
      if (state.appealDraft === null) return state
      return { ...state, appealDraft: null }
    default:
      throw new Error(`Unknown action type: ${action.type}`)
  }
}
