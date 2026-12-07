import { Suspense, useMemo, useRef, useState, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, RoundedBox, Stars } from '@react-three/drei'
import * as THREE from 'three'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (c.getContext('webgl') || c.getContext('experimental-webgl')),
    )
  } catch {
    return false
  }
}

function Core() {
  const group = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Mesh>(null)
  const ring = useRef<THREE.Mesh>(null)
  const { pointer } = useThree()

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.x * 0.5, 3, delta)
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.y * 0.35, 3, delta)
    }
    if (inner.current) {
      inner.current.rotation.y += delta * 0.35
      inner.current.rotation.x = Math.sin(t * 0.4) * 0.2
    }
    if (ring.current) {
      ring.current.rotation.z += delta * 0.25
      ring.current.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.3) * 0.12
    }
  })

  return (
    <group ref={group}>
      <mesh ref={inner}>
        <icosahedronGeometry args={[1.35, 1]} />
        <meshStandardMaterial
          color="#121215"
          metalness={0.9}
          roughness={0.15}
          emissive="#ffb224"
          emissiveIntensity={0.08}
          flatShading
        />
      </mesh>
      <mesh scale={1.02}>
        <icosahedronGeometry args={[1.36, 1]} />
        <meshBasicMaterial color="#ffb224" wireframe transparent opacity={0.55} />
      </mesh>
      <mesh ref={ring} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[2.15, 0.012, 16, 160]} />
        <meshBasicMaterial color="#ff5c35" transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[Math.PI / 1.7, 0.4, 0]}>
        <torusGeometry args={[2.55, 0.008, 12, 160]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.16} />
      </mesh>
      <CoreSatellites />
    </group>
  )
}

function Panel({
  position,
  rotation,
  accent,
}: {
  position: [number, number, number]
  rotation: [number, number, number]
  accent: string
}) {
  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.9}>
      <group position={position} rotation={rotation}>
        <RoundedBox args={[1.5, 0.98, 0.06]} radius={0.07} smoothness={4}>
          <meshStandardMaterial color="#16161a" metalness={0.6} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[1.34, 0.82]} />
          <meshBasicMaterial color={accent} transparent opacity={0.1} />
        </mesh>
        <mesh position={[-0.42, 0.22, 0.045]}>
          <planeGeometry args={[0.42, 0.045]} />
          <meshBasicMaterial color={accent} />
        </mesh>
        <mesh position={[-0.3, 0.06, 0.045]}>
          <planeGeometry args={[0.66, 0.03]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.45} />
        </mesh>
        <mesh position={[-0.36, -0.08, 0.045]}>
          <planeGeometry args={[0.54, 0.028]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.28} />
        </mesh>
        <mesh position={[0.18, -0.24, 0.045]}>
          <planeGeometry args={[0.36, 0.1]} />
          <meshBasicMaterial color={accent} transparent opacity={0.9} />
        </mesh>
      </group>
    </Float>
  )
}

function CoreSatellites() {
  const items = useMemo(
    () => [
      { position: [-1.85, 1.15, 0.6] as [number, number, number], rotation: [0.05, 0.55, 0.04] as [number, number, number], accent: '#ffb224' },
      { position: [1.95, 0.75, -0.4] as [number, number, number], rotation: [0.02, -0.6, -0.06] as [number, number, number], accent: '#8b7bff' },
      { position: [-1.6, -1.35, -0.5] as [number, number, number], rotation: [-0.04, 0.45, 0.08] as [number, number, number], accent: '#35d0ba' },
      { position: [1.75, -1.15, 0.5] as [number, number, number], rotation: [0.03, -0.5, -0.03] as [number, number, number], accent: '#ff5c35' },
    ],
    [],
  )
  return (
    <>
      {items.map((it, i) => (
        <Panel key={i} {...it} />
      ))}
    </>
  )
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#fff4e0" />
      <pointLight position={[-6, -2, 2]} intensity={38} color="#ff5c35" distance={14} />
      <pointLight position={[5, 3, -2]} intensity={30} color="#8b7bff" distance={14} />
      <Suspense fallback={null}>
        <Core />
        <Stars radius={30} depth={24} count={1400} factor={3.2} saturation={0} fade speed={0.6} />
      </Suspense>
    </>
  )
}

export default function Hero3D({ accent = '#ffb224' }: { accent?: string }) {
  const [ok, setOk] = useState<boolean | null>(null)
  useEffect(() => setOk(hasWebGL()), [])

  if (ok === false) {
    return (
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,178,36,.22),transparent_65%)] blur-2xl" />
        <div className="absolute left-[30%] top-[35%] h-40 w-40 animate-float rotate-12 border border-white/10 bg-white/[0.03]" />
        <div className="absolute left-[62%] top-[52%] h-32 w-32 animate-float border border-white/10 bg-white/[0.03]" />
      </div>
    )
  }

  return (
    <div className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <Scene />
      </Canvas>
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(circle at 70% 40%, ${accent}14, transparent 55%)` }}
      />
    </div>
  )
}
