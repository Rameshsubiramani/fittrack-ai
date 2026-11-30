import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calculator, Save, Info } from 'lucide-react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceArea } from 'recharts'
import { useStore } from '../lib/store'
import { PageHeader, Field, Safety } from '../components/ui'
import Gauge from '../components/Gauge'
import { BMI_CATEGORIES, bmi, bmiCategory, healthyRange, todayISO } from '../lib/calc'

export default function BMIPage() {
  const { state, addBmi, setProfile } = useStore()
  const [h, setH] = useState(state.profile?.heightCm ?? 170)
  const [w, setW] = useState(state.profile?.weightKg ?? 70)
  const [saved, setSaved] = useState(false)
  const value = bmi(w, h)
  const cat = bmiCategory(value)
  const [lo, hi] = healthyRange(h)
  const valid = h >= 100 && h <= 250 && w >= 20 && w <= 300

  function save() {
    addBmi({ date: todayISO(), heightCm: h, weightKg: w, bmi: value })
    if (state.profile) setProfile({ ...state.profile, heightCm: h, weightKg: w })
    setSaved(true)
  }

  return (
    <div className="fade-in">
      <PageHeader title="BMI Calculator" subtitle="BMI = weight (kg) ÷ height (m)²" icon={<Calculator className="h-5 w-5" />} />
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="card space-y-4 lg:col-span-2">
          <Field label="Height (cm)"><input data-testid="bmi-height" className="input" type="number" value={h || ''} onChange={(e) => { setH(+e.target.value); setSaved(false) }} /></Field>
          <input type="range" min={120} max={220} value={h} onChange={(e) => { setH(+e.target.value); setSaved(false) }} className="w-full accent-green-500" />
          <Field label="Weight (kg)"><input data-testid="bmi-weight" className="input" type="number" step="0.1" value={w || ''} onChange={(e) => { setW(+e.target.value); setSaved(false) }} /></Field>
          <input type="range" min={30} max={180} step={0.5} value={w} onChange={(e) => { setW(+e.target.value); setSaved(false) }} className="w-full accent-blue-500" />
          <div className="rounded-xl bg-zinc-100 p-3 font-mono text-xs dark:bg-zinc-950">
            {w} ÷ ({(h / 100).toFixed(2)})² = {w} ÷ {((h / 100) ** 2).toFixed(4)} = <b>{value.toFixed(2)}</b>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" disabled={!valid} onClick={save} data-testid="bmi-save"><Save className="h-4 w-4" />{saved ? 'Saved to history' : 'Save to history'}</button>
            <Link to="/goals" className="btn-ghost">Next: choose goal →</Link>
          </div>
        </div>

        <div className="card flex flex-col items-center lg:col-span-3">
          <Gauge value={valid ? value : 0} />
          <div className="mt-2 text-center">
            <div className="text-5xl font-extrabold tabular-nums" style={{ color: cat.color }} data-testid="bmi-value">{valid ? value.toFixed(2) : '—'}</div>
            <div className="mt-1 text-lg font-semibold" data-testid="bmi-category">{valid ? cat.label : 'Enter valid height & weight'}</div>
            <p className="muted mx-auto mt-2 max-w-md text-sm">{cat.advice}</p>
          </div>
          <div className="mt-5 grid w-full gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-green-500/10 p-3 text-center"><div className="label">Healthy weight for {h} cm</div><div className="text-xl font-bold text-green-600 dark:text-green-400" data-testid="healthy-range">{lo} – {hi} kg</div></div>
            <div className="rounded-xl bg-blue-500/10 p-3 text-center"><div className="label">Difference to range</div><div className="text-xl font-bold text-blue-600 dark:text-blue-400">{w < lo ? `+${(lo - w).toFixed(1)} kg to reach` : w > hi ? `−${(w - hi).toFixed(1)} kg to reach` : 'In range ✓'}</div></div>
          </div>
          <table className="mt-5 w-full text-sm">
            <thead><tr className="muted text-left text-xs"><th className="py-1">WHO adult category</th><th>BMI (kg/m²)</th></tr></thead>
            <tbody>{BMI_CATEGORIES.map((c) => (
              <tr key={c.key} className={`border-t border-zinc-200 dark:border-zinc-800 ${c.key === cat.key && valid ? 'font-bold' : ''}`}>
                <td className="py-1.5"><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />{c.label}</td>
                <td>{c.min === 0 ? `< ${c.max}` : c.max === 100 ? `≥ ${c.min}` : `${c.min} – ${(c.max - 0.1).toFixed(1)}`}</td>
              </tr>))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-2"><Safety>
          <b>BMI is a screening tool, not a diagnosis.</b> It does not measure body fat directly and can over-estimate fat in muscular people and under-estimate it in older adults. It is not valid for children, teens, or pregnant women. For South Asian adults, health risks can begin at a lower BMI (≈23); waist circumference (risk above ~90 cm for men, ~80 cm for women) is a useful extra check. Talk to a doctor for a medical assessment.
        </Safety></div>
        <div className="card lg:col-span-3">
          <h3 className="mb-3 flex items-center gap-2 font-semibold"><Info className="h-4 w-4" />BMI history</h3>
          {state.bmiHistory.length < 1 ? <p className="muted text-sm">Save your BMI to start tracking it over time.</p> : (
            <div className="h-48"><ResponsiveContainer><LineChart data={state.bmiHistory.map((b) => ({ ...b, d: b.date.slice(5) }))}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <ReferenceArea y1={18.5} y2={24.9} fill="#22c55e" fillOpacity={0.08} />
              <XAxis dataKey="d" fontSize={11} /><YAxis domain={['dataMin - 1', 'dataMax + 1']} fontSize={11} width={32} />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Line type="monotone" dataKey="bmi" stroke="#22c55e" strokeWidth={3} dot />
            </LineChart></ResponsiveContainer></div>
          )}
        </div>
      </div>
    </div>
  )
}
