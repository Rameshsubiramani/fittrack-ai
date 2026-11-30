import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ShieldAlert, UserPlus } from 'lucide-react'
import { useStore } from '../lib/store'

export function PageHeader({ title, subtitle, icon, right }: { title: string; subtitle?: string; icon?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        {icon && <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-green-500 to-blue-500 text-white shadow-lg shadow-blue-500/20">{icon}</div>}
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
          {subtitle && <p className="muted text-sm">{subtitle}</p>}
        </div>
      </div>
      {right}
    </div>
  )
}

export function Stat({ label, value, sub, accent = 'green', icon }: { label: string; value: ReactNode; sub?: ReactNode; accent?: 'green' | 'blue' | 'zinc' | 'amber'; icon?: ReactNode }) {
  const color = { green: 'text-green-600 dark:text-green-400', blue: 'text-blue-600 dark:text-blue-400', zinc: '', amber: 'text-amber-600 dark:text-amber-400' }[accent]
  return (
    <div className="card !p-4">
      <div className="flex items-center justify-between"><span className="label !mb-0">{label}</span><span className={color}>{icon}</span></div>
      <div className={`mt-1 text-2xl font-bold ${color}`}>{value}</div>
      {sub && <div className="muted mt-0.5 text-xs">{sub}</div>}
    </div>
  )
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="block"><span className="label">{label}</span>{children}{hint && <span className="muted mt-1 block text-xs">{hint}</span>}</label>
}

export function Safety({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" /><div>{children}</div>
    </div>
  )
}

export function Badge({ children, tone = 'green' }: { children: ReactNode; tone?: 'green' | 'blue' | 'zinc' | 'amber' | 'red' }) {
  const c = {
    green: 'bg-green-500/15 text-green-700 dark:text-green-300', blue: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
    zinc: 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-300', amber: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', red: 'bg-red-500/15 text-red-700 dark:text-red-300',
  }[tone]
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${c}`}>{children}</span>
}

export function NeedProfile({ children, needGoal }: { children: ReactNode; needGoal?: boolean }) {
  const { state, loadDemo } = useStore()
  if (!state.profile || (needGoal && !state.goal)) {
    const noProfile = !state.profile
    return (
      <div className="card mx-auto mt-10 max-w-lg text-center fade-in">
        <UserPlus className="mx-auto h-10 w-10 text-green-500" />
        <h2 className="mt-3 text-xl font-bold">{noProfile ? 'Create your profile first' : 'Choose your fitness goal'}</h2>
        <p className="muted mt-1 text-sm">{noProfile ? 'This section is personalised from your age, height, weight, experience, equipment and diet.' : 'Pick gain, lose or maintain so we can generate your plan.'}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link to={noProfile ? '/profile' : '/goals'} className="btn-primary">{noProfile ? 'Create profile' : 'Set goal'}</Link>
          {noProfile && <button className="btn-ghost" onClick={loadDemo}>Load demo data</button>}
        </div>
      </div>
    )
  }
  return <>{children}</>
}

export function Progress({ value, max, color = 'from-green-500 to-blue-500' }: { value: number; max: number; color?: string }) {
  const pct = Math.max(0, Math.min(100, (value / (max || 1)) * 100))
  return <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"><div className={`h-full rounded-full bg-gradient-to-r ${color} transition-all`} style={{ width: `${pct}%` }} /></div>
}
