import { useCallback, useEffect, useRef, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from '../lib/firebase.js'

// Người dùng tự đóng popup hoặc bấm mở popup lần nữa: không phải lỗi
const IGNORED_CODES = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']

function toMessage(err) {
  const code = err && err.code
  if (code === 'auth/popup-blocked') {
    return 'Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép popup rồi thử lại.'
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Tên miền này chưa có trong Authorized domains của Firebase.'
  }
  if (code === 'auth/network-request-failed') {
    return 'Lỗi mạng, chưa đăng nhập được. Hãy thử lại.'
  }
  return (err && err.message) || 'Đăng nhập không thành công.'
}

export function useAuth() {
  const [authState, setAuthState] = useState(() => ({
    user: auth.currentUser,
    loading: !auth.currentUser,
  }))
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthState({ user, loading: false })
    })
    return unsubscribe
  }, [])

  const login = useCallback(async () => {
    if (pendingRef.current) return
    pendingRef.current = true
    setPending(true)
    setError('')

    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      if (!IGNORED_CODES.includes(err && err.code)) {
        setError(toMessage(err))
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }, [])

  const logout = useCallback(async () => {
    setError('')
    try {
      await signOut(auth)
    } catch (err) {
      setError((err && err.message) || 'Đăng xuất không thành công.')
    }
  }, [])

  return {
    user: authState.user,
    loading: authState.loading,
    error,
    pending,
    login,
    logout,
  }
}

export default useAuth
