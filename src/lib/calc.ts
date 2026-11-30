import type { Activity, Gender, GoalType, Profile, Goal } from './types'

export const round = (n: number, d = 0) => { const p = 10 ** d; return Math.round(n * p) / p }

export function bmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100
  if (!weightKg || !m) return 0
  return round(weightKg / (m * m), 2)
}

export interface BmiCategory { key: string; label: string; color: string; min: number; max: number; advice: string }

// WHO adult (18+) BMI classification
export const BMI_CATEGORIES: BmiCategory[] = [
  { key: 'under', label: 'Underweight', color: '#3b82f6', min: 0, max: 18.5, advice: 'Below the healthy range. A gradual calorie surplus with strength training helps build healthy weight.' },
  { key: 'normal', label: 'Normal weight', color: '#22c55e', min: 18.5, max: 25, advice: 'Within the healthy range. Focus on strength, fitness and body composition.' },
  { key: 'over', label: 'Overweight (Pre-obese)', color: '#eab308', min: 25, max: 30, advice: 'Above the healthy range. A moderate calorie deficit plus training is recommended.' },
  { key: 'ob1', label: 'Obesity Class I', color: '#f97316', min: 30, max: 35, advice: 'Health risk is raised. Combine a moderate deficit with daily activity; consider a doctor check-up.' },
  { key: 'ob2', label: 'Obesity Class II', color: '#ef4444', min: 35, max: 40, advice: 'High health risk. Please consult a doctor before starting intense exercise.' },
  { key: 'ob3', label: 'Obesity Class III', color: '#b91c1c', min: 40, max: 100, advice: 'Very high health risk. Medical supervision is strongly recommended.' },
]

export function bmiCategory(b: number): BmiCategory {
  return BMI_CATEGORIES.find((c) => b >= c.min && b < c.max) ?? BMI_CATEGORIES[BMI_CATEGORIES.length - 1]
}

export function healthyRange(heightCm: number): [number, number] {
  const m = heightCm / 100
  return [round(18.5 * m * m, 1), round(24.9 * m * m, 1)]
}

export const ACTIVITY: Record<Activity, { label: string; factor: number; hint: string }> = {
  sedentary: { label: 'Sedentary', factor: 1.2, hint: 'Desk job, little exercise' },
  light: { label: 'Lightly active', factor: 1.375, hint: 'Light exercise 1–3 days/week' },
  moderate: { label: 'Moderately active', factor: 1.55, hint: 'Exercise 3–5 days/week' },
  active: { label: 'Very active', factor: 1.725, hint: 'Hard exercise 6–7 days/week' },
  very: { label: 'Extra active', factor: 1.9, hint: 'Physical job + training' },
}

/** Mifflin–St Jeor equation (kcal/day) */
export function bmr(weightKg: number, heightCm: number, age: number, gender: Gender): number {
  return round(10 * weightKg + 6.25 * heightCm - 5 * age + (gender === 'male' ? 5 : -161))
}

export interface NutritionTargets {
  bmr: number; tdee: number; calories: number; adjustmentPct: number
  protein: number; proteinPerKg: number; fat: number; carbs: number; fibre: number; waterL: number
  notes: string[]
}

