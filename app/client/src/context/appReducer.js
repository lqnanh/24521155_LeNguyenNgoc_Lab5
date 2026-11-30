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
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload }
    case 'APPEND_MESSAGE': {
      const message = action.payload
      if (!message || message.roomId !== state.activeRoom) return state

      const exists = state.messages.some((item) => item._id === message._id)
      if (exists) return state

      return { ...state, messages: [...state.messages, message] }
    }
    default:
      throw new Error(`Unknown action type: ${action.type}`)
  }
}
