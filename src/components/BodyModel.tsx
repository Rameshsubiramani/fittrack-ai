import { useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { OrbitControls, RoundedBox } from '@react-three/drei'
import type { Group } from 'three'
import type { OrbitControls as OrbitImpl } from 'three-stdlib'
import type { MuscleId } from '../lib/types'

type V3 = [number, number, number]

interface Ctx { selected: MuscleId | null; hovered: MuscleId | null; focus: MuscleId[]; onSelect: (m: MuscleId) => void; onHover: (m: MuscleId | null) => void }

const COLORS = { muscle: '#c96a5b', selected: '#22c55e', hover: '#3b82f6', focus: '#e0a458', base: '#a8a29e' }

function Muscle({ id, ctx, position, rotation, scale, children, box }: { id: MuscleId; ctx: Ctx; position: V3; rotation?: V3; scale?: V3; children?: ReactNode; box?: V3 }) {
  const sel = ctx.selected === id, hov = ctx.hovered === id, foc = ctx.focus.includes(id)
  const color = sel ? COLORS.selected : hov ? COLORS.hover : foc ? COLORS.focus : COLORS.muscle
  const props = {
    position, rotation, scale, castShadow: true, name: id,
    onClick: (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); ctx.onSelect(id) },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); ctx.onHover(id); document.body.style.cursor = 'pointer' },
    onPointerOut: () => { ctx.onHover(null); document.body.style.cursor = '' },
  }
  const mat = <meshStandardMaterial color={color} roughness={0.55} metalness={0.05} emissive={sel ? '#16a34a' : hov ? '#1d4ed8' : '#000000'} emissiveIntensity={sel || hov ? 0.35 : 0} />
  if (box) return <RoundedBox args={box} radius={0.012} smoothness={3} {...props}>{mat}</RoundedBox>
  return <mesh {...props}>{children}{mat}</mesh>
}

/** Renders a muscle on both sides of the body (mirrored on X). */
function Pair(props: { id: MuscleId; ctx: Ctx; position: V3; rotation?: V3; scale?: V3; children?: ReactNode }) {
  const [x, y, z] = props.position
  const r = props.rotation ?? [0, 0, 0]
  return (
    <>
      <Muscle {...props} position={[x, y, z]} rotation={r} />
      <Muscle {...props} position={[-x, y, z]} rotation={[r[0], -r[1], -r[2]]} />
    </>
  )
}

function Base({ position, rotation, scale, children }: { position: V3; rotation?: V3; scale?: V3; children: ReactNode }) {
  return <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow onClick={(e) => e.stopPropagation()} onPointerOver={(e) => e.stopPropagation()}>{children}<meshStandardMaterial color={COLORS.base} roughness={0.75} /></mesh>
}

