import { Link } from 'react-router-dom'
import { Flame, Beef, Droplets, Scale, Dumbbell, CalendarDays, Sparkles, PersonStanding, Salad, Bot, ChartLine, Calculator, Check } from 'lucide-react'
import { useStore } from '../lib/store'
import { Stat, Safety, Progress, Badge } from '../components/ui'
import { bmi, bmiCategory, challengeDay, nutritionTargets } from '../lib/calc'
import { buildChallenge } from '../lib/challenge'
import { fmt } from '../lib/diet'

export default function Home() {
  const { state, loadDemo } = useStore()
  const p = state.profile
  if (!p) {
    return (
      <div className="fade-in">
        <section className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-gradient-to-br from-zinc-950 via-zinc-900 to-black p-8 text-white dark:border-zinc-800 md:p-12">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-green-500/30 blur-3xl" />
          <div className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-blue-500/30 blur-3xl" />
          <div className="relative max-w-2xl">
            <Badge tone="green">Your personal AI fitness coach</Badge>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight md:text-5xl">Train smarter with <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">FitTrack AI</span></h1>
            <p className="mt-4 text-zinc-300">Accurate BMI, an interactive 3D muscle map, personalised workouts, Indian veg & non-veg diet plans, a 30-day challenge and daily progress tracking – all in one place.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/profile" className="btn-primary" data-testid="cta-start">Create my profile</Link>
              <button onClick={loadDemo} className="btn border border-white/20 bg-white/10 text-white hover:bg-white/20" data-testid="cta-demo"><Sparkles className="h-4 w-4" />Explore with demo data</button>
            </div>
          </div>
        </section>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/bmi', icon: Calculator, t: 'BMI & healthy range', d: 'WHO categories, gauge & history' },
            { to: '/body', icon: PersonStanding, t: '3D muscle explorer', d: 'Tap a muscle → exercises' },
            { to: '/diet', icon: Salad, t: 'Indian diet planner', d: 'Idli, dal, chicken, paneer & more' },
            { to: '/assistant', icon: Bot, t: 'AI fitness assistant', d: 'Answers using your data' },
          ].map((f) => (
            <Link key={f.to} to={f.to} className="card transition hover:-translate-y-0.5 hover:border-green-500/50"><f.icon className="h-6 w-6 text-green-500" /><div className="mt-3 font-semibold">{f.t}</div><div className="muted text-sm">{f.d}</div></Link>
          ))}
        </div>
        <div className="mt-6"><Safety>FitTrack AI gives general fitness guidance and is not a medical service. Results vary; safe progress is gradual.</Safety></div>
      </div>
    )
  }

  const goal = state.goal
  const b = bmi(p.weightKg, p.heightCm)
  const cat = bmiCategory(b)
  const t = nutritionTargets(p, goal?.type ?? 'maintain', state.kcalOffset)
  const day = challengeDay(state.challengeStart)
  const today = goal ? buildChallenge(p, goal, state.selectedMuscles, state.challengeStart, state.kcalOffset)[day - 1] : null
  const log = state.logs[day]
  const checks = log?.checks ?? { workout: false, diet: false, protein: false, water: false, sleep: false }
  const doneCount = Object.values(checks).filter(Boolean).length
  const completedDays = Object.values(state.logs).filter((l) => l.checks.workout).length
  const weights = Object.values(state.logs).filter((l) => l.weightKg).sort((a, b) => a.day - b.day)
  const change = weights.length >= 2 ? +(weights[weights.length - 1].weightKg! - weights[0].weightKg!).toFixed(1) : 0

  return (
    <div className="fade-in space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-950 via-zinc-900 to-black p-6 text-white md:p-8">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-green-500/25 blur-3xl" />
        <div className="absolute -bottom-20 right-40 h-56 w-56 rounded-full bg-blue-500/25 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-sm text-zinc-400">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight" data-testid="greeting">Hi {p.name.split(' ')[0]} 👋</h1>
            <p className="mt-1 text-zinc-300">{goal ? <>Day <b className="text-green-400">{day}</b> of 30 · {today?.phase}</> : 'Set your fitness goal to unlock your plans.'}</p>
          </div>
          {goal ? <Link to="/tracker" className="btn-primary">Log today</Link> : <Link to="/goals" className="btn-primary">Choose goal</Link>}
        </div>
        {goal && <div className="relative mt-5"><Progress value={day} max={30} /><div className="mt-1 text-xs text-zinc-400">{completedDays} plan days completed</div></div>}
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="BMI" value={b.toFixed(2)} sub={cat.label} icon={<Scale className="h-4 w-4" />} accent="green" />
        <Stat label="Calories" value={t.calories} sub={`kcal/day · ${goal?.type ?? 'maintain'}`} icon={<Flame className="h-4 w-4" />} accent="amber" />
        <Stat label="Protein" value={`${t.protein} g`} sub={`${t.proteinPerKg} g/kg body weight`} icon={<Beef className="h-4 w-4" />} accent="blue" />
        <Stat label="Weight change" value={`${change > 0 ? '+' : ''}${change} kg`} sub={`Target ${goal?.targetWeightKg ?? p.targetWeightKg} kg`} icon={<Droplets className="h-4 w-4" />} accent="zinc" />
      </div>

      {today && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="card lg:col-span-2">
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-semibold"><Dumbbell className="h-4 w-4 text-green-500" />Today: {today.session.title}</h2><Badge tone="blue">{today.session.durationMin ? `${today.session.durationMin} min` : 'Recovery'}</Badge></div>
            {today.session.exercises.length ? (
              <ul className="mt-3 divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
                {today.session.exercises.map((e) => <li key={e.id + e.name} className="flex justify-between py-2"><span>{e.name}</span><span className="muted">{e.sets} × {e.reps}</span></li>)}
              </ul>
            ) : (
              <div className="mt-3 text-sm">{today.session.cardio && <p className="font-medium">{today.session.cardio}</p>}<ul className="muted mt-2 space-y-1">{today.recovery.map((r) => <li key={r}>• {r}</li>)}</ul></div>
            )}
            {today.milestone && <p className="mt-3 rounded-xl bg-blue-500/10 p-3 text-sm text-blue-700 dark:text-blue-300">{today.milestone}</p>}
            <Link to="/challenge" className="btn-ghost mt-4">Full day plan →</Link>
          </div>
          <div className="card">
            <h2 className="flex items-center gap-2 font-semibold"><Check className="h-4 w-4 text-green-500" />Today's checklist</h2>
            <div className="mt-3 text-3xl font-bold">{doneCount}/5</div>
            <Progress value={doneCount} max={5} />
            <ul className="mt-3 space-y-1.5 text-sm">
              {([['workout', 'Workout'], ['diet', 'Diet followed'], ['protein', `Protein ${t.protein} g`], ['water', `Water ${today.waterL} L`], ['sleep', 'Sleep 7–9 h']] as const).map(([k, l]) => (
                <li key={k} className={checks[k] ? 'text-green-600 dark:text-green-400' : 'muted'}>{checks[k] ? '✓' : '○'} {l}</li>
              ))}
            </ul>
            <Link to="/tracker" className="btn-ghost mt-4 w-full">Update tracker</Link>
          </div>
        </div>
      )}

      {today && (
        <div className="card">
          <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-semibold"><Salad className="h-4 w-4 text-green-500" />Today's meals</h2><span className="muted text-sm">{fmt(today.diet.total).kcal} kcal · {fmt(today.diet.total).p} g protein</span></div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {today.diet.meals.map((m) => <div key={m.slot} className="rounded-xl bg-zinc-100 p-3 text-sm dark:bg-zinc-950"><div className="muted text-xs">{m.time} · {m.label}</div><div className="font-medium">{m.name}</div></div>)}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[{ to: '/body', i: PersonStanding, l: '3D Body' }, { to: '/workout', i: Dumbbell, l: 'Workout plan' }, { to: '/progress', i: ChartLine, l: 'Progress' }, { to: '/assistant', i: Bot, l: 'Ask AI coach' }, { to: '/challenge', i: CalendarDays, l: '30-day plan' }].slice(0, 4).map((x) => (
          <Link key={x.to} to={x.to} className="card flex items-center gap-3 !p-4 transition hover:border-green-500/50"><x.i className="h-5 w-5 text-blue-500" /><span className="text-sm font-medium">{x.l}</span></Link>
        ))}
      </div>
    </div>
  )
}
