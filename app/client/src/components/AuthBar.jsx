import { useAuth } from '../hooks/useAuth.js'
import '../styles/Chat.css'

function AuthBar() {
  const { user, loading, error, pending, login, logout } = useAuth()

  if (loading) {
    return (
      <div className="auth-bar">
        <p className="auth-bar__status" role="status">
          Đang kiểm tra đăng nhập...
        </p>
      </div>
    )
  }

  return (
    <div className="auth-bar">
      {user ? (
        <>
          <p className="auth-bar__user">
            Xin chào, <strong>{user.displayName || user.email || 'bạn'}</strong>
          </p>
          <button type="button" className="auth-bar__btn" onClick={logout}>
            Đăng xuất
          </button>
        </>
      ) : (
        <button
          type="button"
          className="auth-bar__btn"
          aria-disabled={pending}
          onClick={login}
        >
          {pending ? 'Đang mở cửa sổ đăng nhập...' : 'Đăng nhập bằng Google'}
        </button>
      )}

      {error && (
        <p className="auth-bar__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default AuthBar
