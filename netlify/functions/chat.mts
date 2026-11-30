// Netlify Function: /api/chat and /api/health (see netlify.toml redirects). Set OPENAI_API_KEY in Netlify env vars.
import { chatWithOpenAI } from '../../server/ai.ts'

export default async (req: Request) => {
  const key = process.env.OPENAI_API_KEY || ''
  const url = new URL(req.url)
  if (url.pathname.endsWith('/health')) return Response.json({ ok: true, ai: !!key })
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  if (!key) return Response.json({ error: 'OPENAI_API_KEY not set' }, { status: 501 })
  try {
    const reply = await chatWithOpenAI(await req.json(), key, process.env.OPENAI_MODEL || 'gpt-4o-mini')
    return Response.json({ reply })
  } catch {
    return Response.json({ error: 'AI service unavailable' }, { status: 502 })
  }
}
