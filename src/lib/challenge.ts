import { buildWeekPlan, warmup, cooldown, type Session } from './workout'
import { nutritionTargets, round, addDays } from './calc'
import { planDay, type DayDiet } from './diet'
import type { Goal, MuscleId, Profile } from './types'

export interface ChallengeDay {
  day: number; date?: string; week: number; phase: string; session: Session
  calories: number; protein: number; waterL: number; steps: number; sleep: string
  diet: DayDiet; recovery: string[]; milestone?: string
}

const PHASES = ['Foundation – learn form', 'Build – add reps', 'Progress – add load', 'Peak – add volume', 'Test & review']

function shiftReps(r: string, by: number) {
  const m = r.match(/^(\d+)–(\d+)$/)
  if (m) return `${+m[1] + by}–${+m[2] + by}`
  if (/^\d+$/.test(r)) return String(+r + by)
  return r
}

export function buildChallenge(p: Profile, goal: Goal, focus: MuscleId[], start: string | null, kcalOffset = 0): ChallengeDay[] {
  const t = nutritionTargets(p, goal.type, kcalOffset)
  const weeks = [-1, 0, 1, 2, 2].map((wf) => buildWeekPlan(p, goal.type, focus, wf))
  const days: ChallengeDay[] = []
  for (let d = 1; d <= 30; d++) {
    const w = Math.floor((d - 1) / 7)
    const wd = (d - 1) % 7
    let session: Session = JSON.parse(JSON.stringify(weeks[w].sessions[wd]))
    if (w === 1 || w === 3) session.exercises = session.exercises.map((e) => ({ ...e, reps: shiftReps(e.reps, w === 1 ? 2 : 0) }))
    let milestone: string | undefined
    if (d === 1) milestone = 'Baseline day: log weight, body measurements and an optional progress photo.'
    if (d === 7 || d === 14 || d === 21) milestone = `Check-in: log measurements for Day ${d} and compare with Day 1.`
    if (d === 29) {
      const focusM: MuscleId[] = ['chest', 'quadriceps', 'abs']
      session = {
        day: session.day, title: 'Fitness re-test', kind: 'strength', focus: focusM, warmup: warmup(focusM), cooldown: cooldown(focusM),
        exercises: [
          { id: 'pushup', name: 'Push-up – max reps (good form)', muscle: 'chest', sets: 1, reps: 'Max', restSec: 180, compound: true },
          { id: 'squat-bw', name: 'Bodyweight squat – max reps in 60 s', muscle: 'quadriceps', sets: 1, reps: '60 s', restSec: 180, compound: true },
          { id: 'plank', name: 'Front plank – max hold', muscle: 'abs', sets: 1, reps: 'Max', restSec: 120, compound: false },
          { id: 'inverted-row', name: 'Inverted row – max reps', muscle: 'back', sets: 1, reps: 'Max', restSec: 120, compound: true },
        ],
        cardio: '1.6 km (1 mile) walk/run for time', durationMin: 35,
      }
      milestone = 'Re-test day: compare your results with Week 1.'
    }
    if (d === 30) milestone = 'Final day: log Day 30 measurements & photo, review Progress Reports, then start the next cycle.'
    const training = session.kind === 'strength'
    const stepsBase = goal.type === 'lose' ? 7000 : 6000
    days.push({
      day: d, date: start ? addDays(start, d - 1) : undefined, week: w + 1, phase: PHASES[w], session,
      calories: t.calories, protein: t.protein,
      waterL: round(t.waterL + (training ? 0.5 : 0), 1),
      steps: stepsBase + Math.min(3000, w * 1000),
      sleep: '7–9 hours',
      diet: planDay(d - 1, t.calories, t.protein, p.diet, p.allergies),
      recovery: session.kind === 'rest'
        ? ['Full rest: no hard training', 'Gentle stretching or a relaxed walk', 'Sleep 7–9 h – muscles grow during recovery']
        : session.kind === 'active'
          ? ['Low-intensity movement only', 'Mobility 10 min', 'Foam roll tight areas']
          : ['Cool down and stretch the muscles you trained', 'Post-workout protein within 2 h', 'Expect mild soreness 24–48 h; sharp pain means stop and rest'],
      milestone,
    })
  }
  return days
}
