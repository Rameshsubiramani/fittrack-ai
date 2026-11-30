import { useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Download, Upload, Trash2, Sparkles, Cloud, LogOut, Check } from 'lucide-react'
import { useStore } from '../lib/store'
import { PageHeader, Field, Badge } from '../components/ui'
import { ACTIVITY } from '../lib/calc'
import type { Allergen, Equipment, Profile } from '../lib/types'
import { clearPhotos } from '../lib/photos'
import { signIn, signOut, signUp } from '../lib/supabase'

const EQUIP: { id: Equipment; label: string }[] = [
  { id: 'bodyweight', label: 'Bodyweight only' }, { id: 'dumbbells', label: 'Dumbbells' }, { id: 'barbell', label: 'Barbell & plates' },
  { id: 'machines', label: 'Gym machines / cables' }, { id: 'bands', label: 'Resistance bands' }, { id: 'pullupbar', label: 'Pull-up bar' }, { id: 'bench', label: 'Bench' },
]
const ALLERGENS: { id: Allergen; label: string }[] = [
  { id: 'dairy', label: 'Dairy / lactose' }, { id: 'gluten', label: 'Gluten (wheat)' }, { id: 'egg', label: 'Egg' }, { id: 'fish', label: 'Fish' },
  { id: 'peanut', label: 'Peanut' }, { id: 'nuts', label: 'Tree nuts' }, { id: 'soy', label: 'Soy' },
]

const blank: Profile = { name: '', age: 25, gender: 'male', heightCm: 170, weightKg: 70, targetWeightKg: 68, activity: 'light', experience: 'beginner', diet: 'veg', allergies: [], equipment: ['bodyweight'], workoutMinutes: 45, injuries: '' }

