// Shared, server-side only. The OpenAI key is read from the environment and never sent to the browser.
export interface ChatBody { messages?: { role: string; content: string }[]; context?: string }

const SYSTEM = `You are FitTrack AI, a friendly, evidence-based fitness and nutrition coach for Indian users.
Rules:
- Personalise every answer using the USER CONTEXT (profile, goal, targets, plan, logs). Use their numbers.
- Prefer Indian foods (idli, dosa, dal, rice, chapati, paneer, eggs, chicken, fish, curd, buttermilk, sprouts, millets) and respect veg/egg/non-veg preference and allergies.
- Safe guidance only: no crash diets (deficit ≤ ~20%), no promises of rapid muscle gain or weight loss, no steroids or fat burners.
- Training: progressive overload, 48 h between hard sessions for the same muscle, warm-up and cool-down, rest days.
- For pain, injury, medical conditions, pregnancy or medication, recommend seeing a doctor/physiotherapist. BMI is a screening tool, not a diagnosis.
- Be concise (under ~180 words), practical, and use short bullet points with "•". Use **bold** sparingly.`

export async function chatWithOpenAI(body: ChatBody, apiKey: string, model = 'gpt-4o-mini'): Promise<string> {
  const messages = (body.messages ?? [])
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
  const r = await fetch(`${(process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0.5,
      max_tokens: 500,
      messages: [{ role: 'system', content: SYSTEM }, { role: 'system', content: `USER CONTEXT:\n${String(body.context ?? '').slice(0, 4000)}` }, ...messages],
    }),
  })
  if (!r.ok) throw new Error(`OpenAI error ${r.status}: ${(await r.text()).slice(0, 200)}`)
  const j = (await r.json()) as { choices?: { message?: { content?: string } }[] }
  return j.choices?.[0]?.message?.content?.trim() || ''
}
