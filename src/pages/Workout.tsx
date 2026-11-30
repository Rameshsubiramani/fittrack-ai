import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Dumbbell, Flame, Snowflake, Timer, TrendingUp, Printer, Info } from 'lucide-react'
import { useStore } from '../lib/store'
import { PageHeader, NeedProfile, Badge, Safety } from '../components/ui'
import { buildWeekPlan } from '../lib/workout'
import { MUSCLES, MUSCLE_IDS } from '../data/exercises'

function Inner() {
  const { state, toggleMuscle } = useStore()
  const p = state.profile!
  const goal = state.goal!.type
  const def = p.experience === 'beginner' ? 3 : p.experience === 'intermediate' ? 4 : 5
  const [days, setDays] = useState(def)
  const plan = useMemo(() => buildWeekPlan(p, goal, state.selectedMuscles, 0, days), [p, goal, state.selectedMuscles, days])
  const [open, setOpen] = useState(0)

  return (
    <div className="fade-in">
      <PageHeader title="Workout Planner" subtitle={`${plan.split} · ${goal} · ${p.experience} · ${p.workoutMinutes} min/session`} icon={<Dumbbell className="h-5 w-5" />}
        right={<button className="btn-ghost no-print" onClick={() => window.print()}><Printer className="h-4 w-4" />Print</button>} />

      <div className="card mb-5 grid gap-4 md:grid-cols-3">
        <div>
          <span className="label">Training days per week</span>
          <div className="flex gap-2">{[3, 4, 5].map((d) => <button key={d} data-testid={`days-${d}`} onClick={() => setDays(d)} className={days === d ? 'chip-on !px-4 !py-2' : 'chip-off !px-4 !py-2'}>{d} days</button>)}</div>
          <p className="muted mt-1 text-xs">Recommended for {p.experience}s: {def} days.</p>
        </div>
        <div className="md:col-span-2">
          <span className="label">Focus muscles (extra volume) – also selectable on the <Link className="text-blue-500 underline" to="/body">3D model</Link></span>
          <div className="flex flex-wrap gap-1.5">{MUSCLE_IDS.map((m) => <button key={m} onClick={() => toggleMuscle(m)} className={state.selectedMuscles.includes(m) ? 'chip-on' : 'chip-off'}>{MUSCLES[m].name}</button>)}</div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {plan.sessions.map((s, i) => (
            <div key={s.day} className={`card !p-0 overflow-hidden ${s.kind !== 'strength' ? 'opacity-90' : ''}`} data-testid={`session-${i}`}>
              <button className="flex w-full items-center justify-between gap-3 p-4 text-left" onClick={() => setOpen(open === i ? -1 : i)}>
                <div className="flex items-center gap-3">
                  <div className={`grid h-10 w-10 place-items-center rounded-xl text-xs font-bold ${s.kind === 'strength' ? 'bg-gradient-to-br from-green-500 to-blue-500 text-white' : s.kind === 'active' ? 'bg-blue-500/15 text-blue-600 dark:text-blue-300' : 'bg-zinc-200 text-zinc-500 dark:bg-zinc-800'}`}>{s.day.slice(0, 3)}</div>
                  <div>
                    <div className="font-semibold">{s.title}</div>
                    <div className="muted text-xs">{s.kind === 'strength' ? s.focus.map((m) => MUSCLES[m].name).join(' · ') : s.kind === 'active' ? 'Walk + mobility' : 'Recovery'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">{s.durationMin > 0 && <Badge tone="blue"><Timer className="mr-1 h-3 w-3" />{s.durationMin} min</Badge>}</div>
              </button>
              {open === i && (
                <div className="border-t border-zinc-200 p-4 text-sm dark:border-zinc-800 fade-in">
                  {s.warmup.length > 0 && <div className="mb-3"><div className="label flex items-center gap-1"><Flame className="h-3.5 w-3.5 text-amber-500" />Warm-up (8 min)</div><ul className="space-y-0.5">{s.warmup.map((w) => <li key={w}>• {w}</li>)}</ul></div>}
                  {s.exercises.length > 0 && (
                    <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-sm">
                      <thead><tr className="muted text-left text-xs"><th className="py-1.5">#</th><th>Exercise</th><th>Muscle</th><th>Sets × Reps</th><th>Rest</th></tr></thead>
                      <tbody>{s.exercises.map((e, j) => (
                        <tr key={e.id + j} className="border-t border-zinc-200 dark:border-zinc-800">
                          <td className="py-2 pr-2 text-zinc-400">{j + 1}</td>
                          <td><Link to={`/body?m=${e.muscle}`} className="font-medium hover:text-green-600">{e.name}</Link>{e.focus && <span className="ml-1 text-amber-500" title="Focus muscle">★</span>}</td>
                          <td className="muted">{MUSCLES[e.muscle].name}</td><td className="font-semibold">{e.sets} × {e.reps}</td><td className="muted">{e.restSec}s</td>
                        </tr>))}
                      </tbody></table></div>
                  )}
                  {s.cardio && <div className="mt-3 rounded-lg bg-blue-500/10 p-2.5 text-blue-700 dark:text-blue-300"><b>{s.kind === 'strength' ? 'Cardio finisher: ' : 'Activity: '}</b>{s.cardio}</div>}
                  {s.cooldown.length > 0 && <div className="mt-3"><div className="label flex items-center gap-1"><Snowflake className="h-3.5 w-3.5 text-blue-500" />{s.kind === 'strength' ? 'Cool-down (5 min)' : 'Recovery'}</div><ul className="space-y-0.5">{s.cooldown.map((w) => <li key={w}>• {w}</li>)}</ul></div>}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="space-y-5">
          <div className="card">
            <h3 className="flex items-center gap-2 font-semibold"><TrendingUp className="h-4 w-4 text-green-500" />Progressive overload</h3>
            <ol className="mt-2 space-y-2 text-sm">{plan.progression.map((x) => <li key={x}>{x}</li>)}</ol>
          </div>
          <div className="card">
            <h3 className="flex items-center gap-2 font-semibold"><Info className="h-4 w-4 text-blue-500" />Plan checks</h3>
            <ul className="mt-2 space-y-1.5 text-sm">{plan.notes.map((x) => <li key={x}>• {x}</li>)}</ul>
            <p className="muted mt-3 text-xs">Training days: {plan.daysPerWeek}/week. Rest days are placed between hard sessions so each muscle gets ≥48 h recovery.</p>
          </div>
          <Safety>Use a weight you can lift with good form, leaving 1–3 reps in reserve. Stop if you feel chest pain, dizziness, or sharp joint pain. Build up gradually – strength and muscle take months, not days.</Safety>
        </div>
      </div>
    </div>
  )
}

export default function Workout() { return <NeedProfile needGoal><Inner /></NeedProfile> }
