import { useEffect, useMemo, useState } from 'react'
import { ChartLine, Ruler, Camera, Trash2, Lock } from 'lucide-react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, BarChart, Bar, Legend } from 'recharts'
import { useStore } from '../lib/store'
import { PageHeader, NeedProfile, Stat } from '../components/ui'
import { bmi, nutritionTargets, challengeDay, todayISO } from '../lib/calc'
import { compressImage, deletePhoto, listPhotos, savePhoto, type Photo } from '../lib/photos'
import type { MeasureDay, MeasureKey } from '../lib/types'

const DAYS: MeasureDay[] = [1, 7, 14, 21, 30]
const MKEYS: MeasureKey[] = ['chest', 'waist', 'hips', 'shoulders', 'biceps', 'thighs', 'calves']
const DAY_COLORS = ['#a1a1aa', '#60a5fa', '#3b82f6', '#4ade80', '#16a34a']

function Chart({ title, data, k, color, target, unit, testid }: { title: string; data: Record<string, number | null>[]; k: string; color: string; target?: number; unit: string; testid?: string }) {
  const vals = data.map((d) => d[k]).filter((v): v is number => v != null)
  const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
  return (
    <div className="card !p-4" data-testid={testid}>
      <div className="flex items-baseline justify-between"><h3 className="text-sm font-semibold">{title}</h3><span className="muted text-xs">{vals.length ? `avg ${avg.toFixed(unit === 'kg' || unit === 'BMI' || unit === 'L' || unit === 'h' ? 1 : 0)} ${unit}` : 'no data'}</span></div>
      <div className="mt-2 h-44">
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
            <XAxis dataKey="day" fontSize={10} interval={4} tickFormatter={(d) => `D${d}`} />
            <YAxis fontSize={10} domain={['auto', 'auto']} />
            <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, background: 'rgba(24,24,27,.92)', border: 'none', color: '#fff' }} labelFormatter={(d) => `Day ${d}`} formatter={(v) => [`${v} ${unit}`, title]} />
            {target && <ReferenceLine y={target} stroke="#22c55e" strokeDasharray="4 4" label={{ value: 'target', fontSize: 10, fill: '#22c55e', position: 'insideTopRight' }} />}
            <Line type="monotone" dataKey={k} stroke={color} strokeWidth={2.5} dot={{ r: 2 }} connectNulls animationDuration={500} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function Inner() {
  const { state, setMeasurement } = useStore()
  const p = state.profile!
  const t = nutritionTargets(p, state.goal!.type, state.kcalOffset)
  const [tab, setTab] = useState<'charts' | 'body' | 'photos'>('charts')
  const data = useMemo(() => Array.from({ length: 30 }, (_, i) => {
    const l = state.logs[i + 1]
    return { day: i + 1, weight: l?.weightKg ?? null, bmi: l?.weightKg ? bmi(l.weightKg, p.heightCm) : null, calories: l?.calories ?? null, protein: l?.protein ?? null, water: l?.waterL ?? null, duration: l?.workoutMin ?? null, steps: l?.steps ?? null, sleep: l?.sleepH ?? null }
  }), [state.logs, p.heightCm])
  const logs = Object.values(state.logs)
  const w = logs.filter((l) => l.weightKg).sort((a, b) => a.day - b.day)
  const change = w.length > 1 ? +(w[w.length - 1].weightKg! - w[0].weightKg!).toFixed(1) : 0
  const workouts = logs.filter((l) => l.checks.workout).length
  const adherence = logs.length ? Math.round((logs.reduce((s, l) => s + Object.values(l.checks).filter(Boolean).length, 0) / (logs.length * 5)) * 100) : 0

  return (
    <div className="fade-in">
      <PageHeader title="Progress Reports" subtitle="Day 1 – 30 analytics, body measurements and private progress photos" icon={<ChartLine className="h-5 w-5" />} />
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Weight change" value={`${change > 0 ? '+' : ''}${change} kg`} sub={w.length ? `${w[0].weightKg} → ${w[w.length - 1].weightKg} kg` : 'log your weight'} />
        <Stat label="Workouts done" value={workouts} sub={`of ${challengeDay(state.challengeStart)} days so far`} accent="blue" />
        <Stat label="Adherence" value={`${adherence}%`} sub="checklist items hit" accent="green" />
        <Stat label="Days logged" value={logs.length} sub="out of 30" accent="zinc" />
      </div>
      <div className="mb-4 flex gap-2">
        {([['charts', 'Charts', ChartLine], ['body', 'Measurements', Ruler], ['photos', 'Photos', Camera]] as const).map(([k, l, I]) => (
          <button key={k} data-testid={`tab-${k}`} onClick={() => setTab(k)} className={tab === k ? 'chip-on !px-4 !py-2' : 'chip-off !px-4 !py-2'}><I className="h-3.5 w-3.5" />{l}</button>
        ))}
      </div>

      {tab === 'charts' && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Chart testid="chart-weight" title="Weight" data={data} k="weight" color="#22c55e" target={state.goal?.targetWeightKg} unit="kg" />
          <Chart title="BMI" data={data} k="bmi" color="#3b82f6" unit="BMI" />
          <Chart title="Calories" data={data} k="calories" color="#f59e0b" target={t.calories} unit="kcal" />
          <Chart title="Protein" data={data} k="protein" color="#22c55e" target={t.protein} unit="g" />
          <Chart title="Water" data={data} k="water" color="#3b82f6" target={t.waterL} unit="L" />
          <Chart title="Workout duration" data={data} k="duration" color="#a855f7" unit="min" />
          <Chart title="Steps" data={data} k="steps" color="#14b8a6" target={state.goal?.type === 'lose' ? 8000 : 7000} unit="steps" />
          <Chart title="Sleep" data={data} k="sleep" color="#6366f1" target={7.5} unit="h" />
          <div className="card !p-4">
            <h3 className="text-sm font-semibold">Daily checklist heatmap</h3>
            <div className="mt-3 grid grid-cols-10 gap-1">
              {Array.from({ length: 30 }, (_, i) => {
                const l = state.logs[i + 1]; const n = l ? Object.values(l.checks).filter(Boolean).length : 0
                return <div key={i} title={`Day ${i + 1}: ${n}/5`} className="grid aspect-square place-items-center rounded-md text-[9px] font-semibold" style={{ background: n ? `rgba(34,197,94,${0.15 + n * 0.17})` : 'rgba(161,161,170,.15)' }}>{i + 1}</div>
              })}
            </div>
            <p className="muted mt-2 text-xs">Darker = more daily goals completed.</p>
          </div>
        </div>
      )}
      {tab === 'body' && <Measurements onSave={setMeasurement} />}
      {tab === 'photos' && <Photos />}
    </div>
  )
}

