import { EXERCISES, LEVEL_ORDER, MUSCLES, hasEquipment, type Exercise, type Joint } from '../data/exercises'
import type { Experience, GoalType, MuscleId, Profile } from './types'

export interface PlannedExercise {
  id: string; name: string; muscle: MuscleId; sets: number; reps: string; restSec: number; compound: boolean; focus?: boolean
}
export interface Session {
  day: string; title: string; kind: 'strength' | 'active' | 'rest'; focus: MuscleId[]
  warmup: string[]; exercises: PlannedExercise[]; cardio?: string; cooldown: string[]; durationMin: number
}
export interface WeekPlan { split: string; daysPerWeek: number; sessions: Session[]; progression: string[]; notes: string[]; injuries: Joint[] }

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const TEMPLATES: Record<string, MuscleId[]> = {
  'Full Body A': ['quadriceps', 'chest', 'back', 'shoulders', 'hamstrings', 'abs', 'biceps', 'calves'],
  'Full Body B': ['glutes', 'lats', 'chest', 'shoulders', 'triceps', 'obliques', 'forearms', 'calves'],
  Upper: ['chest', 'lats', 'shoulders', 'back', 'biceps', 'triceps', 'forearms', 'abs'],
  Lower: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'abs', 'obliques'],
  Push: ['chest', 'shoulders', 'triceps', 'chest', 'shoulders', 'abs'],
  Pull: ['lats', 'back', 'biceps', 'shoulders', 'forearms', 'obliques'],
  Legs: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'abs'],
}

const STRETCH: Record<MuscleId, string> = {
  chest: 'Doorway chest stretch – 30 s each side', shoulders: 'Cross-body shoulder stretch – 30 s each', biceps: 'Wall biceps stretch – 30 s each',
  triceps: 'Overhead triceps stretch – 30 s each', forearms: 'Wrist flexor/extensor stretch – 20 s each', abs: 'Cobra stretch – 30 s',
  obliques: 'Standing side bend – 20 s each side', back: "Child's pose – 45 s", lats: 'Overhead lat stretch on a wall – 30 s each',
  glutes: 'Figure-4 glute stretch – 30 s each', quadriceps: 'Standing quad stretch – 30 s each', hamstrings: 'Seated hamstring stretch – 30 s each', calves: 'Wall calf stretch – 30 s each',
}

export function parseInjuries(text: string): Joint[] {
  const t = (text || '').toLowerCase()
  const out: Joint[] = []
  if (/knee|acl|meniscus/.test(t)) out.push('knee')
  if (/back|spine|disc|lumbar|sciatica/.test(t)) out.push('back')
  if (/shoulder|rotator/.test(t)) out.push('shoulder')
  if (/wrist|carpal/.test(t)) out.push('wrist')
  return out
}

const TIMED = new Set(['plank', 'grip'])

export function prescription(e: Exercise, goal: GoalType, exp: Experience, weekFactor = 0): { sets: number; reps: string; restSec: number } {
  const timed = TIMED.has(e.pattern) || e.id === 'jump-rope'
  let sets = 3
  let reps = '10–12'
  let rest = 60
  if (goal === 'gain') {
    if (e.compound) { sets = exp === 'beginner' ? 3 : 4; reps = exp === 'beginner' ? '8–12' : '6–10'; rest = exp === 'beginner' ? 90 : 120 }
    else { sets = 3; reps = '10–15'; rest = 60 }
  } else if (goal === 'lose') {
    if (e.compound) { sets = 3; reps = '10–12'; rest = 75 } else { sets = 3; reps = '12–15'; rest = 45 }
  } else {
    if (e.compound) { sets = 3; reps = '8–12'; rest = 90 } else { sets = 3; reps = '12'; rest = 60 }
  }
  if (timed) {
    const base = exp === 'beginner' ? 20 : exp === 'intermediate' ? 30 : 45
    reps = `${base + weekFactor * 10}–${base + 15 + weekFactor * 10} s`
    if (e.id === 'farmer') reps = `${20 + weekFactor * 10} m walk`
  }
  sets = Math.max(2, sets + (weekFactor >= 2 && e.compound ? 1 : 0) - (weekFactor < 0 ? 1 : 0))
  return { sets, reps, restSec: rest }
}

