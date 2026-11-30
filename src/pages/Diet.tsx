import { useMemo, useState } from 'react'
import { Salad, Shuffle, Clock, Printer, Leaf, Drumstick, Egg } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { useStore } from '../lib/store'
import { PageHeader, NeedProfile, Badge, Safety, Progress } from '../components/ui'
import { nutritionTargets } from '../lib/calc'
import { fmt, planDay } from '../lib/diet'
import type { SlotId } from '../data/foods'
import { WEEKDAYS } from '../lib/workout'

function Inner() {
  const { state } = useStore()
  const p = state.profile!
  const t = nutritionTargets(p, state.goal!.type, state.kcalOffset)
  const [day, setDay] = useState((new Date().getDay() + 6) % 7)
  const [offsets, setOffsets] = useState<Partial<Record<SlotId, number>>>({})
  const plan = useMemo(() => planDay(day, t.calories, t.protein, p.diet, p.allergies, offsets), [day, t.calories, t.protein, p.diet, p.allergies, offsets])
  const tot = fmt(plan.total)
  const pie = [{ name: 'Protein', value: tot.p * 4, c: '#22c55e' }, { name: 'Carbs', value: tot.c * 4, c: '#3b82f6' }, { name: 'Fat', value: tot.f * 9, c: '#a1a1aa' }]
  const DietIcon = p.diet === 'veg' ? Leaf : p.diet === 'eggetarian' ? Egg : Drumstick

  return (
    <div className="fade-in">
      <PageHeader title="Indian Diet Planner" subtitle="7 meals a day with quantities, macros and timings – scaled to your calorie target." icon={<Salad className="h-5 w-5" />}
        right={<button className="btn-ghost no-print" onClick={() => window.print()}><Printer className="h-4 w-4" />Print</button>} />

      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {WEEKDAYS.map((d, i) => <button key={d} data-testid={`diet-day-${i}`} onClick={() => { setDay(i); setOffsets({}) }} className={day === i ? 'chip-on !px-4 !py-2' : 'chip-off !px-4 !py-2'}>{d.slice(0, 3)}</button>)}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {plan.meals.map((m) => {
            const mt = fmt(m.total)
            return (
              <div key={m.slot} className="card !p-4" data-testid={`meal-${m.slot}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-green-500/15 text-green-600 dark:text-green-400"><Clock className="h-4 w-4" /></div>
                    <div><div className="muted text-xs">{m.time} · {m.label}</div><div className="font-semibold">{m.name}</div></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="green">{mt.kcal} kcal</Badge><Badge tone="blue">{mt.p} g protein</Badge>
                    <button aria-label={`Swap ${m.label}`} title="Swap this meal" className="rounded-lg p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => setOffsets((o) => ({ ...o, [m.slot]: (o[m.slot] ?? 0) + 1 }))}><Shuffle className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[460px] text-xs">
                  <thead><tr className="muted text-left"><th className="py-1 font-medium">Food</th><th className="font-medium">Quantity</th><th className="font-medium">kcal</th><th className="font-medium">Protein</th><th className="font-medium">Carbs</th><th className="font-medium">Fat</th><th className="font-medium">Fibre</th></tr></thead>
                  <tbody>{m.items.map((it, j) => { const x = fmt(it.macro); return (
                    <tr key={it.food.id + j} className="border-t border-zinc-200 dark:border-zinc-800"><td className="py-1.5 font-medium">{it.food.name}</td><td>{it.display}</td><td>{x.kcal}</td><td>{x.p} g</td><td>{x.c} g</td><td>{x.f} g</td><td>{x.fi} g</td></tr>) })}
                  </tbody></table></div>
              </div>
            )
          })}
          {plan.boost && <p className="rounded-xl bg-blue-500/10 p-3 text-sm text-blue-700 dark:text-blue-300">{plan.boost}</p>}
        </div>

        <div className="space-y-5">
          <div className="card">
            <div className="flex items-center justify-between"><h3 className="font-semibold">Daily totals vs target</h3><Badge tone="zinc"><DietIcon className="mr-1 h-3 w-3" />{p.diet}</Badge></div>
            <div className="mt-3 space-y-3 text-sm" data-testid="diet-totals">
              {([['Calories', tot.kcal, t.calories, 'kcal'], ['Protein', tot.p, t.protein, 'g'], ['Carbs', tot.c, t.carbs, 'g'], ['Fat', tot.f, t.fat, 'g'], ['Fibre', tot.fi, t.fibre, 'g']] as const).map(([l, v, g, u]) => (
                <div key={l}><div className="flex justify-between"><span>{l}</span><span className="font-semibold">{v} / {g} {u}</span></div><Progress value={v} max={g} /></div>
              ))}
            </div>
            <div className="mt-4 h-44"><ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} paddingAngle={3}>{pie.map((x) => <Cell key={x.name} fill={x.c} />)}</Pie><Tooltip formatter={(v) => `${v} kcal`} /></PieChart></ResponsiveContainer></div>
            <div className="flex justify-center gap-3 text-xs">{pie.map((x) => <span key={x.name} className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: x.c }} />{x.name} {Math.round((x.value / (tot.kcal || 1)) * 100)}%</span>)}</div>
          </div>
          <div className="card text-sm">
            <h3 className="font-semibold">Your preferences</h3>
            <p className="muted mt-1">Diet: <b>{p.diet === 'veg' ? 'Vegetarian' : p.diet === 'eggetarian' ? 'Eggetarian' : 'Non-vegetarian'}</b>. Excluded allergens: <b>{p.allergies.length ? p.allergies.join(', ') : 'none'}</b>. Change these on your Profile.</p>
            <ul className="mt-3 space-y-1 text-xs">
              <li>• Cook with 2–3 tsp oil per meal; measure ghee and oil – they add up fast.</li>
              <li>• Drink {t.waterL} L+ water daily; buttermilk and coconut water count.</li>
              <li>• Swap rice ⇄ chapati ⇄ millet freely at equal portions.</li>
              <li>• Pre-workout 45–90 min before training; post-workout within 2 hours.</li>
            </ul>
          </div>
          <Safety>Values are estimates based on Indian food composition tables (IFCT/NIN) and home-style recipes. People with diabetes, kidney disease, PCOS/thyroid conditions or pregnancy should get a plan from a registered dietitian.</Safety>
        </div>
      </div>
    </div>
  )
}

export default function Diet() { return <NeedProfile needGoal><Inner /></NeedProfile> }
