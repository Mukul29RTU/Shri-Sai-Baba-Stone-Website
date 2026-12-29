import { Hono } from 'hono'
import { isCloudinaryConfigured } from '../lib/cloudinary.js'
import type { AppEnv } from '../types.js'

export const healthRoutes = new Hono<AppEnv>()

healthRoutes.get('/health', async (c) => {
  let database: 'connected' | 'unavailable' = 'unavailable'
  try {
    await c.env.DB.prepare('SELECT 1 AS ok').first()
    database = 'connected'
  } catch {
    database = 'unavailable'
  }

  return c.json(
    {
      status: database === 'connected' ? 'ok' : 'degraded',
      service: 'shri-sai-baba-api',
      database,
      cloudinaryConfigured: isCloudinaryConfigured(c.env),
      timestamp: new Date().toISOString(),
    },
    database === 'connected' ? 200 : 503,
  )
})
