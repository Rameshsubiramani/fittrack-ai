import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, Send, Trash2, Sparkles, User } from 'lucide-react'
import { useStore } from '../lib/store'
import { PageHeader, Badge } from '../components/ui'
import { askCoach } from '../lib/coach'
import type { ChatMsg, CoachAction } from '../lib/types'

const SUGGEST = ["What's my workout today?", 'What should I eat today?', 'How much protein do I need?', 'Best exercises for chest', "I'm always hungry", 'Knee pain during squats', "My weight isn't changing", 'Is creatine safe?']

function md(text: string): ReactNode {
  return text.split('\n').map((line, i) => (
    <p key={i} className={line.startsWith('•') ? 'pl-2' : ''}>
      {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => part.startsWith('**') ? <b key={j}>{part.slice(2, -2)}</b> : part)}
    </p>
  ))
}

export default function Assistant() {
  const { state, setChat, setKcalOffset, setProfile } = useStore()
  const nav = useNavigate()
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [ai, setAi] = useState<'checking' | 'openai' | 'coach'>('checking')
  const [applied, setApplied] = useState<string[]>([])
  const end = useRef<HTMLDivElement>(null)
  const msgs = state.chat

  useEffect(() => {
    fetch('./api/health').then((r) => (r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : null)).then((j) => setAi(j?.ai ? 'openai' : 'coach')).catch(() => setAi('coach'))
  }, [])
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs.length, busy])

  async function send(text: string) {
    const q = text.trim(); if (!q || busy) return
    const history: ChatMsg[] = [...msgs, { role: 'user', content: q }]
    setChat(history); setInput(''); setBusy(true)
    const reply = await askCoach(history, state)
    setChat([...history, reply]); setBusy(false)
    if (reply.source === 'openai') setAi('openai')
  }

  function run(a: CoachAction, key: string) {
    if (a.type === 'nav') return nav(a.to)
    if (a.type === 'muscle') return nav(`/body?m=${a.value}`)
    if (a.type === 'kcal') setKcalOffset(state.kcalOffset + a.delta)
    if (a.type === 'injury' && state.profile) setProfile({ ...state.profile, injuries: [state.profile.injuries, a.value].filter(Boolean).join(', ') })
    setApplied((x) => [...x, key])
  }

  return (
    <div className="fade-in flex h-[calc(100dvh-13rem)] min-h-[520px] flex-col lg:h-[calc(100dvh-8rem)]">
      <PageHeader title="AI Fitness Assistant" subtitle="Answers use your profile, goal, focus muscles, diet and logs." icon={<Bot className="h-5 w-5" />}
        right={<div className="flex items-center gap-2">
          <Badge tone={ai === 'openai' ? 'green' : 'blue'}>{ai === 'checking' ? 'Checking AI…' : ai === 'openai' ? 'OpenAI connected' : 'Built-in coach (no API key)'}</Badge>
          {msgs.length > 0 && <button className="btn-ghost !px-3 !py-1.5" onClick={() => setChat([])} aria-label="Clear chat"><Trash2 className="h-4 w-4" /></button>}
        </div>} />
      <div className="card flex min-h-0 flex-1 flex-col !p-0">
        <div className="flex-1 space-y-4 overflow-y-auto p-4" data-testid="chat-log">
          {msgs.length === 0 && (
            <div className="py-6 text-center">
              <Sparkles className="mx-auto h-9 w-9 text-green-500" />
              <h3 className="mt-2 font-semibold">Ask me anything about training, food or recovery</h3>
              <p className="muted text-sm">{state.profile ? `I know your goal (${state.goal?.type ?? 'not set'}), targets and progress.` : 'Create a profile for personalised answers.'}</p>
            </div>
          )}
          {msgs.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${m.role === 'user' ? 'bg-blue-500 text-white' : 'bg-gradient-to-br from-green-500 to-blue-500 text-white'}`}>{m.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}</div>
              <div className={`max-w-[85%] space-y-1 rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === 'user' ? 'bg-blue-500 text-white' : 'bg-zinc-100 dark:bg-zinc-800/80'}`} data-testid={m.role === 'assistant' ? 'bot-msg' : undefined}>
                {md(m.content)}
                {m.actions && <div className="flex flex-wrap gap-2 pt-2">{m.actions.map((a, j) => { const key = `${i}-${j}`; const done = applied.includes(key); return (
                  <button key={key} disabled={done} onClick={() => run(a, key)} className="rounded-full border border-green-500/60 px-3 py-1 text-xs font-semibold text-green-700 hover:bg-green-500/10 disabled:opacity-60 dark:text-green-300">{done ? '✓ Applied' : a.label}</button>) })}</div>}
                {m.role === 'assistant' && <div className="pt-1 text-[10px] opacity-50">{m.source === 'openai' ? 'OpenAI' : 'FitTrack coach'}</div>}
              </div>
            </div>
          ))}
          {busy && <div className="muted flex items-center gap-2 text-sm"><Bot className="h-4 w-4 animate-pulse" />Thinking…</div>}
          <div ref={end} />
        </div>
        <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
          <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">{SUGGEST.map((s) => <button key={s} onClick={() => send(s)} className="chip-off shrink-0">{s}</button>)}</div>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(input) }}>
            <input data-testid="chat-input" className="input" placeholder="Ask your coach…" value={input} onChange={(e) => setInput(e.target.value)} />
            <button className="btn-primary !px-4" disabled={busy || !input.trim()} aria-label="Send" data-testid="chat-send"><Send className="h-4 w-4" /></button>
          </form>
          {state.kcalOffset !== 0 && <p className="muted mt-2 text-xs">Active calorie adjustment from coach: {state.kcalOffset > 0 ? '+' : ''}{state.kcalOffset} kcal · <button className="underline" onClick={() => setKcalOffset(0)}>reset</button></p>}
        </div>
      </div>
    </div>
  )
}
