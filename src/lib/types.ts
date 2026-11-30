export type Gender = 'male' | 'female'
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'very'
export type Experience = 'beginner' | 'intermediate' | 'advanced'
export type DietPref = 'veg' | 'eggetarian' | 'nonveg'
export type GoalType = 'gain' | 'lose' | 'maintain'
export type Equipment = 'bodyweight' | 'dumbbells' | 'barbell' | 'machines' | 'bands' | 'pullupbar' | 'bench'
export type Allergen = 'dairy' | 'gluten' | 'egg' | 'fish' | 'peanut' | 'nuts' | 'soy'

export type MuscleId =
  | 'chest' | 'shoulders' | 'biceps' | 'triceps' | 'forearms' | 'abs' | 'obliques'
  | 'back' | 'lats' | 'glutes' | 'quadriceps' | 'hamstrings' | 'calves'

export interface Profile {
  name: string
  age: number
  gender: Gender
  heightCm: number
  weightKg: number
  targetWeightKg: number
  activity: Activity
  experience: Experience
  diet: DietPref
  allergies: Allergen[]
  equipment: Equipment[]
  workoutMinutes: number
  injuries: string
}

export interface Goal {
  type: GoalType
  targetWeightKg: number
  timelineWeeks: number
  setOn: string
}

export interface BmiEntry { date: string; heightCm: number; weightKg: number; bmi: number }

export interface DayChecks { workout: boolean; diet: boolean; protein: boolean; water: boolean; sleep: boolean }

export interface DayLog {
  day: number
  date?: string
  weightKg?: number
  calories?: number
  protein?: number
  waterL?: number
  workoutMin?: number
  steps?: number
  sleepH?: number
  checks: DayChecks
  notes?: string
}

export type MeasureKey = 'chest' | 'waist' | 'hips' | 'shoulders' | 'biceps' | 'thighs' | 'calves'
export type MeasureDay = 1 | 7 | 14 | 21 | 30
export type Measurement = Partial<Record<MeasureKey, number>>

export interface ChatMsg { role: 'user' | 'assistant'; content: string; actions?: CoachAction[]; source?: 'openai' | 'coach' }

export type CoachAction =
  | { label: string; type: 'kcal'; delta: number }
  | { label: string; type: 'injury'; value: string }
  | { label: string; type: 'nav'; to: string }
  | { label: string; type: 'muscle'; value: MuscleId }

export interface AppState {
  version: 1
  theme: 'dark' | 'light'
  profile: Profile | null
  goal: Goal | null
  bmiHistory: BmiEntry[]
  logs: Record<number, DayLog>
  measurements: Partial<Record<MeasureDay, Measurement>>
  selectedMuscles: MuscleId[]
  challengeStart: string | null
  kcalOffset: number
  chat: ChatMsg[]
  isDemo: boolean
  updatedAt: string
}
