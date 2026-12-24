import express from 'express'
import { router } from './routes/index.js'
import { securityHeaders } from './middleware/security-headers.js'

const app = express()
const port = Number(process.env.PORT ?? 3000)

app.disable('x-powered-by')
app.use(securityHeaders)
app.use(express.json())
app.use('/api', router)

app.listen(port, () => {
  console.log(`Shri Sai Baba API listening on http://localhost:${port}`)
})
