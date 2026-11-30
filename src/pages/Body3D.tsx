import { Suspense, lazy, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PersonStanding, RotateCcw, Plus, Check, MousePointerClick } from 'lucide-react'
import { useStore } from '../lib/store'
import { PageHeader, Badge } from '../components/ui'
import { MUSCLES, MUSCLE_IDS, byMuscle, hasEquipment } from '../data/exercises'
import { parseInjuries } from '../lib/workout'
import ExerciseCard from '../components/ExerciseCard'
import type { MuscleId } from '../lib/types'

const BodyModel = lazy(() => import('../components/BodyModel'))

export default function Body3D() {
  const { state, toggleMuscle } = useStore()
  const [params, setParams] = useSearchParams()
  const initial = params.get('m') as MuscleId | null
  const [selected, setSelected] = useState<MuscleId | null>(initial && MUSCLES[initial] ? initial : 'chest')
  const [hovered, setHovered] = useState<MuscleId | null>(null)
  const [view, setView] = useState<'front' | 'back'>(initial && MUSCLES[initial]?.side === 'back' ? 'back' : 'front')
  const [showAll, setShowAll] = useState(false)
  const p = state.profile
  const goal = state.goal?.type ?? 'maintain'
  const exp = p?.experience ?? 'beginner'
  const injuries = parseInjuries(p?.injuries ?? '')

  const select = (m: MuscleId) => {
    setSelected(m); setParams({ m }, { replace: true })
    if (MUSCLES[m].side !== 'both' && MUSCLES[m].side !== view) setView(MUSCLES[m].side as 'front' | 'back')
  }
  const list = selected ? byMuscle(selected).filter((e) => showAll || !p || hasEquipment(e, p.equipment)) : []
  const hiddenCount = selected && p ? byMuscle(selected).length - byMuscle(selected).filter((e) => hasEquipment(e, p.equipment)).length : 0
  const isFocus = selected ? state.selectedMuscles.includes(selected) : false

  return (
    <div className="fade-in">
      <PageHeader title="3D Body Model" subtitle="Drag to rotate · pinch/scroll to zoom · tap a muscle to see exercises" icon={<PersonStanding className="h-5 w-5" />} />
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="card relative !p-0 overflow-hidden">
            <div className="absolute left-3 top-3 z-10 flex gap-1 rounded-xl bg-white/80 p-1 backdrop-blur dark:bg-zinc-900/80">
              {(['front', 'back'] as const).map((v) => (
                <button key={v} data-testid={`view-${v}`} onClick={() => setView(v)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${view === v ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white' : 'text-zinc-600 dark:text-zinc-300'}`}>{v} view</button>
              ))}
            </div>
            <button className="absolute right-3 top-3 z-10 rounded-lg bg-white/80 p-2 backdrop-blur dark:bg-zinc-900/80" aria-label="Rotate to opposite side" onClick={() => setView(view === 'front' ? 'back' : 'front')}><RotateCcw className="h-4 w-4" /></button>
            <div className="h-[460px] w-full bg-gradient-to-b from-zinc-100 to-zinc-200 dark:from-zinc-900 dark:to-black md:h-[560px]" data-testid="body-canvas">
              <Suspense fallback={<div className="muted grid h-full place-items-center text-sm">Loading 3D model…</div>}>
                <BodyModel selected={selected} focus={state.selectedMuscles} onSelect={select} view={view} hovered={hovered} onHover={setHovered} />
              </Suspense>
            </div>
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-xl bg-white/85 px-3 py-2 text-xs backdrop-blur dark:bg-zinc-900/85">
              <span className="flex items-center gap-1.5"><MousePointerClick className="h-3.5 w-3.5" />{hovered ? MUSCLES[hovered].name : selected ? `Selected: ${MUSCLES[selected].name}` : 'Tap a muscle'}</span>
              <span className="flex items-center gap-2"><i className="inline-block h-2.5 w-2.5 rounded-full bg-green-500" />selected <i className="inline-block h-2.5 w-2.5 rounded-full bg-[#e0a458]" />focus</span>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {MUSCLE_IDS.map((m) => (
              <button key={m} data-testid={`chip-${m}`} onClick={() => select(m)} className={selected === m ? 'chip-on' : 'chip-off'}>{MUSCLES[m].name}{state.selectedMuscles.includes(m) && ' ★'}</button>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-3">
          {selected && (
            <div className="card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold" data-testid="muscle-title">{MUSCLES[selected].name}</h2>
                  <p className="muted text-sm">{MUSCLES[selected].desc}</p>
                </div>
                <button className={isFocus ? 'btn-ghost' : 'btn-primary'} onClick={() => toggleMuscle(selected)} data-testid="toggle-focus">
                  {isFocus ? <><Check className="h-4 w-4" />In my focus list</> : <><Plus className="h-4 w-4" />Add to workout focus</>}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <Badge tone="blue">Prescription for: {goal} · {exp}</Badge>
                {p && hiddenCount > 0 && <button className="text-blue-600 underline dark:text-blue-400" onClick={() => setShowAll(!showAll)}>{showAll ? 'Only my equipment' : `Show ${hiddenCount} more (other equipment)`}</button>}
                {!p && <span className="muted">Create a profile to filter by your equipment.</span>}
              </div>
            </div>
          )}
          {list.map((e, i) => (
            <ExerciseCard key={e.id} e={e} goal={goal} exp={exp} defaultOpen={i === 0}
              warn={e.stress?.some((j) => injuries.includes(j)) ? `Loads your ${e.stress.filter((j) => injuries.includes(j)).join('/')} – use the beginner alternative or skip if painful.` : undefined} />
          ))}
          {selected && list.length === 0 && <div className="card muted text-sm">No exercises match your equipment – tap "Show more" above.</div>}
        </div>
      </div>
    </div>
  )
}
