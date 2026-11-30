import { useState } from 'react'
import { ChevronRight, AlertTriangle } from 'lucide-react'
import { MUSCLES, type Exercise } from '../data/exercises'
import { Badge } from './ui'
import ExerciseAnim from './ExerciseAnim'
import { prescription } from '../lib/workout'
import type { Experience, GoalType } from '../lib/types'

const tone = { beginner: 'green', intermediate: 'blue', advanced: 'amber' } as const

export default function ExerciseCard({ e, goal, exp, warn, defaultOpen }: { e: Exercise; goal: GoalType; exp: Experience; warn?: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen)
  const rx = prescription(e, goal, exp)
  return (
    <div className="card !p-4" data-testid={`ex-${e.id}`}>
      <div className="flex gap-4">
        <ExerciseAnim pattern={e.pattern} muscle={e.muscle} size={112} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><h4 className="font-semibold">{e.name}</h4><Badge tone={tone[e.difficulty]}>{e.difficulty}</Badge>{e.compound && <Badge tone="zinc">compound</Badge>}</div>
          <div className="muted mt-1 text-xs">Targets: <b className="text-green-600 dark:text-green-400">{MUSCLES[e.muscle].name}</b>{e.secondary.length > 0 && <> · also {e.secondary.map((m) => MUSCLES[m].name).join(', ')}</>}</div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-zinc-100 p-1.5 dark:bg-zinc-950"><div className="muted">Sets</div><b>{rx.sets}</b></div>
            <div className="rounded-lg bg-zinc-100 p-1.5 dark:bg-zinc-950"><div className="muted">Reps</div><b>{rx.reps}</b></div>
            <div className="rounded-lg bg-zinc-100 p-1.5 dark:bg-zinc-950"><div className="muted">Rest</div><b>{rx.restSec}s</b></div>
          </div>
          <div className="muted mt-1.5 text-[11px]">Equipment: {e.equipment.join(' / ')}</div>
        </div>
      </div>
      {warn && <div className="mt-3 flex items-center gap-2 rounded-lg bg-amber-500/10 p-2 text-xs text-amber-700 dark:text-amber-300"><AlertTriangle className="h-3.5 w-3.5" />{warn}</div>}
      <button className="mt-3 flex w-full items-center justify-between text-sm font-medium text-blue-600 dark:text-blue-400" onClick={() => setOpen(!open)}>
        {open ? 'Hide' : 'Show'} instructions, mistakes & alternatives <ChevronRight className={`h-4 w-4 transition ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 grid gap-4 text-sm md:grid-cols-3 fade-in">
          <div><div className="label">How to do it</div><ol className="list-decimal space-y-1 pl-4">{e.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>
          <div><div className="label">Common mistakes</div><ul className="space-y-1">{e.mistakes.map((s) => <li key={s} className="flex gap-1.5"><span className="text-red-500">✕</span>{s}</li>)}</ul></div>
          <div><div className="label">Level alternatives</div><ul className="space-y-1.5">{(['beginner', 'intermediate', 'advanced'] as const).map((l) => <li key={l}><Badge tone={tone[l]}>{l}</Badge> <span className="ml-1">{e.alternatives[l]}</span></li>)}</ul></div>
        </div>
      )}
    </div>
  )
}