function Measurements({ onSave }: { onSave: (d: MeasureDay, m: Record<string, number>) => void }) {
  const { state } = useStore()
  const [day, setDay] = useState<MeasureDay>(DAYS.find((d) => !state.measurements[d]) ?? 30)
  const cur = state.measurements[day] ?? {}
  const base = state.measurements[1]
  const chart = MKEYS.map((k) => ({ name: k[0].toUpperCase() + k.slice(1), ...Object.fromEntries(DAYS.map((d) => [`Day ${d}`, state.measurements[d]?.[k] ?? null])) }))
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="card">
        <h3 className="font-semibold">Log measurements (cm)</h3>
        <div className="mt-3 flex gap-1.5">{DAYS.map((d) => <button key={d} data-testid={`mday-${d}`} onClick={() => setDay(d)} className={day === d ? 'chip-on' : 'chip-off'}>Day {d}{state.measurements[d] ? ' ✓' : ''}</button>)}</div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {MKEYS.map((k) => (
            <label key={k}><span className="label">{k}</span>
              <input data-testid={`m-${k}`} className="input" type="number" step="0.5" value={cur[k] ?? ''} onChange={(e) => onSave(day, { ...cur, [k]: e.target.value === '' ? undefined : +e.target.value } as Record<string, number>)} /></label>
          ))}
        </div>
        <p className="muted mt-3 text-xs">Measure in the morning, before eating, relaxed, with a soft tape at the widest point (waist at the navel). Saved automatically.</p>
      </div>
      <div className="card lg:col-span-2">
        <h3 className="font-semibold">Comparison: Days 1 · 7 · 14 · 21 · 30</h3>
        <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[520px] text-sm" data-testid="measure-table">
          <thead><tr className="muted text-left text-xs"><th className="py-1.5">Part</th>{DAYS.map((d) => <th key={d}>Day {d}</th>)}<th>Change</th></tr></thead>
          <tbody>{MKEYS.map((k) => {
            const vals = DAYS.map((d) => state.measurements[d]?.[k])
            const last = [...vals].reverse().find((v) => v != null)
            const diff = base?.[k] != null && last != null ? +(last - base[k]!).toFixed(1) : null
            return (
              <tr key={k} className="border-t border-zinc-200 capitalize dark:border-zinc-800"><td className="py-2 font-medium">{k}</td>{vals.map((v, i) => <td key={i}>{v ?? '—'}</td>)}
                <td className={diff == null ? 'muted' : diff < 0 ? 'font-semibold text-green-600 dark:text-green-400' : diff > 0 ? 'font-semibold text-blue-600 dark:text-blue-400' : ''}>{diff == null ? '—' : `${diff > 0 ? '+' : ''}${diff} cm`}</td></tr>
            )
          })}</tbody></table></div>
        <div className="mt-4 h-64"><ResponsiveContainer><BarChart data={chart} margin={{ left: -15 }}>
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} /><XAxis dataKey="name" fontSize={10} /><YAxis fontSize={10} domain={[0, 'auto']} />
          <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Legend wrapperStyle={{ fontSize: 11 }} />
          {DAYS.map((d, i) => <Bar key={d} dataKey={`Day ${d}`} fill={DAY_COLORS[i]} radius={[4, 4, 0, 0]} />)}
        </BarChart></ResponsiveContainer></div>
        <p className="muted mt-2 text-xs">For fat loss, a shrinking waist with stable chest/arms is a great sign. For muscle gain, look for chest, arm and thigh increases with a stable waist.</p>
      </div>
    </div>
  )
}

