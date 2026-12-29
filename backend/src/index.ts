import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { securityHeaders } from './middleware/security-headers.js'
import { adminRoutes } from './routes/admin.js'
import { authRoutes } from './routes/auth.js'
import { healthRoutes } from './routes/health.js'
import { publicRoutes } from './routes/public.js'
import type { AppEnv } from './types.js'

const app = new Hono<AppEnv>()

app.use('*', securityHeaders)

app.use('/api/*', async (c, next) => {
  const allowedOrigins = (c.env.CORS_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  const corsMiddleware = cors({
    origin: (origin) => {
      if (!origin) return undefined
      return allowedOrigins.includes(origin) ? origin : undefined
    },
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })

  return corsMiddleware(c, next)
})

app.route('/api', healthRoutes)
app.route('/api', publicRoutes)
app.route('/api/auth', authRoutes)
app.route('/api/admin', adminRoutes)

app.notFound((c) => c.json({ error: 'Not found' }, 404))

app.onError((error, c) => {
  console.error('Unhandled API error:', error)
  return c.json({ error: 'Internal server error' }, 500)
})

export default app
