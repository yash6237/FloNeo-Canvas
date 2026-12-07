import crypto from 'node:crypto'

const SECRET = process.env.AUTH_SECRET || 'canvas-local-dev-secret-please-change'
const COOKIE = 'canvas_session'
const MAX_AGE = 60 * 60 * 24 * 30 // 30 days

const b64url = (buf) =>
  Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

function sign(payload) {
  const body = b64url(JSON.stringify(payload))
  const mac = b64url(crypto.createHmac('sha256', SECRET).update(body).digest())
  return `${body}.${mac}`
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password, stored = '') {
  const [salt, hash] = String(stored).split(':')
  if (!salt || !hash) return false
  const known = Buffer.from(hash, 'hex')
  const test = crypto.scryptSync(String(password), salt, 64)
  return known.length === test.length && crypto.timingSafeEqual(known, test)
}

export function createToken(userId) {
  return sign({ uid: userId, exp: Date.now() + MAX_AGE * 1000 })
}

export function readToken(token = '') {
  const [body, mac] = String(token).split('.')
  if (!body || !mac) return null
  const expected = b64url(crypto.createHmac('sha256', SECRET).update(body).digest())
  const a = Buffer.from(mac)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const payload = JSON.parse(Buffer.from(body.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString())
    if (!payload?.uid || !payload?.exp || payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

export function parseCookies(header = '') {
  const out = {}
  for (const part of String(header).split(';')) {
    const i = part.indexOf('=')
    if (i < 0) continue
    const k = part.slice(0, i).trim()
    if (k) out[k] = decodeURIComponent(part.slice(i + 1).trim())
  }
  return out
}

function isSecure(req) {
  return req.secure || String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https'
}

export function setSession(req, res, userId) {
  const token = createToken(userId)
  res.append(
    'Set-Cookie',
    `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${isSecure(req) ? '; Secure' : ''}`,
  )
}

export function clearSession(res) {
  res.append('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`)
}

export function currentUser(req) {
  const cookies = parseCookies(req.headers.cookie)
  return readToken(cookies[COOKIE])
}

export function requireAuth(req, res, next) {
  const session = currentUser(req)
  if (!session) return res.status(401).json({ error: 'Sign in required' })
  req.userId = session.uid
  next()
}

export const SESSION_COOKIE = COOKIE
