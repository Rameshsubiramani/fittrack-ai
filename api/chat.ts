// Vercel Serverless Function: POST /api/chat. Set OPENAI_API_KEY in Vercel → Project → Settings → Environment Variables.
import { chatWithOpenAI } from '../server/ai.ts'

export async function POST(req: Request) {
  const key = process.env.OPENAI_API_KEY || ''
  if (!key) return Response.json({ error: 'OPENAI_API_KEY not set' }, { status: 501 })
  try {
    const reply = await chatWithOpenAI(await req.json(), key, process.env.OPENAI_MODEL || 'gpt-4o-mini')
    return Response.json({ reply })
  } catch {
    return Response.json({ error: 'AI service unavailable' }, { status: 502 })
  }
}