function Humanoid({ ctx, view }: { ctx: Ctx; view: 'front' | 'back' }) {
  const g = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!g.current) return
    const target = view === 'front' ? 0 : Math.PI
    g.current.rotation.y += (target - g.current.rotation.y) * Math.min(1, dt * 6)
  })
  const cap = (r: number, l: number) => <capsuleGeometry args={[r, l, 8, 16]} />
  const sph = (r: number) => <sphereGeometry args={[r, 24, 18]} />
  return (
    <group ref={g} position={[0, -0.9, 0]}>
      {/* ---------- base skeleton / skin ---------- */}
      <Base position={[0, 1.66, 0]} scale={[0.9, 1.1, 1]}>{sph(0.105)}</Base>
      <Base position={[0, 1.53, 0]}><cylinderGeometry args={[0.048, 0.055, 0.1, 16]} /></Base>
      <Base position={[0, 1.24, 0]} scale={[1.25, 1, 0.72]}>{cap(0.14, 0.3)}</Base>
      <Base position={[0, 0.96, 0]} scale={[1.75, 0.95, 1.1]}>{sph(0.1)}</Base>
      {[1, -1].map((s) => (
        <group key={s}>
          <Base position={[0.245 * s, 1.28, 0]}>{cap(0.043, 0.22)}</Base>
          <Base position={[0.268 * s, 0.995, 0]}>{cap(0.034, 0.18)}</Base>
          <Base position={[0.275 * s, 0.83, 0.005]} scale={[0.8, 1.2, 0.5]}>{sph(0.045)}</Base>
          <Base position={[0.1 * s, 0.71, 0]}>{cap(0.074, 0.3)}</Base>
          <Base position={[0.1 * s, 0.3, 0]}>{cap(0.05, 0.36)}</Base>
          <Base position={[0.1 * s, 0.035, 0.045]}><boxGeometry args={[0.085, 0.06, 0.22]} /></Base>
        </group>
      ))}

      {/* ---------- clickable muscle groups ---------- */}
      {/* chest */}
      <Pair id="chest" ctx={ctx} position={[0.078, 1.355, 0.085]} scale={[1.2, 0.82, 0.5]}>{sph(0.085)}</Pair>
      {/* shoulders (deltoids) */}
      <Pair id="shoulders" ctx={ctx} position={[0.22, 1.425, 0]} scale={[1, 1.15, 1.05]}>{sph(0.066)}</Pair>
      {/* biceps */}
      <Pair id="biceps" ctx={ctx} position={[0.247, 1.285, 0.03]} scale={[1, 1, 0.9]}>{cap(0.038, 0.13)}</Pair>
      {/* triceps */}
      <Pair id="triceps" ctx={ctx} position={[0.247, 1.3, -0.03]} scale={[1, 1, 0.9]}>{cap(0.04, 0.14)}</Pair>
      {/* forearms */}
      <Pair id="forearms" ctx={ctx} position={[0.268, 1.02, 0.008]} scale={[1.05, 1, 1.1]}>{cap(0.037, 0.14)}</Pair>
      {/* abs – 3x2 blocks */}
      {[1.255, 1.17, 1.085].flatMap((y) => [0.036, -0.036].map((x) => (
        <Muscle key={`${x}${y}`} id="abs" ctx={ctx} position={[x, y, 0.098]} box={[0.062, 0.07, 0.035]} />
      )))}
      {/* obliques */}
      <Pair id="obliques" ctx={ctx} position={[0.118, 1.15, 0.05]} rotation={[0, 0.5, 0.12]} scale={[0.7, 1, 0.55]}>{cap(0.045, 0.12)}</Pair>
      {/* back: traps, rhomboids, erectors */}
      <Muscle id="back" ctx={ctx} position={[0, 1.44, -0.055]} scale={[1.7, 0.75, 0.7]}>{sph(0.09)}</Muscle>
      <Muscle id="back" ctx={ctx} position={[0, 1.33, -0.098]} box={[0.13, 0.12, 0.04]} />
      <Pair id="back" ctx={ctx} position={[0.035, 1.1, -0.095]}>{cap(0.028, 0.18)}</Pair>
      {/* lats */}
      <Pair id="lats" ctx={ctx} position={[0.105, 1.25, -0.075]} rotation={[0, 0, -0.28]} scale={[1, 1, 0.5]}>{cap(0.058, 0.17)}</Pair>
      {/* glutes */}
      <Pair id="glutes" ctx={ctx} position={[0.075, 0.91, -0.072]} scale={[1, 1.05, 0.8]}>{sph(0.078)}</Pair>
      {/* quadriceps */}
      <Pair id="quadriceps" ctx={ctx} position={[0.1, 0.72, 0.03]} scale={[1.05, 1, 0.8]}>{cap(0.068, 0.25)}</Pair>
      {/* hamstrings */}
      <Pair id="hamstrings" ctx={ctx} position={[0.1, 0.7, -0.033]} scale={[1, 1, 0.8]}>{cap(0.064, 0.23)}</Pair>
      {/* calves */}
      <Pair id="calves" ctx={ctx} position={[0.1, 0.37, -0.025]} scale={[1, 1, 0.9]}>{cap(0.05, 0.14)}</Pair>
    </group>
  )
}

export default function BodyModel({ selected, focus, onSelect, view, onHover, hovered }: {
  selected: MuscleId | null; focus: MuscleId[]; onSelect: (m: MuscleId) => void; view: 'front' | 'back'; hovered: MuscleId | null; onHover: (m: MuscleId | null) => void
}) {
  const controls = useRef<OrbitImpl>(null)
  const [, setTick] = useState(0)
  const ctx: Ctx = { selected, hovered, focus, onSelect, onHover }
  return (
    <Canvas shadows camera={{ position: [0, 0.05, 2.75], fov: 40 }} dpr={[1, 2]} onPointerMissed={() => setTick((t) => t + 1)} gl={{ preserveDrawingBuffer: true, antialias: true }}>
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#ffffff', '#1f2937', 0.6]} />
      <directionalLight position={[2, 3, 3]} intensity={1.3} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-2, 2, -3]} intensity={0.7} color="#93c5fd" />
      <pointLight position={[0, 1, 2]} intensity={0.4} color="#86efac" />
      <Humanoid ctx={ctx} view={view} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]} receiveShadow>
        <circleGeometry args={[0.7, 48]} />
        <meshStandardMaterial color="#22c55e" transparent opacity={0.12} />
      </mesh>
      <OrbitControls ref={controls} enablePan={false} minDistance={1.3} maxDistance={4.5} target={[0, 0, 0]} />
    </Canvas>
  )
}
