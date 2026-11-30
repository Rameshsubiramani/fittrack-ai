export function GET() {
  return Response.json({ ok: true, ai: !!process.env.OPENAI_API_KEY })
}
