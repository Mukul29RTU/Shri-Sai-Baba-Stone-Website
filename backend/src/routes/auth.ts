import { Hono } from 'hono'
import { deleteCookie, setCookie } from 'hono/cookie'
import { generateSessionToken, hashPassword, sha256Hex, verifyPassword } from '../lib/crypto.js'
import { loginSchema, signupSchema } from '../lib/validation.js'
import { requireAdmin, SESSION_COOKIE_NAME } from '../middleware/auth.js'
import type { AdminUser, AppEnv } from '../types.js'

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 days

function setSessionCookie(c: Parameters<typeof setCookie>[0], token: string, isSecure: boolean) {
  setCookie(c, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export const authRoutes = new Hono<AppEnv>()

authRoutes.post('/signup', async (c) => {
  const existingCount = await c.env.DB.prepare(
    'SELECT COUNT(*) AS count FROM admin_users',
  ).first<{ count: number }>()

  const allowSignup = c.env.ALLOW_ADMIN_SIGNUP === 'true' || (existingCount?.count ?? 0) === 0
  if (!allowSignup) {
    return c.json(
      { error: 'Admin signup is disabled. Sign in with an existing account or enable ALLOW_ADMIN_SIGNUP.' },
      403,
    )
  }

  const rawBody = await c.req.json().catch(() => null)
  const parsed = signupSchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json(
      { error: 'Invalid signup details', details: parsed.error.flatten().fieldErrors },
      400,
    )
  }

  const { name, email, password } = parsed.data
  const existingUser = await c.env.DB.prepare(
    'SELECT id FROM admin_users WHERE LOWER(email) = LOWER(?1)',
  )
    .bind(email)
    .first<{ id: number }>()

  if (existingUser) {
    return c.json({ error: 'An account with this email already exists' }, 409)
  }

  const passwordHash = await hashPassword(password)
  const insertResult = await c.env.DB.prepare(
    `INSERT INTO admin_users (name, email, password_hash, role)
     VALUES (?1, ?2, ?3, 'admin')
     RETURNING id, name, email, role, created_at, updated_at`,
  )
    .bind(name, email.toLowerCase(), passwordHash)
    .first<AdminUser>()

  if (!insertResult) {
    return c.json({ error: 'Could not create admin account' }, 500)
  }

  const token = generateSessionToken()
  const tokenHash = await sha256Hex(`${token}:${c.env.SESSION_SECRET}`)
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000).toISOString()

  await c.env.DB.prepare(
    'INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES (?1, ?2, ?3)',
  )
    .bind(tokenHash, insertResult.id, expiresAt)
    .run()

  const isSecure = new URL(c.req.url).protocol === 'https:'
  setSessionCookie(c, token, isSecure)

  return c.json({ user: insertResult, token }, 201)
})

authRoutes.post('/login', async (c) => {
  const rawBody = await c.req.json().catch(() => null)
  const parsed = loginSchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json(
      { error: 'Please provide a valid email and password', details: parsed.error.flatten().fieldErrors },
      400,
    )
  }

  const { email, password } = parsed.data
  const row = await c.env.DB.prepare(
    `SELECT id, name, email, role, password_hash, created_at, updated_at
     FROM admin_users WHERE LOWER(email) = LOWER(?1)`,
  )
    .bind(email)
    .first<AdminUser & { password_hash: string }>()

  if (!row) {
    return c.json({ error: 'Invalid email or password' }, 401)
  }

  const valid = await verifyPassword(password, row.password_hash)
  if (!valid) {
    return c.json({ error: 'Invalid email or password' }, 401)
  }

  const token = generateSessionToken()
  const tokenHash = await sha256Hex(`${token}:${c.env.SESSION_SECRET}`)
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000).toISOString()

  await c.env.DB.prepare(
    'INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES (?1, ?2, ?3)',
  )
    .bind(tokenHash, row.id, expiresAt)
    .run()

  const isSecure = new URL(c.req.url).protocol === 'https:'
  setSessionCookie(c, token, isSecure)

  return c.json({
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      created_at: row.created_at,
      updated_at: row.updated_at,
    },
    token,
  })
})

authRoutes.post('/logout', requireAdmin, async (c) => {
  await c.env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?1')
    .bind(c.get('sessionTokenHash'))
    .run()

  deleteCookie(c, SESSION_COOKIE_NAME, { path: '/' })
  return c.json({ ok: true })
})

authRoutes.get('/me', requireAdmin, (c) => {
  return c.json({ user: c.get('user') })
})
