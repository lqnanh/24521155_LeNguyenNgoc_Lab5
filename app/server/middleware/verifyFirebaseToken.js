import { adminAuth } from '../lib/firebaseAdmin.js';

const MAX_NAME_LENGTH = 50; // Khớp maxlength của senderName trong model Message

function displayNameFrom(decoded) {
  const name = decoded.name?.trim() || decoded.email?.split('@')[0] || 'Người dùng';
  return name.slice(0, MAX_NAME_LENGTH);
}

export async function verifyFirebaseToken(req, res, next) {
  const header = req.get('Authorization') ?? '';
  const match = header.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({ error: 'Missing token' });
  }

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(match[1]);
  } catch (err) {
    // Hết hạn, sai chữ ký, sai project, token hỏng...
    console.warn('verifyIdToken thất bại:', err.code ?? err.message);
    return res.status(401).json({ error: 'Unauthorized' });
  }

  req.user = {
    uid: decoded.uid,
    name: displayNameFrom(decoded),
    email: decoded.email ?? null,
  };

  next();
}
