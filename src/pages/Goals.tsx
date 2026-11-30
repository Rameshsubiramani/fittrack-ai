import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Target, TrendingUp, TrendingDown, Activity, Check, AlertTriangle } from 'lucide-react'
import { useStore } from '../lib/store'
import { PageHeader, Field, NeedProfile, Safety, Stat } from '../components/ui'
import { bmi, bmiCategory, checkGoal, nutritionTargets, todayISO } from '../lib/calc'
import type { GoalType } from '../lib/types'

const OPTIONS: { id: GoalType; title: string; desc: string; icon: typeof Target }[] = [
  { id: 'gain', title: 'Gain weight & build muscle', desc: 'Lean bulk: ~10% calorie surplus + progressive strength training.', icon: TrendingUp },
  { id: 'lose', title: 'Lose weight & reduce body fat', desc: 'Moderate ~18% deficit, high protein, strength + cardio to keep muscle.', icon: TrendingDown },
  { id: 'maintain', title: 'Maintain weight & improve fitness', desc: 'Eat at maintenance, get stronger, fitter and leaner over time.', icon: Activity },
]

function Inner() {
  const { state, setGoal, setProfile } = useStore()
  const p = state.profile!
  const nav = useNavigate()
  const b = bmi(p.weightKg, p.heightCm)
  const suggested: GoalType = b < 18.5 ? 'gain' : b >= 25 ? 'lose' : 'maintain'
  const [type, setType] = useState<GoalType>(state.goal?.type ?? suggested)
  const [target, setTarget] = useState(state.goal?.targetWeightKg ?? p.targetWeightKg)
  const [weeks, setWeeks] = useState(state.goal?.timelineWeeks ?? 12)
  const [saved, setSaved] = useState(false)
  const check = checkGoal(p, { type, targetWeightKg: target, timelineWeeks: weeks })
  const t = nutritionTargets(p, type, state.kcalOffset)

  function save() {
    setGoal({ type, targetWeightKg: target, timelineWeeks: weeks, setOn: todayISO() })
    setProfile({ ...p, targetWeightKg: target })
    setSaved(true)
  }

  return (
    <div className="fade-in">
      <PageHeader title="Fitness Goal" subtitle={`Your BMI is ${b.toFixed(2)} (${bmiCategory(b).label}). Suggested goal: ${OPTIONS.find((o) => o.id === suggested)!.title.toLowerCase()}.`} icon={<Target className="h-5 w-5" />} />
      <div className="grid gap-4 md:grid-cols-3">
        {OPTIONS.map((o) => (
          <button key={o.id} data-testid={`goal-${o.id}`} onClick={() => { setType(o.id); setSaved(false); if (o.id === 'maintain') setTarget(p.weightKg) }}
            className={`card text-left transition hover:-translate-y-0.5 ${type === o.id ? '!border-green-500 ring-2 ring-green-500/30' : ''}`}>
            <div className="flex items-center justify-between">
              <o.icon className={`h-7 w-7 ${type === o.id ? 'text-green-500' : 'text-blue-500'}`} />
              {type === o.id && <Check className="h-5 w-5 text-green-500" />}
            </div>
            <div className="mt-3 font-semibold">{o.title}</div>
            <p className="muted mt-1 text-sm">{o.desc}</p>
            {o.id === suggested && <span className="mt-2 inline-block text-[11px] font-semibold text-blue-600 dark:text-blue-400">Suggested from your BMI</span>}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="card space-y-4">
          <Field label="Current weight"><div className="text-lg font-semibold">{p.weightKg} kg</div></Field>
          <Field label="Target weight (kg)"><input data-testid="goal-target" className="input" type="number" step="0.5" value={target || ''} onChange={(e) => { setTarget(+e.target.value); setSaved(false) }} /></Field>
          <Field label={`Preferred timeline: ${weeks} weeks`}><input type="range" min={4} max={52} value={weeks} onChange={(e) => { setWeeks(+e.target.value); setSaved(false) }} className="w-full accent-green-500" /></Field>
          <div className={`flex gap-2 rounded-xl p-3 text-sm ${check.ok ? 'bg-green-500/10 text-green-700 dark:text-green-300' : 'bg-amber-500/10 text-amber-800 dark:text-amber-200'}`}>
            {check.ok ? <Check className="h-4 w-4 shrink-0" /> : <AlertTriangle className="h-4 w-4 shrink-0" />}<span data-testid="goal-check">{check.message}</span>
          </div>
          {!check.ok && type !== 'maintain' && check.realisticWeeks !== weeks && check.realisticWeeks < 200 && (
            <button className="btn-ghost w-full" onClick={() => setWeeks(Math.min(52, check.realisticWeeks))}>Use realistic timeline ({Math.min(52, check.realisticWeeks)} weeks)</button>
          )}
          <button className="btn-primary w-full" onClick={save} data-testid="save-goal">{saved ? <><Check className="h-4 w-4" />Goal saved</> : 'Save goal & generate plans'}</button>
          {saved && <div className="grid grid-cols-2 gap-2"><button className="btn-ghost" onClick={() => nav('/workout')}>Workout plan</button><button className="btn-ghost" onClick={() => nav('/diet')}>Diet plan</button></div>}
        </div>

        <div className="space-y-5 lg:col-span-2">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="BMR" value={t.bmr} sub="kcal · Mifflin–St Jeor" accent="zinc" />
            <Stat label="TDEE" value={t.tdee} sub="kcal · maintenance" accent="blue" />
            <Stat label="Daily target" value={<span data-testid="kcal-target">{t.calories}</span>} sub={`kcal (${t.adjustmentPct > 0 ? '+' : ''}${t.adjustmentPct}%)`} />
            <Stat label="Protein" value={`${t.protein} g`} sub={`${t.proteinPerKg} g/kg`} accent="blue" />
          </div>
          <div className="card">
            <h3 className="font-semibold">Daily macro targets</h3>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
              {[['Protein', `${t.protein} g`, `${Math.round((t.protein * 4 / t.calories) * 100)}%`], ['Carbs', `${t.carbs} g`, `${Math.round((t.carbs * 4 / t.calories) * 100)}%`], ['Fat', `${t.fat} g`, '25%'], ['Fibre', `${t.fibre} g`, '14 g/1000 kcal'], ['Water', `${t.waterL} L`, '35 ml/kg']].map(([a, b, c]) => (
                <div key={a} className="rounded-xl bg-zinc-100 p-3 dark:bg-zinc-950"><div className="label">{a}</div><div className="text-lg font-bold">{b}</div><div className="muted text-xs">{c}</div></div>
              ))}
            </div>
            {t.notes.length > 0 && <ul className="muted mt-3 space-y-1 text-xs">{t.notes.map((n) => <li key={n}>• {n}</li>)}</ul>}
            <p className="muted mt-3 text-xs">BMR = 10 × weight + 6.25 × height − 5 × age {p.gender === 'male' ? '+ 5' : '− 161'} = {t.bmr} kcal. Multiplied by your activity factor gives TDEE. Expected change: {type === 'maintain' ? 'stable weight' : `${Math.abs(check.weeklyChange)} kg/week`}.</p>
          </div>
          <Safety>Healthy rates: fat loss 0.25–1% of body weight per week; muscle gain 0.25–0.5 kg per week for beginners (less when experienced). Extreme diets and promises of rapid transformation are unsafe and do not last. If you have diabetes, thyroid, heart, kidney conditions or are on medication, consult your doctor before changing your diet.</Safety>
        </div>
      </div>
    </div>
  )
}

export default function Goals() { return <NeedProfile><Inner /></NeedProfile> }
