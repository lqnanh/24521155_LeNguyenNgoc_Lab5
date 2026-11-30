import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const { FIREBASE_PROJECT_ID } = process.env;

if (!FIREBASE_PROJECT_ID) {
  throw new Error('Thiếu biến môi trường FIREBASE_PROJECT_ID. Hãy thêm vào file .env');
}

// Chỉ cần projectId: verifyIdToken kiểm tra chữ ký bằng public key công khai của Google,
// không cần service account
const app = initializeApp({ projectId: FIREBASE_PROJECT_ID });

export const adminAuth = getAuth(app);
