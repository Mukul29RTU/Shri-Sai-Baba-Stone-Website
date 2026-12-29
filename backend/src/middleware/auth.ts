import { getCookie } from 'hono/cookie'
import { createMiddleware } from 'hono/factory'
import { sha256Hex } from '../lib/crypto.js'
import type { AdminUser, AppEnv } from '../types.js'

export const SESSION_COOKIE_NAME = 'ssb_session'

function extractToken(c: Parameters<Parameters<typeof createMiddleware<AppEnv>>[0]>[0]): string | null {
  const authHeader = c.req.header('Authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim()
    if (token) return token
  }
  return getCookie(c, SESSION_COOKIE_NAME) ?? null
}

export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
  const token = extractToken(c)
  if (!token) {
    return c.json({ error: 'Authentication required' }, 401)
  }

  const tokenHash = await sha256Hex(`${token}:${c.env.SESSION_SECRET}`)
  const row = await c.env.DB.prepare(
    `SELECT u.id, u.name, u.email, u.role, u.created_at, u.updated_at, s.expires_at
     FROM admin_sessions s
     JOIN admin_users u ON u.id = s.user_id
     WHERE s.token_hash = ?1`,
  )
    .bind(tokenHash)
    .first<AdminUser & { expires_at: string }>()

  if (!row) {
    return c.json({ error: 'Invalid or expired session' }, 401)
  }

  if (Date.parse(row.expires_at) <= Date.now()) {
    await c.env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?1').bind(tokenHash).run()
    return c.json({ error: 'Session expired. Please sign in again.' }, 401)
  }

  c.set('user', {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    created_at: row.created_at,
    updated_at: row.updated_at,
  })
  c.set('sessionTokenHash', tokenHash)

  await next()
})
