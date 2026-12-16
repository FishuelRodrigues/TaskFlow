const jwt = require('jsonwebtoken');

// Secret used to sign all access tokens. It MUST be provided via the
// environment (.env / deployment secrets) — never hardcode it in source.
// NOTE: the previous hardcoded secret ("secret123") is considered
// compromised and has been rotated. All existing tokens signed with it
// are now invalid and users must log in again.
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error(
    'FATAL: JWT_SECRET is missing or too short (min 32 chars). ' +
    'Set a long random value in the environment before starting the server.'
  );
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { userId: payload.sub };
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function signToken(userId) {
  return jwt.sign({}, JWT_SECRET, {
    subject: String(userId),
    expiresIn: '24h',
  });
}

module.exports = { authMiddleware, signToken, JWT_SECRET };
