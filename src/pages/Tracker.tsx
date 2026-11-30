import { useState } from 'react'
import { SquareCheck, ChevronLeft, ChevronRight, CheckCircle2, Circle, CloudCheck } from 'lucide-react'
import { useStore, emptyChecks } from '../lib/store'
import { PageHeader, NeedProfile, Progress } from '../components/ui'
import { challengeDay, nutritionTargets, addDays, bmi } from '../lib/calc'
import type { DayChecks, DayLog } from '../lib/types'

const CHECKS: { k: keyof DayChecks; label: string; hint: (t: ReturnType<typeof nutritionTargets>) => string }[] = [
  { k: 'workout', label: 'Workout completed', hint: () => 'Or rest/active-recovery done as planned' },
  { k: 'diet', label: 'Diet followed', hint: (t) => `Stayed close to ${t.calories} kcal` },
  { k: 'protein', label: 'Protein target achieved', hint: (t) => `${t.protein} g or more` },
  { k: 'water', label: 'Water target achieved', hint: (t) => `${t.waterL} L or more` },
  { k: 'sleep', label: 'Sleep target achieved', hint: () => '7–9 hours' },
]

const FIELDS: { k: keyof DayLog; label: string; step: number; unit: string }[] = [
  { k: 'weightKg', label: 'Weight', step: 0.1, unit: 'kg' }, { k: 'calories', label: 'Calories eaten', step: 10, unit: 'kcal' },
  { k: 'protein', label: 'Protein', step: 1, unit: 'g' }, { k: 'waterL', label: 'Water', step: 0.1, unit: 'L' },
  { k: 'workoutMin', label: 'Workout duration', step: 5, unit: 'min' }, { k: 'steps', label: 'Steps', step: 100, unit: 'steps' },
  { k: 'sleepH', label: 'Sleep', step: 0.25, unit: 'hours' },
]

function Inner() {
  const { state, updateLog, savedAt, setProfile } = useStore()
  const p = state.profile!
  const t = nutritionTargets(p, state.goal!.type, state.kcalOffset)
  const today = challengeDay(state.challengeStart)
  const [day, setDay] = useState(today)
  const log: DayLog = state.logs[day] ?? { day, checks: emptyChecks() }
  const done = Object.values(log.checks).filter(Boolean).length
  const date = state.challengeStart ? addDays(state.challengeStart, day - 1) : undefined
  const streak = (() => { let s = 0; for (let d = today; d >= 1; d--) { const l = state.logs[d]; if (l && Object.values(l.checks).filter(Boolean).length >= 3) s++; else if (d !== today) break } return s })()

  function setField(k: keyof DayLog, v: string) {
    const n = v === '' ? undefined : Number(v)
    updateLog(day, { [k]: n } as Partial<DayLog>)
    if (k === 'weightKg' && n && n > 30 && day === today) setProfile({ ...p, weightKg: n })
  }

  return (
    <div className="fade-in">
      <PageHeader title="Daily Tracker" subtitle="Everything saves automatically as you type." icon={<SquareCheck className="h-5 w-5" />}
        right={<span className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400" data-testid="autosave"><CloudCheck className="h-4 w-4" />Saved {savedAt ? new Date(savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : ''}</span>} />

      <div className="card mb-5 flex items-center justify-between !p-3">
        <button className="btn-ghost !px-3" aria-label="Previous day" disabled={day <= 1} onClick={() => setDay(day - 1)}><ChevronLeft className="h-4 w-4" /></button>
        <div className="text-center">
          <div className="text-lg font-bold" data-testid="tracker-day">Day {day} of 30</div>
          <div className="muted text-xs">{date ? new Date(date + 'T00:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' }) : ''}{day === today ? ' · Today' : ''}</div>
        </div>
        <button className="btn-ghost !px-3" aria-label="Next day" disabled={day >= 30} onClick={() => setDay(day + 1)}><ChevronRight className="h-4 w-4" /></button>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Daily checklist</h3><span className="text-sm font-semibold">{done}/5</span></div>
          <div className="mt-2"><Progress value={done} max={5} /></div>
          <div className="mt-4 space-y-2">
            {CHECKS.map((c) => {
              const on = log.checks[c.k]
              return (
                <button key={c.k} data-testid={`check-${c.k}`} onClick={() => updateLog(day, { checks: { ...log.checks, [c.k]: !on } })}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${on ? 'border-green-500 bg-green-500/10' : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800'}`}>
                  {on ? <CheckCircle2 className="h-6 w-6 text-green-500" /> : <Circle className="h-6 w-6 text-zinc-400" />}
                  <div><div className="font-medium">{c.label}</div><div className="muted text-xs">{c.hint(t)}</div></div>
                </button>
              )
            })}
          </div>
          <div className="mt-4 rounded-xl bg-zinc-100 p-3 text-sm dark:bg-zinc-950">🔥 Current streak: <b>{streak} day{streak === 1 ? '' : 's'}</b> with 3+ goals hit</div>
        </div>

        <div className="card">
          <h3 className="font-semibold">Today's numbers</h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {FIELDS.map((f) => (
              <label key={f.k} className="block">
                <span className="label">{f.label} ({f.unit})</span>
                <input data-testid={`field-${f.k}`} className="input" type="number" inputMode="decimal" step={f.step} value={(log[f.k] as number | undefined) ?? ''} onChange={(e) => setField(f.k, e.target.value)} />
              </label>
            ))}
            <div className="rounded-xl bg-green-500/10 p-3"><div className="label">BMI from weight</div><div className="text-xl font-bold text-green-600 dark:text-green-400">{log.weightKg ? bmi(log.weightKg, p.heightCm).toFixed(2) : '—'}</div></div>
          </div>
          <label className="mt-3 block"><span className="label">Notes</span><textarea className="input min-h-20" value={log.notes ?? ''} onChange={(e) => updateLog(day, { notes: e.target.value })} placeholder="Energy, soreness, what went well…" /></label>
          <p className="muted mt-2 text-xs">Targets: {t.calories} kcal · {t.protein} g protein · {t.waterL} L water · 7–9 h sleep.</p>
        </div>
      </div>
    </div>
  )
}

export default function Tracker() { return <NeedProfile needGoal><Inner /></NeedProfile> }
