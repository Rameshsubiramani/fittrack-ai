import { useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import type { Pattern } from '../data/exercises'
import type { MuscleId } from '../lib/types'

type P = [number, number]
interface Pose { h: P; n: P; p: P; k1: P; f1: P; k2: P; f2: P; e1: P; w1: P; e2: P; w2: P }

const stand: Pose = { h: [50, 14], n: [50, 24], p: [50, 54], k1: [49, 73], f1: [48, 92], k2: [52, 73], f2: [53, 92], e1: [48, 39], w1: [48, 54], e2: [52, 39], w2: [52, 54] }
const mk = (o: Partial<Pose>, base: Pose = stand): Pose => ({ ...base, ...o })
const front: Pose = { h: [50, 14], n: [50, 24], p: [50, 54], k1: [45, 73], f1: [44, 92], k2: [55, 73], f2: [56, 92], e1: [40, 39], w1: [38, 54], e2: [60, 39], w2: [62, 54] }

const POSES: Record<Pattern, [Pose, Pose]> = {
  squat: [mk({ e1: [60, 32], w1: [70, 33], e2: [60, 32], w2: [70, 33] }), { h: [60, 37], n: [56, 46], p: [38, 66], k1: [60, 71], f1: [50, 92], k2: [62, 72], f2: [52, 92], e1: [66, 50], w1: [78, 50], e2: [66, 50], w2: [78, 50] }],
  lunge: [stand, { h: [50, 28], n: [50, 38], p: [50, 64], k1: [64, 74], f1: [64, 92], k2: [42, 84], f2: [28, 92], e1: [48, 52], w1: [48, 66], e2: [52, 52], w2: [52, 66] }],
  push: [
    { h: [22, 54], n: [30, 58], p: [62, 70], k1: [76, 80], f1: [90, 90], k2: [76, 80], f2: [90, 90], e1: [31, 74], w1: [30, 90], e2: [31, 74], w2: [30, 90] },
    { h: [21, 76], n: [30, 79], p: [62, 83], k1: [76, 87], f1: [90, 90], k2: [76, 87], f2: [90, 90], e1: [42, 82], w1: [30, 90], e2: [42, 82], w2: [30, 90] },
  ],
  press: [mk({ e1: [40, 34], w1: [40, 22], e2: [60, 34], w2: [60, 22] }, front), mk({ e1: [42, 12], w1: [44, 2], e2: [58, 12], w2: [56, 2] }, front)],
  pull: [
    { h: [50, 28], n: [50, 36], p: [50, 64], k1: [49, 80], f1: [48, 96], k2: [52, 80], f2: [53, 96], e1: [42, 22], w1: [42, 7], e2: [58, 22], w2: [58, 7] },
    { h: [50, 6], n: [50, 16], p: [50, 44], k1: [49, 60], f1: [48, 76], k2: [52, 60], f2: [53, 76], e1: [36, 20], w1: [42, 7], e2: [64, 20], w2: [58, 7] },
  ],
  row: [
    { h: [28, 36], n: [36, 40], p: [62, 54], k1: [58, 72], f1: [60, 92], k2: [60, 72], f2: [62, 92], e1: [36, 56], w1: [36, 70], e2: [37, 56], w2: [37, 70] },
    { h: [28, 36], n: [36, 40], p: [62, 54], k1: [58, 72], f1: [60, 92], k2: [60, 72], f2: [62, 92], e1: [52, 38], w1: [44, 52], e2: [53, 38], w2: [45, 52] },
  ],
  hinge: [mk({ e1: [52, 39], w1: [53, 54], e2: [52, 39], w2: [53, 54] }), { h: [22, 42], n: [30, 46], p: [58, 54], k1: [56, 73], f1: [52, 92], k2: [58, 73], f2: [54, 92], e1: [31, 62], w1: [33, 76], e2: [32, 62], w2: [34, 76] }],
  curl: [mk({ e1: [52, 40], w1: [54, 56], e2: [52, 40], w2: [54, 56] }), mk({ e1: [52, 40], w1: [62, 28], e2: [52, 40], w2: [62, 28] })],
  extension: [mk({ e1: [55, 10], w1: [45, 22], e2: [55, 10], w2: [45, 22] }), mk({ e1: [55, 10], w1: [58, 1], e2: [55, 10], w2: [58, 1] })],
  raise: [front, mk({ e1: [34, 27], w1: [22, 25], e2: [66, 27], w2: [78, 25] }, front)],
  plank: [
    { h: [22, 70], n: [30, 74], p: [62, 76], k1: [76, 82], f1: [90, 90], k2: [76, 82], f2: [90, 90], e1: [30, 90], w1: [40, 90], e2: [30, 90], w2: [40, 90] },
    { h: [22, 69], n: [30, 73], p: [62, 74], k1: [76, 81], f1: [90, 90], k2: [76, 81], f2: [90, 90], e1: [30, 90], w1: [40, 90], e2: [30, 90], w2: [40, 90] },
  ],
  crunch: [
    { h: [18, 84], n: [27, 86], p: [58, 88], k1: [70, 72], f1: [82, 90], k2: [70, 72], f2: [82, 90], e1: [22, 78], w1: [16, 80], e2: [22, 78], w2: [16, 80] },
    { h: [32, 66], n: [38, 73], p: [58, 88], k1: [70, 72], f1: [82, 90], k2: [70, 72], f2: [82, 90], e1: [34, 64], w1: [27, 62], e2: [34, 64], w2: [27, 62] },
  ],
  twist: [
    { h: [46, 40], n: [48, 50], p: [52, 80], k1: [66, 68], f1: [80, 84], k2: [66, 68], f2: [80, 84], e1: [38, 62], w1: [32, 70], e2: [40, 64], w2: [34, 72] },
    { h: [46, 40], n: [48, 50], p: [52, 80], k1: [66, 68], f1: [80, 84], k2: [66, 68], f2: [80, 84], e1: [58, 62], w1: [66, 70], e2: [60, 64], w2: [68, 72] },
  ],
  calf: [stand, { h: [50, 9], n: [50, 19], p: [50, 49], k1: [49, 68], f1: [48, 88], k2: [52, 68], f2: [53, 88], e1: [48, 34], w1: [48, 49], e2: [52, 34], w2: [52, 49] }],
  bridge: [
    { h: [18, 86], n: [26, 87], p: [54, 89], k1: [66, 72], f1: [76, 90], k2: [66, 72], f2: [76, 90], e1: [36, 90], w1: [46, 90], e2: [36, 90], w2: [46, 90] },
    { h: [18, 86], n: [26, 85], p: [52, 72], k1: [66, 66], f1: [76, 90], k2: [66, 66], f2: [76, 90], e1: [36, 90], w1: [46, 90], e2: [36, 90], w2: [46, 90] },
  ],
  grip: [mk({ k1: [56, 73], f1: [60, 92], k2: [45, 73], f2: [40, 92], e1: [50, 40], w1: [50, 56], e2: [51, 40], w2: [51, 56] }), mk({ k1: [45, 73], f1: [40, 92], k2: [56, 73], f2: [60, 92], e1: [50, 40], w1: [50, 56], e2: [51, 40], w2: [51, 56] })],
}

const LOADED = new Set<Pattern>(['curl', 'press', 'raise', 'row', 'hinge', 'grip', 'extension'])
const pts = (...p: P[]) => p.map((x) => x.join(',')).join(' ')

export default function ExerciseAnim({ pattern, muscle, size = 140 }: { pattern: Pattern; muscle: MuscleId; size?: number }) {
  const [a, b] = POSES[pattern]
  const ref = useRef<SVGSVGElement>(null)
  const [playing, setPlaying] = useState(true)
  const torso = ['chest', 'abs', 'obliques', 'back', 'lats'].includes(muscle)
  const arms = ['shoulders', 'biceps', 'triceps', 'forearms'].includes(muscle)
  const legs = ['glutes', 'quadriceps', 'hamstrings', 'calves'].includes(muscle)
  const hi = '#22c55e', base = 'currentColor'
  const dur = pattern === 'plank' ? '3s' : '2.4s'
  const anim = (attr: string, va: string, vb: string) => <animate attributeName={attr} values={`${va};${vb};${va}`} dur={dur} repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
  const line = (A: P[], B: P[], on: boolean, k: string) => (
    <polyline key={k} points={pts(...A)} fill="none" stroke={on ? hi : base} strokeWidth={on ? 5 : 4} strokeLinecap="round" strokeLinejoin="round">{anim('points', pts(...A), pts(...B))}</polyline>
  )
  const circ = (A: P, B: P, r: number, fill: string, k: string) => (
    <circle key={k} cx={A[0]} cy={A[1]} r={r} fill={fill}>{anim('cx', String(A[0]), String(B[0]))}{anim('cy', String(A[1]), String(B[1]))}</circle>
  )
  return (
    <div className="relative rounded-xl bg-gradient-to-br from-zinc-100 to-zinc-200 text-zinc-500 dark:from-zinc-900 dark:to-zinc-950 dark:text-zinc-400" style={{ width: size, height: size }}>
      <svg ref={ref} viewBox="0 -4 100 104" width={size} height={size} aria-label={`${pattern} movement animation`}>
        <line x1="5" y1="93" x2="95" y2="93" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.5" />
        {pattern === 'pull' && <line x1="25" y1="6" x2="75" y2="6" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />}
        {line([a.n, a.e2, a.w2], [b.n, b.e2, b.w2], arms, 'a2')}
        {line([a.p, a.k2, a.f2], [b.p, b.k2, b.f2], legs, 'l2')}
        {line([a.n, a.p], [b.n, b.p], torso, 't')}
        {line([a.p, a.k1, a.f1], [b.p, b.k1, b.f1], legs, 'l1')}
        {line([a.n, a.e1, a.w1], [b.n, b.e1, b.w1], arms, 'a1')}
        {circ(a.h, b.h, 6.5, 'currentColor', 'h')}
        {LOADED.has(pattern) && circ(a.w1, b.w1, 3.2, '#3b82f6', 'd1')}
        {LOADED.has(pattern) && circ(a.w2, b.w2, 3.2, '#3b82f6', 'd2')}
      </svg>
      <button type="button" aria-label={playing ? 'Pause animation' : 'Play animation'} className="absolute bottom-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-white/80 text-zinc-700 shadow dark:bg-zinc-800 dark:text-zinc-200"
        onClick={() => { const s = ref.current; if (!s) return; if (playing) s.pauseAnimations(); else s.unpauseAnimations(); setPlaying(!playing) }}>
        {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
      </button>
    </div>
  )
}
