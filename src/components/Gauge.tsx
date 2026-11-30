import { BMI_CATEGORIES } from '../lib/calc'

const MIN = 15, MAX = 40
const ang = (v: number) => Math.PI * (1 - (Math.min(MAX, Math.max(MIN, v)) - MIN) / (MAX - MIN))
const pt = (a: number, r: number) => [100 + r * Math.cos(a), 100 - r * Math.sin(a)]

function arc(a0: number, a1: number, r: number) {
  const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r)
  return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`
}

export default function Gauge({ value }: { value: number }) {
  const a = ang(value || MIN)
  const [nx, ny] = pt(a, 70)
  return (
    <svg viewBox="0 0 200 118" className="w-full max-w-sm" role="img" aria-label={`BMI gauge showing ${value}`}>
      {BMI_CATEGORIES.map((c) => {
        const lo = Math.max(MIN, c.min), hi = Math.min(MAX, c.max)
        if (hi <= lo) return null
        return <path key={c.key} d={arc(ang(lo), ang(hi) + 0.004, 82)} stroke={c.color} strokeWidth="16" fill="none" />
      })}
      {[18.5, 25, 30, 35].map((t) => { const [x, y] = pt(ang(t), 100); return <text key={t} x={x} y={y + 3} fontSize="7" textAnchor="middle" className="fill-zinc-500">{t}</text> })}
      <line x1="100" y1="100" x2={nx} y2={ny} strokeWidth="4" strokeLinecap="round" className="stroke-zinc-900 dark:stroke-white" style={{ transition: 'all .6s cubic-bezier(.3,1.4,.5,1)' }} />
      <circle cx="100" cy="100" r="7" className="fill-zinc-900 dark:fill-white" />
      <text x="100" y="117" fontSize="8" textAnchor="middle" className="fill-zinc-500">BMI scale 15 – 40</text>
    </svg>
  )
}