function levelIdx(x: Experience) { return LEVEL_ORDER.indexOf(x) }

export function pickExercise(m: MuscleId, p: Profile, injuries: Joint[], used: Set<string>, preferCompound: boolean, exclude: string[] = [], preferIsolation = false): Exercise | null {
  const lvl = levelIdx(p.experience)
  let candidates = EXERCISES.filter((e) => e.muscle === m && hasEquipment(e, p.equipment) && !used.has(e.id))
  const filtered = candidates.filter((e) => !exclude.includes(e.pattern))
  if (filtered.length) candidates = filtered
  else if (exclude.length) return null
  if (!candidates.length) return null
  const score = (e: Exercise) => {
    let s = 0
    if (levelIdx(e.difficulty) <= lvl) s += 10; else s -= 8 * (levelIdx(e.difficulty) - lvl)
    if (e.stress?.some((j) => injuries.includes(j))) s -= 30
    if (preferCompound && e.compound) s += 4
    if (preferIsolation && !e.compound) s += 5
    if (m === 'back' && e.pattern === 'hinge') s -= 6 // rows first; hinges live on leg days
    if (!e.equipment.includes('bodyweight')) s += 2 // prefer loaded options when equipment is available
    s += levelIdx(e.difficulty) === lvl ? 2 : 0
    return s
  }
  return [...candidates].sort((a, b) => score(b) - score(a))[0]
}

function splitFor(exp: Experience, days?: number): { name: string; week: (string | null)[] } {
  const d = days ?? (exp === 'beginner' ? 3 : exp === 'intermediate' ? 4 : 5)
  if (d <= 3) return { name: '3-day Full Body (A/B)', week: ['Full Body A', null, 'Full Body B', null, 'Full Body A', 'active', null] }
  if (d === 4) return { name: '4-day Upper / Lower', week: ['Upper', 'Lower', null, 'Upper', 'Lower', 'active', null] }
  return { name: '5-day Push / Pull / Legs + Upper / Lower', week: ['Push', 'Pull', 'Legs', null, 'Upper', 'Lower', null] }
}

export function warmup(focus: MuscleId[]): string[] {
  const lower = focus.some((m) => ['quadriceps', 'hamstrings', 'glutes', 'calves'].includes(m))
  return [
    '3–5 min light cardio: brisk walk, spot jog or skipping',
    lower ? 'Leg swings, hip circles, bodyweight squats ×10' : 'Arm circles, band pull-aparts, cat–cow ×10',
    '1–2 light ramp-up sets of the first exercise (50–70% of working weight)',
  ]
}

export function cooldown(focus: MuscleId[]): string[] {
  const uniq = [...new Set(focus)].slice(0, 4)
  return ['3–5 min easy walk, slow nasal breathing', ...uniq.map((m) => STRETCH[m])]
}

export function estimateMinutes(ex: PlannedExercise[], cardioMin = 0) {
  const work = ex.reduce((t, e) => t + e.sets * (45 + e.restSec), 0) / 60
  return Math.round(8 + work + 5 + cardioMin)
}

