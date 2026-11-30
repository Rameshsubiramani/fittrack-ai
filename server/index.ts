// FitTrack AI server: serves the built app (dist/) and a secure /api/chat proxy to OpenAI.
// Usage: OPENAI_API_KEY=sk-... npm run server   (or put the key in a .env file)
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chatWithOpenAI } from './ai.ts'

try { process.loadEnvFile?.('.env') } catch { /* no .env file – fine */ }

const app = express()
const PORT = Number(process.env.PORT || 8787)
const KEY = process.env.OPENAI_API_KEY || ''
const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini'
app.use(express.json({ limit: '64kb' }))

// tiny in-memory rate limit: 30 requests / minute / IP
const hits = new Map<string, number[]>()
app.use('/api/chat', (req, res, next) => {
  const ip = req.ip || 'x'
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < 60_000)
  list.push(now); hits.set(ip, list)
  if (list.length > 30) return res.status(429).json({ error: 'Too many requests' })
  next()
})

app.get('/api/health', (_req, res) => res.json({ ok: true, ai: !!KEY, model: KEY ? MODEL : null }))

app.post('/api/chat', async (req, res) => {
  if (!KEY) return res.status(501).json({ error: 'OPENAI_API_KEY not set – the app uses its built-in coach.' })
  try {
    const reply = await chatWithOpenAI(req.body, KEY, MODEL)
    res.json({ reply })
  } catch (e) {
    console.error(e)
    res.status(502).json({ error: 'AI service unavailable' })
  }
})

// Serve the production build if present
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
app.use(express.static(dist))
app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')))

app.listen(PORT, () => console.log(`FitTrack AI server on http://localhost:${PORT} (OpenAI: ${KEY ? 'enabled' : 'not configured – built-in coach'})`))