function Photos() {
  const { state } = useStore()
  const [photos, setPhotos] = useState<Photo[]>([])
  const [day, setDay] = useState<number>(challengeDay(state.challengeStart))
  const [busy, setBusy] = useState(false)
  const refresh = () => listPhotos().then(setPhotos).catch(() => setPhotos([]))
  useEffect(() => { refresh() }, [])
  async function upload(files: FileList | null) {
    if (!files?.length) return
    setBusy(true)
    for (const f of Array.from(files)) {
      const dataUrl = await compressImage(f)
      await savePhoto({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, day, date: todayISO(), dataUrl })
    }
    setBusy(false); refresh()
  }
  const first = photos[0], last = photos[photos.length - 1]
  return (
    <div className="space-y-5">
      <div className="card">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 font-semibold"><Lock className="h-4 w-4 text-green-500" />Private progress photos</h3>
            <p className="muted text-sm">Photos are compressed and stored only in this browser (IndexedDB). They are never uploaded or shared.</p>
          </div>
          <div className="flex items-end gap-2">
            <label><span className="label">Challenge day</span><input type="number" min={1} max={30} className="input !w-24" value={day} onChange={(e) => setDay(Math.min(30, Math.max(1, +e.target.value)))} /></label>
            <label className="btn-primary cursor-pointer"><Camera className="h-4 w-4" />{busy ? 'Saving…' : 'Add photo'}<input data-testid="photo-input" type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} /></label>
          </div>
        </div>
      </div>
      {photos.length >= 2 && (
        <div className="card"><h3 className="font-semibold">Before / latest</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">{[first, last].map((ph, i) => <figure key={ph.id}><img src={ph.dataUrl} alt={`Day ${ph.day}`} className="aspect-[3/4] w-full rounded-xl object-cover" /><figcaption className="muted mt-1 text-center text-xs">{i ? 'Latest' : 'First'} · Day {ph.day}</figcaption></figure>)}</div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" data-testid="photo-grid">
        {photos.map((ph) => (
          <figure key={ph.id} className="group relative overflow-hidden rounded-xl">
            <img src={ph.dataUrl} alt={`Progress day ${ph.day}`} className="aspect-[3/4] w-full object-cover" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-xs text-white">Day {ph.day} · {ph.date}</figcaption>
            <button aria-label="Delete photo" className="absolute right-2 top-2 rounded-lg bg-black/60 p-1.5 text-white" onClick={async () => { if (confirm('Delete this photo?')) { await deletePhoto(ph.id); refresh() } }}><Trash2 className="h-3.5 w-3.5" /></button>
          </figure>
        ))}
        {!photos.length && <div className="card muted col-span-full text-center text-sm">No photos yet. Take one on Day 1 and every 7 days in the same light and pose.</div>}
      </div>
    </div>
  )
}

export default function ProgressPage() { return <NeedProfile needGoal><Inner /></NeedProfile> }
