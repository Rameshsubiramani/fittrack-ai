// Optional cloud sync. Enabled only when VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set at build time.
// The anon key is designed to be public; Row Level Security (see supabase/schema.sql) protects each user's rows.
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'
import type { AppState } from './types'

const url = import.meta.env?.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
export const cloudEnabled = !!supabase

export async function currentUser(): Promise<User | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getUser()
  return data.user ?? null
}

export async function signUp(email: string, password: string) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
}

export async function signIn(email: string, password: string) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

export async function signOut() { await supabase?.auth.signOut() }

/** Load the user's saved snapshot (if any). */
export async function loadCloud(): Promise<AppState | null> {
  const user = await currentUser()
  if (!supabase || !user) return null
  const { data, error } = await supabase.from('app_state').select('data').eq('user_id', user.id).maybeSingle()
  if (error) { console.warn('Supabase load failed', error.message); return null }
  return (data?.data as AppState) ?? null
}

/** Save snapshot + normalised tables (profiles, bmi_history, daily_logs, measurements). */
export async function saveCloud(s: AppState): Promise<void> {
  const user = await currentUser()
  if (!supabase || !user) return
  const uid = user.id
  const { chat, ...rest } = s
  const snapshot = { ...rest, chat: chat.slice(-30) }
  const ops: PromiseLike<unknown>[] = [
    supabase.from('app_state').upsert({ user_id: uid, data: snapshot, updated_at: new Date().toISOString() }),
  ]
  if (s.profile) {
    const p = s.profile
    ops.push(supabase.from('profiles').upsert({
      user_id: uid, name: p.name, age: p.age, gender: p.gender, height_cm: p.heightCm, weight_kg: p.weightKg,
      target_weight_kg: p.targetWeightKg, activity: p.activity, experience: p.experience, diet: p.diet,
      allergies: p.allergies, equipment: p.equipment, workout_minutes: p.workoutMinutes, injuries: p.injuries,
      goal: s.goal?.type ?? null, timeline_weeks: s.goal?.timelineWeeks ?? null, updated_at: new Date().toISOString(),
    }))
  }
  const logs = Object.values(s.logs).map((l) => ({
    user_id: uid, day: l.day, log_date: l.date ?? null, weight_kg: l.weightKg ?? null, calories: l.calories ?? null, protein_g: l.protein ?? null,
    water_l: l.waterL ?? null, workout_min: l.workoutMin ?? null, steps: l.steps ?? null, sleep_h: l.sleepH ?? null, checks: l.checks,
  }))
  if (logs.length) ops.push(supabase.from('daily_logs').upsert(logs, { onConflict: 'user_id,day' }))
  const meas = Object.entries(s.measurements).map(([day, m]) => ({ user_id: uid, day: Number(day), ...m }))
  if (meas.length) ops.push(supabase.from('measurements').upsert(meas, { onConflict: 'user_id,day' }))
  const bmis = s.bmiHistory.map((b) => ({ user_id: uid, entry_date: b.date, height_cm: b.heightCm, weight_kg: b.weightKg, bmi: b.bmi }))
  if (bmis.length) ops.push(supabase.from('bmi_history').upsert(bmis, { onConflict: 'user_id,entry_date' }))
  const results = await Promise.all(ops)
  for (const r of results as { error?: { message: string } }[]) if (r?.error) console.warn('Supabase save:', r.error.message)
}
