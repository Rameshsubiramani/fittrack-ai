import { Suspense, lazy, useEffect, useId, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Bot, Calculator, CalendarDays, ChartLine, Dumbbell, House, Menu, Moon, PersonStanding, Salad, SquareCheck, Sun, Target, User, X, Cloud } from 'lucide-react'
import { useStore } from './lib/store'
import Home from './pages/Home'

const BMI = lazy(() => import('./pages/BMI'))
const Goals = lazy(() => import('./pages/Goals'))
const Body3D = lazy(() => import('./pages/Body3D'))
const Workout = lazy(() => import('./pages/Workout'))
const Diet = lazy(() => import('./pages/Diet'))
const Challenge = lazy(() => import('./pages/Challenge'))
const Tracker = lazy(() => import('./pages/Tracker'))
const ProgressPage = lazy(() => import('./pages/Progress'))
const Assistant = lazy(() => import('./pages/Assistant'))
const ProfilePage = lazy(() => import('./pages/Profile'))

export const NAV = [
  { to: '/', label: 'Home', icon: House },
  { to: '/bmi', label: 'BMI Calculator', icon: Calculator },
  { to: '/goals', label: 'Fitness Goals', icon: Target },
  { to: '/body', label: '3D Body Model', icon: PersonStanding },
  { to: '/workout', label: 'Workout Planner', icon: Dumbbell },
  { to: '/diet', label: 'Diet Planner', icon: Salad },
  { to: '/challenge', label: '30-Day Challenge', icon: CalendarDays },
  { to: '/tracker', label: 'Daily Tracker', icon: SquareCheck },
  { to: '/progress', label: 'Progress Reports', icon: ChartLine },
  { to: '/assistant', label: 'AI Fitness Assistant', icon: Bot },
  { to: '/profile', label: 'Profile', icon: User },
]

const MOBILE = ['/', '/body', '/challenge', '/tracker', '/assistant']

function Logo() {
  const gid = useId().replace(/:/g, '')
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden="true"><defs><linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#22c55e" /><stop offset="1" stopColor="#3b82f6" /></linearGradient></defs><rect width="64" height="64" rx="14" fill="#0a0a0a" /><path d="M14 34h8l5-12 8 22 5-14 3 4h7" fill="none" stroke={`url(#${gid})`} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div className="leading-tight">
        <div className="text-[15px] font-extrabold tracking-tight">FitTrack <span className="bg-gradient-to-r from-green-500 to-blue-500 bg-clip-text text-transparent">AI</span></div>
        <div className="muted text-[10px] font-medium">Smart BMI · Workout · Diet</div>
      </div>
    </div>
  )
}

export default function App() {
  const { state, setTheme, cloud } = useStore()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [loc.pathname])
  const dark = state.theme === 'dark'

  const navList = (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} data-testid={`nav-${to.slice(1) || 'home'}`}
          className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-gradient-to-r from-green-500/15 to-blue-500/15 text-green-700 ring-1 ring-green-500/30 dark:text-green-300' : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900'}`}>
          <Icon className="h-[18px] w-[18px]" />{label}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-full">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-zinc-200 bg-white/80 p-4 backdrop-blur dark:border-zinc-900 dark:bg-zinc-950/80 lg:flex">
        <div className="mb-6 px-2"><Logo /></div>
        <div className="flex-1 overflow-y-auto">{navList}</div>
        <div className="mt-4 space-y-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <button className="btn-ghost w-full" onClick={() => setTheme(dark ? 'light' : 'dark')} data-testid="theme-toggle">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}{dark ? 'Light mode' : 'Dark mode'}
          </button>
          <div className="muted flex items-center gap-1.5 px-1 text-[11px]">
            <Cloud className="h-3.5 w-3.5" />{cloud.enabled ? (cloud.user ? `Synced: ${cloud.user}` : 'Cloud sync available – sign in on Profile') : 'Saved on this device'}
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200 bg-white/85 px-4 py-3 backdrop-blur dark:border-zinc-900 dark:bg-black/80 lg:hidden">
        <Logo />
        <div className="flex gap-2">
          <button aria-label="Toggle theme" className="btn-ghost !px-3" onClick={() => setTheme(dark ? 'light' : 'dark')}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          <button aria-label="Open menu" data-testid="menu-btn" className="btn-ghost !px-3" onClick={() => setOpen(true)}><Menu className="h-4 w-4" /></button>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-72 overflow-y-auto bg-white p-4 shadow-2xl dark:bg-zinc-950 fade-in">
            <div className="mb-4 flex items-center justify-between"><Logo /><button aria-label="Close menu" className="btn-ghost !px-3" onClick={() => setOpen(false)}><X className="h-4 w-4" /></button></div>
            {navList}
          </div>
        </div>
      )}

      <main className="px-4 pb-28 pt-5 lg:ml-64 lg:px-8 lg:pb-10 lg:pt-8">
        <div className="mx-auto max-w-6xl">
          <Suspense fallback={<div className="muted py-20 text-center text-sm">Loading…</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/bmi" element={<BMI />} />
              <Route path="/goals" element={<Goals />} />
              <Route path="/body" element={<Body3D />} />
              <Route path="/workout" element={<Workout />} />
              <Route path="/diet" element={<Diet />} />
              <Route path="/challenge" element={<Challenge />} />
              <Route path="/tracker" element={<Tracker />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/assistant" element={<Assistant />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
          <footer className="muted mt-12 border-t border-zinc-200 pt-4 text-center text-[11px] dark:border-zinc-900">
            FitTrack AI provides general fitness guidance, not medical advice. BMI is a screening tool, not a diagnosis. Consult a doctor before starting a new programme if you have any medical condition.
          </footer>
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-zinc-200 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-zinc-900 dark:bg-black/90 lg:hidden">
        {NAV.filter((n) => MOBILE.includes(n.to)).map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${isActive ? 'text-green-600 dark:text-green-400' : 'text-zinc-500'}`}>
            <Icon className="h-5 w-5" />{label.replace('AI Fitness ', '').replace(' Model', '').replace('30-Day ', '').replace('Daily ', '')}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