export function nutritionTargets(p: Profile, goalType: GoalType, kcalOffset = 0): NutritionTargets {
  const b = bmr(p.weightKg, p.heightCm, p.age, p.gender)
  const tdee = round(b * ACTIVITY[p.activity].factor)
  const notes: string[] = []
  let adj = 0
  if (goalType === 'lose') adj = -0.18
  if (goalType === 'gain') adj = p.experience === 'beginner' ? 0.1 : 0.08
  let calories = tdee * (1 + adj)
  // Safety floors / caps: deficit never more than ~750 kcal, never below BMR or absolute minimums
  if (goalType === 'lose') {
    const minAbs = p.gender === 'male' ? 1500 : 1200
    if (tdee - calories > 750) { calories = tdee - 750; notes.push('Deficit capped at 750 kcal/day to protect muscle and energy.') }
    if (calories < Math.max(b, minAbs)) { calories = Math.max(b, minAbs); notes.push('Calories kept at or above your BMR / safe minimum.') }
  }
  if (goalType === 'gain' && calories - tdee > 400) { calories = tdee + 400; notes.push('Surplus capped at 400 kcal/day to limit fat gain.') }
  calories = round((calories + kcalOffset) / 10) * 10
  if (kcalOffset) notes.push(`Includes your manual adjustment of ${kcalOffset > 0 ? '+' : ''}${kcalOffset} kcal (from the AI assistant).`)

  const proteinPerKg = goalType === 'lose' ? 2.0 : goalType === 'gain' ? 1.8 : 1.6
  // For high BMI, base protein on the weight at BMI 25 to avoid excessive intake
  const refWeight = bmi(p.weightKg, p.heightCm) >= 30 ? 25 * (p.heightCm / 100) ** 2 : p.weightKg
  if (refWeight !== p.weightKg) notes.push('Protein is based on a reference weight (BMI 25) because BMI is 30+.')
  const protein = round(refWeight * proteinPerKg)
  const fat = round((calories * 0.25) / 9)
  const carbs = Math.max(0, round((calories - protein * 4 - fat * 9) / 4))
  const fibre = round((calories / 1000) * 14)
  const waterL = round(p.weightKg * 0.035, 1)
  return { bmr: b, tdee, calories, adjustmentPct: Math.round(adj * 100), protein, proteinPerKg, fat, carbs, fibre, waterL, notes }
}

export interface GoalCheck { weeklyChange: number; safeMin: number; safeMax: number; realisticWeeks: number; ok: boolean; message: string }

export function checkGoal(p: Profile, g: Pick<Goal, 'type' | 'targetWeightKg' | 'timelineWeeks'>): GoalCheck {
  const diff = g.targetWeightKg - p.weightKg
  const weeks = Math.max(1, g.timelineWeeks)
  const weekly = diff / weeks
  let safeMin = 0, safeMax = 0
  if (g.type === 'lose') { safeMin = 0.25; safeMax = Math.min(1, p.weightKg * 0.01) }
  if (g.type === 'gain') { safeMin = 0.1; safeMax = p.experience === 'beginner' ? 0.5 : 0.3 }
  const absWeekly = Math.abs(weekly)
  let ok = true, message = ''
  let realisticWeeks = weeks
  if (g.type === 'maintain') {
    message = 'Maintenance: keep weight within ±1 kg while improving strength and fitness.'
    if (Math.abs(diff) > 2) { ok = false; message = 'For maintenance, the target should be within about 2 kg of your current weight.' }
  } else if (g.type === 'lose' && diff >= 0) {
    ok = false; message = 'Target weight should be below your current weight for fat loss.'
  } else if (g.type === 'gain' && diff <= 0) {
    ok = false; message = 'Target weight should be above your current weight for muscle gain.'
  } else {
    const avgSafe = (safeMin + safeMax) / 2
    realisticWeeks = Math.ceil(Math.abs(diff) / avgSafe)
    if (absWeekly > safeMax) {
      ok = false
      message = `${absWeekly.toFixed(2)} kg/week is faster than the safe rate (${safeMin}–${safeMax.toFixed(2)} kg/week). A realistic timeline is about ${realisticWeeks} weeks.`
    } else {
      message = `${absWeekly.toFixed(2)} kg/week is within the safe range (${safeMin}–${safeMax.toFixed(2)} kg/week).`
    }
  }
  return { weeklyChange: round(weekly, 2), safeMin, safeMax: round(safeMax, 2), realisticWeeks, ok, message }
}

export function todayISO(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function addDays(iso: string, n: number): string {
  const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function challengeDay(start: string | null): number {
  if (!start) return 1
  const ms = new Date(todayISO() + 'T00:00:00').getTime() - new Date(start + 'T00:00:00').getTime()
  return Math.min(30, Math.max(1, Math.floor(ms / 86400000) + 1))
}
