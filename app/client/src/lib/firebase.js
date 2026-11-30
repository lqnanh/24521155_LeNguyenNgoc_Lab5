import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const missingKeys = Object.entries(firebaseConfig)
  .filter(([, value]) => !value)
  .map(([key]) => key)

if (missingKeys.length > 0) {
  console.warn(`Thiếu cấu hình Firebase trong .env: ${missingKeys.join(', ')}`)
}

// Vite HMR có thể chạy lại file này; dùng lại app cũ để tránh lỗi app/duplicate-app
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)

export const auth = getAuth(app)

export const googleProvider = new GoogleAuthProvider()
// Luôn cho chọn tài khoản, tiện khi thử với nhiều tài khoản Google
googleProvider.setCustomParameters({ prompt: 'select_account' })