export default function ProfilePage() {
  const { state, setProfile, replace, reset, loadDemo, cloud, refreshCloud } = useStore()
  const nav = useNavigate()
  const [p, setP] = useState<Profile>(state.profile ?? blank)
  const [saved, setSaved] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [authMsg, setAuthMsg] = useState('')

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => { setP((x) => ({ ...x, [k]: v })); setSaved(false) }
  const num = (k: keyof Profile) => (e: ChangeEvent<HTMLInputElement>) => set(k, (e.target.value === '' ? 0 : Number(e.target.value)) as never)
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

  function save() {
    const e: string[] = []
    if (!p.name.trim()) e.push('Please enter your name.')
    if (p.age < 18 || p.age > 80) e.push('Age must be 18–80 (adult BMI and calorie equations).')
    if (p.heightCm < 120 || p.heightCm > 230) e.push('Height should be between 120 and 230 cm.')
    if (p.weightKg < 30 || p.weightKg > 250) e.push('Weight should be between 30 and 250 kg.')
    if (p.targetWeightKg < 30 || p.targetWeightKg > 250) e.push('Target weight should be between 30 and 250 kg.')
    if (p.workoutMinutes < 15 || p.workoutMinutes > 150) e.push('Daily workout time should be 15–150 minutes.')
    setErrors(e)
    if (e.length) return
    setProfile({ ...p, name: p.name.trim(), equipment: p.equipment.includes('bodyweight') ? p.equipment : ['bodyweight', ...p.equipment] })
    setSaved(true)
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `fittrack-ai-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click()
  }
  function importData(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return
    f.text().then((t) => { try { const j = JSON.parse(t); if (j.version !== 1) throw new Error(); replace(j); if (j.profile) setP(j.profile); alert('Backup restored.') } catch { alert('Not a valid FitTrack AI backup file.') } })
  }

  async function auth(kind: 'in' | 'up') {
    setAuthMsg('')
    try { if (kind === 'in') await signIn(email, pw); else await signUp(email, pw); setAuthMsg(kind === 'up' ? 'Account created. Check your email if confirmation is required, then sign in.' : 'Signed in – your data now syncs to the cloud.'); await refreshCloud() }
    catch (err) { setAuthMsg((err as Error).message) }
  }

  return (
    <div className="fade-in">
      <PageHeader title="Your Profile" subtitle="Everything in FitTrack AI is personalised from these details." icon={<User className="h-5 w-5" />}
        right={state.isDemo ? <Badge tone="blue">Demo data loaded</Badge> : undefined} />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="card space-y-5 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name"><input className="input" data-testid="p-name" value={p.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Ramesh" /></Field>
            <Field label="Age (years)"><input className="input" data-testid="p-age" type="number" value={p.age || ''} onChange={num('age')} /></Field>
            <Field label="Gender">
              <div className="grid grid-cols-2 gap-2">{(['male', 'female'] as const).map((g) => <button key={g} type="button" onClick={() => set('gender', g)} className={p.gender === g ? 'chip-on justify-center !py-2.5' : 'chip-off justify-center !py-2.5'}>{g === 'male' ? 'Male' : 'Female'}</button>)}</div>
            </Field>
            <Field label="Height (cm)"><input className="input" data-testid="p-height" type="number" value={p.heightCm || ''} onChange={num('heightCm')} /></Field>
            <Field label="Current weight (kg)"><input className="input" data-testid="p-weight" type="number" step="0.1" value={p.weightKg || ''} onChange={num('weightKg')} /></Field>
            <Field label="Target weight (kg)"><input className="input" data-testid="p-target" type="number" step="0.1" value={p.targetWeightKg || ''} onChange={num('targetWeightKg')} /></Field>
            <Field label="Activity level" hint={ACTIVITY[p.activity].hint}>
              <select className="input" value={p.activity} onChange={(e) => set('activity', e.target.value as Profile['activity'])}>
                {Object.entries(ACTIVITY).map(([k, v]) => <option key={k} value={k}>{v.label} (×{v.factor})</option>)}
              </select>
            </Field>
            <Field label="Fitness experience">
              <select className="input" value={p.experience} onChange={(e) => set('experience', e.target.value as Profile['experience'])}>
                <option value="beginner">Beginner (0–6 months)</option><option value="intermediate">Intermediate (6–24 months)</option><option value="advanced">Advanced (2+ years)</option>
              </select>
            </Field>
            <Field label="Dietary preference">
              <select className="input" value={p.diet} onChange={(e) => set('diet', e.target.value as Profile['diet'])}>
                <option value="veg">Vegetarian</option><option value="eggetarian">Eggetarian (veg + eggs)</option><option value="nonveg">Non-vegetarian</option>
              </select>
            </Field>
            <Field label="Daily workout time (minutes)"><input className="input" type="number" value={p.workoutMinutes || ''} onChange={num('workoutMinutes')} /></Field>
          </div>
          <div>
            <span className="label">Available equipment</span>
            <div className="flex flex-wrap gap-2">{EQUIP.map((e) => <button key={e.id} type="button" onClick={() => set('equipment', toggle(p.equipment, e.id))} className={p.equipment.includes(e.id) ? 'chip-on' : 'chip-off'}>{p.equipment.includes(e.id) && <Check className="h-3 w-3" />}{e.label}</button>)}</div>
          </div>
          <div>
            <span className="label">Food allergies / intolerances</span>
            <div className="flex flex-wrap gap-2">{ALLERGENS.map((e) => <button key={e.id} type="button" onClick={() => set('allergies', toggle(p.allergies, e.id))} className={p.allergies.includes(e.id) ? 'chip-on' : 'chip-off'}>{p.allergies.includes(e.id) && <Check className="h-3 w-3" />}{e.label}</button>)}</div>
          </div>
          <Field label="Injuries or limitations (optional)" hint="e.g. 'knee pain', 'lower back', 'shoulder'. Exercises that stress these joints will be avoided.">
            <input className="input" value={p.injuries} onChange={(e) => set('injuries', e.target.value)} placeholder="None" />
          </Field>
          {errors.length > 0 && <ul className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">{errors.map((e) => <li key={e}>• {e}</li>)}</ul>}
          <div className="flex flex-wrap gap-3">
            <button className="btn-primary" onClick={save} data-testid="save-profile">{saved ? <><Check className="h-4 w-4" />Saved</> : 'Save profile'}</button>
            {saved && <button className="btn-ghost" onClick={() => nav('/bmi')}>Next: calculate BMI →</button>}
          </div>
        </div>

        <div className="space-y-5">
          <div className="card">
            <h3 className="font-semibold">Demo & data</h3>
            <p className="muted mt-1 text-sm">Your data is saved automatically in this browser{cloud.enabled ? ' and can sync to Supabase.' : '.'}</p>
            <div className="mt-4 grid gap-2">
              <button className="btn-ghost" data-testid="load-demo" onClick={() => { if (!state.profile || confirm('Replace your current data with demo data?')) { loadDemo(); nav('/') } }}><Sparkles className="h-4 w-4" />Load realistic demo data</button>
              <button className="btn-ghost" onClick={exportData}><Download className="h-4 w-4" />Export backup (JSON)</button>
              <label className="btn-ghost cursor-pointer"><Upload className="h-4 w-4" />Import backup<input type="file" accept="application/json" className="hidden" onChange={importData} /></label>
              <button className="btn-ghost !text-red-600" onClick={async () => { if (confirm('Delete all FitTrack AI data on this device?')) { reset(); await clearPhotos(); setP(blank) } }}><Trash2 className="h-4 w-4" />Reset all data</button>
            </div>
          </div>
          <div className="card">
            <h3 className="flex items-center gap-2 font-semibold"><Cloud className="h-4 w-4" />Cloud account (Supabase)</h3>
            {!cloud.enabled ? (
              <p className="muted mt-1 text-sm">Not configured. Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> and rebuild to enable sign-in and cloud sync (see README). Everything works offline without it.</p>
            ) : cloud.user ? (
              <div className="mt-2 space-y-3 text-sm"><p>Signed in as <b>{cloud.user}</b>. {cloud.syncing ? 'Syncing…' : 'All changes synced.'}</p><button className="btn-ghost" onClick={() => signOut()}><LogOut className="h-4 w-4" />Sign out</button></div>
            ) : (
              <div className="mt-3 space-y-2">
                <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <input className="input" placeholder="Password (6+ chars)" type="password" value={pw} onChange={(e) => setPw(e.target.value)} />
                <div className="flex gap-2"><button className="btn-primary flex-1" onClick={() => auth('in')}>Sign in</button><button className="btn-ghost flex-1" onClick={() => auth('up')}>Sign up</button></div>
                {authMsg && <p className="text-xs">{authMsg}</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
