import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Flame, Beef, Droplets, Footprints, Moon, Timer, Check, HeartPulse } from 'lucide-react'
import { useStore } from '../lib/store'
import { PageHeader, NeedProfile, Badge, Stat } from '../components/ui'
import { buildChallenge } from '../lib/challenge'
import { challengeDay } from '../lib/calc'
import { MUSCLES } from '../data/exercises'
import { fmt } from '../lib/diet'

function Inner() {
  const { state, updateLog, setChallengeStart } = useStore()
  const p = state.profile!
  const days = useMemo(() => buildChallenge(p, state.goal!, state.selectedMuscles, state.challengeStart, state.kcalOffset), [p, state.goal, state.selectedMuscles, state.challengeStart, state.kcalOffset])
  const today = challengeDay(state.challengeStart)
  const [sel, setSel] = useState(today)
  const d = days[sel - 1]
  const log = state.logs[sel]
  const done = !!log?.checks.workout

  return (
    <div className="fade-in">
      <PageHeader title="30-Day Fitness Challenge" subtitle="Progressive plan: foundation → build → progress → peak → test" icon={<CalendarDays className="h-5 w-5" />}
        right={<label className="flex items-center gap-2 text-sm"><span className="muted">Start date</span><input type="date" className="input !w-auto !py-1.5" value={state.challengeStart ?? ''} onChange={(e) => e.target.value && setChallengeStart(e.target.value)} /></label>} />

      <div className="card mb-5 !p-3">
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
          {days.map((x) => {
            const l = state.logs[x.day]
            const status = l?.checks.workout ? 'done' : x.day < today ? 'missed' : 'todo'
            return (
              <button key={x.day} data-testid={`cday-${x.day}`} onClick={() => setSel(x.day)}
                className={`relative rounded-xl border p-1.5 text-center text-xs transition ${sel === x.day ? 'border-green-500 ring-2 ring-green-500/30' : 'border-zinc-200 dark:border-zinc-800'} ${status === 'done' ? 'bg-green-500/15' : x.session.kind === 'rest' ? 'bg-zinc-100 dark:bg-zinc-900' : x.session.kind === 'active' ? 'bg-blue-500/10' : ''}`}>
                <div className="font-bold">{x.day}</div>
                <div className="muted truncate text-[9px]">{x.session.kind === 'rest' ? 'Rest' : x.session.kind === 'active' ? 'Active' : x.session.title.replace('Full Body', 'FB')}</div>
                {status === 'done' && <Check className="absolute right-0.5 top-0.5 h-3 w-3 text-green-500" />}
                {x.day === today && <span className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-blue-500" />}
              </button>
            )
          })}
        </div>
        <div className="muted mt-2 flex flex-wrap gap-3 px-1 text-[11px]"><span>🟩 completed</span><span>🟦 active recovery</span><span>⬜ rest</span><span>• blue dot = today</span></div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <div className="card" data-testid="challenge-detail">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="muted text-xs">Week {d.week} · {d.phase}{d.date ? ` · ${new Date(d.date + 'T00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}` : ''}</div>
                <h2 className="text-xl font-bold">Day {d.day}: {d.session.title}</h2>
                {d.session.focus.length > 0 && <div className="muted text-sm">Target muscles: {d.session.focus.map((m) => MUSCLES[m].name).join(', ')}</div>}
              </div>
              <button className={done ? 'btn-ghost' : 'btn-primary'} data-testid="mark-done" onClick={() => updateLog(sel, { checks: { ...(log?.checks ?? { workout: false, diet: false, protein: false, water: false, sleep: false }), workout: !done }, workoutMin: !done ? d.session.durationMin : log?.workoutMin })}>
                <Check className="h-4 w-4" />{done ? 'Completed ✓' : d.session.kind === 'rest' ? 'Mark rest done' : 'Mark workout done'}
              </button>
            </div>
            {d.milestone && <p className="mt-3 rounded-xl bg-blue-500/10 p-3 text-sm text-blue-700 dark:text-blue-300">{d.milestone}</p>}
            {d.session.warmup.length > 0 && <p className="muted mt-3 text-sm"><b>Warm-up:</b> {d.session.warmup.join(' · ')}</p>}
            {d.session.exercises.length > 0 && (
              <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[420px] text-sm">
                <thead><tr className="muted text-left text-xs"><th className="py-1.5">Exercise</th><th>Target</th><th>Sets</th><th>Reps</th><th>Rest</th></tr></thead>
                <tbody>{d.session.exercises.map((e, i) => (
                  <tr key={e.id + i} className="border-t border-zinc-200 dark:border-zinc-800"><td className="py-2 font-medium"><Link to={`/body?m=${e.muscle}`} className="hover:text-green-600">{e.name}</Link></td><td className="muted">{MUSCLES[e.muscle].name}</td><td>{e.sets}</td><td className="font-semibold">{e.reps}</td><td className="muted">{e.restSec}s</td></tr>
                ))}</tbody></table></div>
            )}
            {d.session.cardio && <p className="mt-3 text-sm"><b>{d.session.kind === 'strength' ? 'Cardio: ' : 'Activity: '}</b>{d.session.cardio}</p>}
            {d.session.cooldown.length > 0 && <p className="muted mt-2 text-sm"><b>Cool-down:</b> {d.session.cooldown.join(' · ')}</p>}
          </div>

          <div className="card">
            <div className="flex items-center justify-between"><h3 className="font-semibold">Meal plan – Day {d.day}</h3><span className="muted text-sm">{fmt(d.diet.total).kcal} kcal · {fmt(d.diet.total).p} g protein</span></div>
            <ul className="mt-3 divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
              {d.diet.meals.map((m) => (
                <li key={m.slot} className="flex flex-wrap justify-between gap-2 py-2"><span><span className="muted mr-2 text-xs">{m.time}</span><b>{m.label}:</b> {m.items.map((i) => `${i.display} ${i.food.name}`).join(', ')}</span><span className="muted text-xs">{fmt(m.total).kcal} kcal</span></li>
              ))}
            </ul>
            <Link to="/diet" className="btn-ghost mt-3">Open full diet planner →</Link>
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Duration" value={d.session.durationMin ? `${d.session.durationMin} min` : '—'} icon={<Timer className="h-4 w-4" />} accent="blue" />
            <Stat label="Calories" value={d.calories} sub="kcal target" icon={<Flame className="h-4 w-4" />} accent="amber" />
            <Stat label="Protein" value={`${d.protein} g`} icon={<Beef className="h-4 w-4" />} accent="green" />
            <Stat label="Water" value={`${d.waterL} L`} icon={<Droplets className="h-4 w-4" />} accent="blue" />
            <Stat label="Steps" value={d.steps.toLocaleString()} icon={<Footprints className="h-4 w-4" />} accent="green" />
            <Stat label="Sleep" value={d.sleep} icon={<Moon className="h-4 w-4" />} accent="zinc" />
          </div>
          <div className="card">
            <h3 className="flex items-center gap-2 font-semibold"><HeartPulse className="h-4 w-4 text-green-500" />Recovery</h3>
            <ul className="mt-2 space-y-1 text-sm">{d.recovery.map((r) => <li key={r}>• {r}</li>)}</ul>
          </div>
          <div className="card text-sm">
            <h3 className="font-semibold">How difficulty increases</h3>
            <ul className="muted mt-2 space-y-1"><li><Badge tone="green">Wk 1</Badge> fewer sets, learn form</li><li><Badge tone="green">Wk 2</Badge> +2 reps per set</li><li><Badge tone="blue">Wk 3</Badge> add load / longer holds</li><li><Badge tone="blue">Wk 4</Badge> extra set on compounds</li><li><Badge tone="amber">Day 29–30</Badge> re-test & review</li></ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Challenge() { return <NeedProfile needGoal><Inner /></NeedProfile> }
