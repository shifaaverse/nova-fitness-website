import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { cn } from '@/lib/cn'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import type { DeviceTier } from '@/hooks/useMediaQuery'

const LIME = new THREE.Color('#8fe619')
const WHITE = new THREE.Color('#f5f5f5')

interface FieldConfig {
  count: number
  maxConnections: number
  linkDistance: number
  dpr: [number, number]
}

const TIER_CONFIG: Record<DeviceTier, FieldConfig> = {
  desktop: { count: 150, maxConnections: 5, linkDistance: 2.1, dpr: [1, 2] },
  tablet: { count: 80, maxConnections: 4, linkDistance: 2.3, dpr: [1, 1.5] },
  mobile: { count: 34, maxConnections: 3, linkDistance: 2.6, dpr: [1, 1] },
}

function isWebglAvailable() {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

interface FieldProps {
  config: FieldConfig
  interactive: boolean
  intensify: boolean
  reducedMotion: boolean
}

function Field({ config, interactive, intensify, reducedMotion }: FieldProps) {
  const { viewport } = useThree()
  const groupRef = useRef<THREE.Group>(null)
  const pointsRef = useRef<THREE.Points>(null)
  const linesRef = useRef<THREE.LineSegments>(null)
  const frameCount = useRef(0)
  const convergence = useRef(0)
  const pointerTarget = useRef(new THREE.Vector2(0, 0))
  const pointerSmoothed = useRef(new THREE.Vector2(0, 0))

  const { count, maxConnections, linkDistance } = config

  const { base, velocities, colors, connectionsUsed, lineArray } = useMemo(() => {
    const base = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      base[i * 3] = Math.random() * 2 - 1
      base[i * 3 + 1] = Math.random() * 2 - 1
      base[i * 3 + 2] = (Math.random() * 2 - 1) * 1.3
      velocities[i * 3] = (Math.random() - 0.5) * 0.05
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.05
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02
      const accent = Math.random() < 0.18
      const c = accent ? LIME : WHITE
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    const connectionsUsed = new Uint8Array(count)
    const lineArray = new Float32Array(count * maxConnections * 3)
    return { base, velocities, colors, connectionsUsed, lineArray }
  }, [count, maxConnections])

  useFrame((state, rawDelta) => {
    const posAttr = pointsRef.current?.geometry.attributes.position as THREE.BufferAttribute | undefined
    const lineAttr = linesRef.current?.geometry.attributes.position as THREE.BufferAttribute | undefined
    if (!posAttr || !lineAttr) return

    const delta = Math.min(rawDelta, 1 / 30)
    const drift = reducedMotion ? 0.08 : 1
    const halfW = (viewport.width / 2) * 1.15
    const halfH = (viewport.height / 2) * 1.15
    const out = posAttr.array as Float32Array

    convergence.current = THREE.MathUtils.lerp(convergence.current, intensify ? 0.32 : 0, 0.02)

    if (interactive && !reducedMotion) {
      pointerTarget.current.set(state.pointer.x * halfW, state.pointer.y * halfH)
      pointerSmoothed.current.lerp(pointerTarget.current, 0.055)
    }

    for (let i = 0; i < count; i++) {
      const ix = i * 3
      base[ix] += velocities[ix] * delta * 10 * drift
      base[ix + 1] += velocities[ix + 1] * delta * 10 * drift
      base[ix + 2] += velocities[ix + 2] * delta * 10 * drift

      if (base[ix] > 1) base[ix] = -1
      else if (base[ix] < -1) base[ix] = 1
      if (base[ix + 1] > 1) base[ix + 1] = -1
      else if (base[ix + 1] < -1) base[ix + 1] = 1
      if (base[ix + 2] > 1.3) base[ix + 2] = -1.3
      else if (base[ix + 2] < -1.3) base[ix + 2] = 1.3

      let x = base[ix] * halfW
      let y = base[ix + 1] * halfH
      const z = base[ix + 2]

      if (interactive && !reducedMotion) {
        const dx = x - pointerSmoothed.current.x
        const dy = y - pointerSmoothed.current.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const influence = 1.7
        if (dist < influence && dist > 0.0001) {
          const force = (1 - dist / influence) * 0.55
          x += (dx / dist) * force
          y += (dy / dist) * force
        }
      }

      if (convergence.current > 0.001) {
        x *= 1 - convergence.current * 0.22
        y *= 1 - convergence.current * 0.22
      }

      out[ix] = x
      out[ix + 1] = y
      out[ix + 2] = z
    }
    posAttr.needsUpdate = true

    if (groupRef.current && interactive && !reducedMotion) {
      const tx = state.pointer.y * 0.07
      const ty = state.pointer.x * 0.07
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, tx, 0.035)
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, ty, 0.035)
    }

    frameCount.current++
    if (frameCount.current % 2 === 0) {
      connectionsUsed.fill(0)
      let write = 0
      const maxDistSq = linkDistance * linkDistance
      for (let i = 0; i < count; i++) {
        if (connectionsUsed[i] >= maxConnections) continue
        const ix = i * 3
        for (let j = i + 1; j < count; j++) {
          if (connectionsUsed[j] >= maxConnections) continue
          const jx = j * 3
          const dx = out[ix] - out[jx]
          const dy = out[ix + 1] - out[jx + 1]
          const dz = out[ix + 2] - out[jx + 2]
          const distSq = dx * dx + dy * dy + dz * dz
          if (distSq < maxDistSq) {
            const lineArr = lineAttr.array as Float32Array
            lineArr[write++] = out[ix]
            lineArr[write++] = out[ix + 1]
            lineArr[write++] = out[ix + 2]
            lineArr[write++] = out[jx]
            lineArr[write++] = out[jx + 1]
            lineArr[write++] = out[jx + 2]
            connectionsUsed[i]++
            connectionsUsed[j]++
            if (connectionsUsed[i] >= maxConnections) break
          }
        }
      }
      lineAttr.needsUpdate = true
      linesRef.current!.geometry.setDrawRange(0, write / 3)
    }

    const pointsMaterial = pointsRef.current?.material as THREE.PointsMaterial | undefined
    const linesMaterial = linesRef.current?.material as THREE.LineBasicMaterial | undefined
    if (pointsMaterial) pointsMaterial.opacity = 0.75 + convergence.current * 0.2
    if (linesMaterial) linesMaterial.opacity = 0.1 + convergence.current * 0.12
  })

  return (
    <group ref={groupRef}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[base.slice(), 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.045}
          vertexColors
          transparent
          opacity={0.75}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[lineArray, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          color="#8fe619"
          transparent
          opacity={0.1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  )
}

interface ConstellationFieldProps {
  className?: string
  tier: DeviceTier
  intensify?: boolean
  interactive?: boolean
}

export function ConstellationField({
  className,
  tier,
  intensify = false,
  interactive = true,
}: ConstellationFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(true)
  const [webglOk] = useState(isWebglAvailable)
  const reducedMotion = usePrefersReducedMotion()
  const config = TIER_CONFIG[tier]
  const [dpr, setDpr] = useState<[number, number]>(config.dpr)

  useEffect(() => {
    setDpr(config.dpr)
  }, [config.dpr])

  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: '200px 0px',
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  if (!webglOk) {
    return (
      <div
        ref={containerRef}
        aria-hidden
        className={cn('pointer-events-none', className)}
        style={{
          background:
            'radial-gradient(circle at 30% 20%, rgba(143,230,25,0.10), transparent 60%), radial-gradient(circle at 75% 70%, rgba(143,230,25,0.06), transparent 55%)',
        }}
      />
    )
  }

  return (
    <div ref={containerRef} aria-hidden className={cn('pointer-events-none', className)}>
      <Canvas
        dpr={dpr}
        gl={{ antialias: true, alpha: true, powerPreference: tier === 'mobile' ? 'low-power' : 'default' }}
        camera={{ position: [0, 0, 6], fov: 50 }}
        frameloop={inView ? 'always' : 'never'}
      >
        <PerformanceMonitor
          onIncline={() => setDpr(config.dpr)}
          onDecline={() => setDpr([1, Math.max(1, config.dpr[0])])}
        />
        <Field config={config} interactive={interactive} intensify={intensify} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  )
}
