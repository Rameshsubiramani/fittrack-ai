import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { AppState, DayLog, Goal, MeasureDay, Measurement, MuscleId, Profile, BmiEntry, ChatMsg } from './types'
import { addDays, bmi, todayISO } from './calc'
import { cloudEnabled, loadCloud, saveCloud, supabase } from './supabase'

const KEY = 'fittrack-ai-v1'

export const emptyChecks = () => ({ workout: false, diet: false, protein: false, water: false, sleep: false })

export const initialState = (): AppState => ({
  version: 1, theme: 'dark', profile: null, goal: null, bmiHistory: [], logs: {}, measurements: {},
  selectedMuscles: [], challengeStart: null, kcalOffset: 0, chat: [], isDemo: false, updatedAt: new Date().toISOString(),
})

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initialState()
    return { ...initialState(), ...JSON.parse(raw) }
  } catch { return initialState() }
}

interface Store {
  state: AppState
  setProfile: (p: Profile) => void
  setGoal: (g: Goal) => void
  addBmi: (e: BmiEntry) => void
  updateLog: (day: number, patch: Partial<DayLog>) => void
  setMeasurement: (day: MeasureDay, m: Measurement) => void
  toggleMuscle: (m: MuscleId) => void
  setChat: (c: ChatMsg[]) => void
  setTheme: (t: 'dark' | 'light') => void
  setKcalOffset: (n: number) => void
  setChallengeStart: (d: string) => void
  replace: (s: AppState) => void
  reset: () => void
  loadDemo: () => void
  savedAt: number
  cloud: { enabled: boolean; user: string | null; syncing: boolean }
  refreshCloud: () => Promise<void>
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load)
  const [savedAt, setSavedAt] = useState(0)
  const [user, setUser] = useState<string | null>(null)
  const [syncing, setSyncing] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  // persist locally (instant) + debounce cloud sync
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
    setSavedAt(Date.now())
    document.documentElement.classList.toggle('dark', state.theme === 'dark')
    if (cloudEnabled && user) {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(async () => { setSyncing(true); await saveCloud(state); setSyncing(false) }, 1200)
    }
  }, [state, user])

  const refreshCloud = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.auth.getUser()
    setUser(data.user?.email ?? null)
    if (data.user) {
      const remote = await loadCloud()
      if (remote && remote.updatedAt > state.updatedAt) setState({ ...initialState(), ...remote })
    }
  }, [state.updatedAt])

  useEffect(() => {
    if (!supabase) return
    refreshCloud()
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user?.email ?? null))
    return () => data.subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const mut = useCallback((fn: (s: AppState) => AppState) => setState((s) => ({ ...fn(s), updatedAt: new Date().toISOString() })), [])

  const store = useMemo<Store>(() => ({
    state, savedAt,
    cloud: { enabled: cloudEnabled, user, syncing },
    refreshCloud,
    setProfile: (p) => mut((s) => ({ ...s, profile: p })),
    setGoal: (g) => mut((s) => ({ ...s, goal: g, challengeStart: s.challengeStart ?? todayISO() })),
    addBmi: (e) => mut((s) => ({ ...s, bmiHistory: [...s.bmiHistory.filter((x) => x.date !== e.date), e].sort((a, b) => a.date.localeCompare(b.date)) })),
    updateLog: (day, patch) => mut((s) => {
      const prev = s.logs[day] ?? { day, checks: emptyChecks() }
      const next: DayLog = { ...prev, ...patch, checks: { ...prev.checks, ...(patch.checks ?? {}) } }
      if (!next.date && s.challengeStart) next.date = addDays(s.challengeStart, day - 1)
      return { ...s, logs: { ...s.logs, [day]: next } }
    }),
    setMeasurement: (day, m) => mut((s) => ({ ...s, measurements: { ...s.measurements, [day]: m } })),
    toggleMuscle: (m) => mut((s) => ({ ...s, selectedMuscles: s.selectedMuscles.includes(m) ? s.selectedMuscles.filter((x) => x !== m) : [...s.selectedMuscles, m] })),
    setChat: (c) => mut((s) => ({ ...s, chat: c.slice(-60) })),
    setTheme: (t) => mut((s) => ({ ...s, theme: t })),
    setKcalOffset: (n) => mut((s) => ({ ...s, kcalOffset: Math.max(-300, Math.min(300, n)) })),
    setChallengeStart: (d) => mut((s) => ({ ...s, challengeStart: d })),
    replace: (n) => setState({ ...initialState(), ...n }),
    reset: () => setState({ ...initialState(), theme: state.theme }),
    loadDemo: () => setState({ ...demoState(), theme: state.theme }),
  }), [state, savedAt, user, syncing, mut, refreshCloud])

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside provider')
  return s
}

/** Realistic demo: 30-year-old beginner on day 18 of a fat-loss challenge. */
export function demoState(): AppState {
  const start = addDays(todayISO(), -17)
  const profile: Profile = {
    name: 'Arjun (demo)', age: 30, gender: 'male', heightCm: 172, weightKg: 78, targetWeightKg: 72, activity: 'light',
    experience: 'beginner', diet: 'nonveg', allergies: [], equipment: ['bodyweight', 'dumbbells', 'bench'], workoutMinutes: 50, injuries: '',
  }
  // deterministic pseudo-random
  let seed = 7
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }
  const logs: Record<number, DayLog> = {}
  const pattern = ['s', 'r', 's', 'r', 's', 'a', 'r']
  for (let d = 1; d <= 18; d++) {
    const kind = pattern[(d - 1) % 7]
    const w = +(78 - d * 0.075 + (rnd() - 0.5) * 0.5).toFixed(1)
    const trained = kind !== 'r' && rnd() > 0.1
    logs[d] = {
      day: d, date: addDays(start, d - 1), weightKg: w,
      calories: Math.round(1950 + (rnd() - 0.5) * 300), protein: Math.round(118 + (rnd() - 0.4) * 30),
      waterL: +(2.4 + rnd() * 1).toFixed(1), workoutMin: trained ? Math.round(kind === 'a' ? 35 : 45 + rnd() * 12) : 0,
      steps: Math.round(6500 + rnd() * 4500), sleepH: +(6.3 + rnd() * 1.8).toFixed(1),
      checks: { workout: trained || kind === 'r', diet: rnd() > 0.25, protein: rnd() > 0.35, water: rnd() > 0.3, sleep: rnd() > 0.4 },
    }
  }
  const bmiHistory: BmiEntry[] = [1, 7, 14, 18].map((d) => ({ date: addDays(start, d - 1), heightCm: 172, weightKg: logs[d].weightKg!, bmi: bmi(logs[d].weightKg!, 172) }))
  return {
    ...initialState(), isDemo: true, profile, challengeStart: start,
    goal: { type: 'lose', targetWeightKg: 72, timelineWeeks: 16, setOn: start },
    bmiHistory, logs, selectedMuscles: ['chest', 'abs'],
    measurements: {
      1: { chest: 99, waist: 92, hips: 100, shoulders: 116, biceps: 32, thighs: 57, calves: 37 },
      7: { chest: 98.5, waist: 91, hips: 99.5, shoulders: 116, biceps: 32, thighs: 56.5, calves: 37 },
      14: { chest: 98.5, waist: 90, hips: 99, shoulders: 116.5, biceps: 32.5, thighs: 56, calves: 37 },
    },
    chat: [],
  }
}