export function buildSession(title: string, p: Profile, goal: GoalType, focusMuscles: MuscleId[], injuries: Joint[], weekFactor = 0): Session {
  let muscles = [...TEMPLATES[title]]
  // bring focus muscles that belong to this session to the front (after the first compound)
  const inSession = focusMuscles.filter((m) => muscles.includes(m))
  if (inSession.length) muscles = [muscles[0], ...inSession.filter((m) => m !== muscles[0]), ...muscles.slice(1).filter((m) => !inSession.includes(m))]
  const cardioMin = goal === 'lose' ? 12 : 0
  const used = new Set<string>()
  const ex: PlannedExercise[] = []
  const exclude = title === 'Pull' ? ['push', 'press'] : title === 'Push' ? ['pull', 'row'] : []
  const add = (m: MuscleId, focus = false, extra = false) => {
    const e = pickExercise(m, p, injuries, used, ex.length < 3 && !extra, exclude, extra)
    if (!e) return
    used.add(e.id)
    ex.push({ id: e.id, name: e.name, muscle: m, compound: e.compound, focus, ...prescription(e, goal, p.experience, weekFactor) })
  }
  const seen = new Set<MuscleId>()
  for (const m of muscles) {
    if (estimateMinutes(ex, cardioMin) + 6 > p.workoutMinutes && ex.length >= 3) break
    add(m, focusMuscles.includes(m) && !seen.has(m))
    seen.add(m)
  }
  // extra isolation volume for focus muscles if time allows
  for (const m of inSession) {
    if (estimateMinutes(ex, cardioMin) + 6 > p.workoutMinutes) break
    add(m, true, true)
  }
  const focus = [...new Set(ex.map((e) => e.muscle))]
  let cardio: string | undefined
  if (goal === 'lose') cardio = p.experience === 'beginner' ? '12 min brisk walk / cycling (LISS, conversational pace)' : '10–12 min intervals: 30 s fast / 60 s easy'
  return { day: '', title, kind: 'strength', focus, warmup: warmup(focus), exercises: ex, cardio, cooldown: cooldown(focus), durationMin: estimateMinutes(ex, cardioMin) }
}

export function activeSession(goal: GoalType): Session {
  return {
    day: '', title: 'Active recovery', kind: 'active', focus: [],
    warmup: [], exercises: [],
    cardio: goal === 'lose' ? '30–40 min brisk walk (7,000–9,000 steps total today)' : '20–30 min easy walk or yoga',
    cooldown: ['10 min mobility: hips, thoracic spine, shoulders', 'Foam roll / self-massage sore areas'], durationMin: goal === 'lose' ? 40 : 30,
  }
}

export function restSession(): Session {
  return { day: '', title: 'Rest day', kind: 'rest', focus: [], warmup: [], exercises: [], cooldown: ['Light stretching (optional)', 'Sleep 7–9 hours', 'Hit your protein and water targets'], durationMin: 0 }
}

export function buildWeekPlan(p: Profile, goal: GoalType, focusMuscles: MuscleId[], weekFactor = 0, daysPerWeek?: number): WeekPlan {
  const injuries = parseInjuries(p.injuries)
  const split = splitFor(p.experience, daysPerWeek)
  const sessions = split.week.map((t, i) => {
    const s = t === null ? restSession() : t === 'active' ? activeSession(goal) : buildSession(t, p, goal, focusMuscles, injuries, weekFactor)
    return { ...s, day: WEEKDAYS[i] }
  })
  const notes: string[] = []
  // verify no muscle is trained hard on consecutive days (primary muscles of compound work)
  for (let i = 0; i < 7; i++) {
    const a = sessions[i], b = sessions[(i + 1) % 7]
    const overlap = a.exercises.filter((x) => x.compound).map((x) => x.muscle).filter((m) => b.exercises.some((y) => y.compound && y.muscle === m))
    if (overlap.length) notes.push(`${a.day}→${b.day}: ${overlap.map((m) => MUSCLES[m].name).join(', ')} – keep the second day lighter (RPE 6).`)
  }
  if (!notes.length) notes.push('Balanced split: no muscle group is trained hard on two consecutive days.')
  if (injuries.length) notes.push(`Exercises stressing your ${injuries.join(', ')} were de-prioritised. Stop any movement that causes sharp pain and consult a physiotherapist.`)
  if (focusMuscles.length) notes.push(`Extra volume added for your focus muscles: ${focusMuscles.map((m) => MUSCLES[m].name).join(', ')}.`)
  return {
    split: split.name, daysPerWeek: split.week.filter((x) => x && x !== 'active').length, sessions, injuries, notes,
    progression: [
      'Week 1 – Learn technique. Leave 2–3 reps in reserve (RPE 7).',
      'Week 2 – Add 1–2 reps per set (double progression).',
      'Week 3 – When you hit the top of the rep range on all sets, add weight (+1–2.5 kg upper body, +2.5–5 kg lower body) or one extra set on main lifts.',
      'Week 4 – Consolidate: same weights with perfect form, or a light deload if you feel run down. Then repeat the cycle.',
    ],
  }
}
