/**
 * Atmosphere and stage effects. All opacities/intensities are written by the scene director
 * every frame through the refs these components expose — none of them re-render on scroll.
 */
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MeshReflectorMaterial } from '@react-three/drei'
import { radialTexture, smokeTexture } from './textures'

// ── red light trail behind the tyre ────────────────────────────────────────

const arcVertex = /* glsl */ `
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normal);
    vFacing = abs(dot(n, normalize(-mv.xyz)));
    gl_Position = projectionMatrix * mv;
  }
`
const arcFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uSoft;
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    float u = vUv.x;
    float fade = smoothstep(0.0, 0.45, u) * smoothstep(1.0, 0.82, u);
    float travel = 0.8 + 0.35 * smoothstep(0.0, 1.0, sin(u * 9.0 - uTime * 1.2) * 0.5 + 0.5);
    float core = pow(vFacing, uSoft);
    gl_FragColor = vec4(uColor * fade * travel * core * uOpacity, 1.0);
  }
`

export const LightArc = forwardRef(function LightArc(_, ref) {
  const { curve, layers } = useMemo(() => {
    const pts = []
    const c = new THREE.Vector2(0.3, -0.5)
    const R = 1.66
    for (let a = 190; a >= 50; a -= 10) {
      const t = THREE.MathUtils.degToRad(a)
      pts.push(new THREE.Vector3(c.x + Math.cos(t) * R, c.y + Math.sin(t) * R, -0.55 + (a - 120) * 0.002))
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    const layers = [
      { radius: 0.006, intensity: 3.2, soft: 0.6 },
      { radius: 0.03, intensity: 0.7, soft: 2.2 },
      { radius: 0.1, intensity: 0.22, soft: 3 },
    ].map((l) => ({
      ...l,
      material: new THREE.ShaderMaterial({
        vertexShader: arcVertex,
        fragmentShader: arcFragment,
        uniforms: {
          uColor: { value: new THREE.Color('#ff1a24').multiplyScalar(l.intensity) },
          uOpacity: { value: 1 },
          uTime: { value: 0 },
          uSoft: { value: l.soft },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    }))
    return { curve, layers }
  }, [])

  const group = useRef()
  useImperativeHandle(ref, () => ({
    group: group.current,
    set(opacity, time) {
      group.current.visible = opacity > 0.005
      for (const l of layers) {
        l.material.uniforms.uOpacity.value = opacity
        l.material.uniforms.uTime.value = time
      }
    },
  }))

  return (
    <group ref={group}>
      {layers.map((l, i) => (
        <mesh key={i} material={l.material} renderOrder={2}>
          <tubeGeometry args={[curve, 160, l.radius, 12, false]} />
        </mesh>
      ))}
    </group>
  )
})

// ── smoke ──────────────────────────────────────────────────────────────────

export const Smoke = forwardRef(function Smoke({ count }, ref) {
  const puffs = useMemo(() => {
    let seed = 42
    const rnd = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const map = smokeTexture()
    return Array.from({ length: count }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1
      return {
        base: new THREE.Vector3(side * (0.8 + rnd() * 2.6), -0.95 + rnd() * 0.55, -2.4 + rnd() * 3.2),
        scale: 1.8 + rnd() * 2.4,
        speed: 0.05 + rnd() * 0.08,
        phase: rnd() * Math.PI * 2,
        opacity: 0.1 + rnd() * 0.18,
        material: new THREE.SpriteMaterial({
          map,
          color: '#7a7a7a',
          transparent: true,
          depthWrite: false,
          opacity: 0,
          rotation: rnd() * Math.PI,
        }),
      }
    })
  }, [count])

  const group = useRef()
  const sprites = useRef([])
  useImperativeHandle(ref, () => ({
    group: group.current,
    set(strength, time, animate) {
      group.current.visible = strength > 0.005
      puffs.forEach((p, i) => {
        const s = sprites.current[i]
        if (!s) return
        const t = animate ? time * p.speed : 0
        s.position.set(p.base.x + Math.sin(t + p.phase) * 0.6, p.base.y + Math.sin(t * 0.7 + p.phase) * 0.08, p.base.z)
        p.material.rotation += animate ? 0.0008 : 0
        p.material.opacity = p.opacity * strength * (0.7 + 0.3 * Math.sin(t * 1.3 + p.phase))
      })
    },
  }))

  return (
    <group ref={group}>
      {puffs.map((p, i) => (
        <sprite
          key={i}
          ref={(s) => (sprites.current[i] = s)}
          material={p.material}
          position={p.base}
          scale={[p.scale * 1.6, p.scale, 1]}
          renderOrder={3}
        />
      ))}
    </group>
  )
})

// ── floor ──────────────────────────────────────────────────────────────────

export const Floor = forwardRef(function Floor({ reflector }, ref) {
  const mat = useRef()
  useImperativeHandle(ref, () => ({
    set(strength) {
      if (!mat.current) return
      if (reflector) mat.current.mixStrength = 2.2 * strength
    },
  }))
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.001, 0]}>
      <planeGeometry args={[60, 60]} />
      {reflector ? (
        <MeshReflectorMaterial
          ref={mat}
          blur={[400, 120]}
          resolution={512}
          mixBlur={1}
          mixStrength={2.2}
          mixContrast={1}
          roughness={0.9}
          depthScale={1.1}
          minDepthThreshold={0.3}
          maxDepthThreshold={1.4}
          color="#0a0a0a"
          metalness={0.6}
        />
      ) : (
        <meshStandardMaterial ref={mat} color="#070707" roughness={0.55} metalness={0.4} />
      )}
    </mesh>
  )
})

// ── floor glow + contact shadow (follow the tyre) ──────────────────────────

export const GroundFx = forwardRef(function GroundFx(_, ref) {
  const group = useRef()
  const shadowPivot = useRef()
  const { glowMat, shadowMat, spillMat } = useMemo(
    () => ({
      glowMat: new THREE.MeshBasicMaterial({
        map: radialTexture('rgba(255,30,36,1)', 'rgba(255,30,36,0)', 'glow'),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      spillMat: new THREE.MeshBasicMaterial({
        map: radialTexture('rgba(255,255,255,0.5)', 'rgba(255,255,255,0)', 'spill'),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
      shadowMat: new THREE.MeshBasicMaterial({
        map: radialTexture('rgba(0,0,0,1)', 'rgba(0,0,0,0)', 'shadow'),
        transparent: true,
        depthWrite: false,
      }),
    }),
    [],
  )

  useImperativeHandle(ref, () => ({
    set(x, z, yaw, glow) {
      group.current.position.set(x, -0.995, z)
      shadowPivot.current.rotation.y = yaw
      glowMat.opacity = 0.38 * glow
      spillMat.opacity = 0.035 * glow
    },
  }))

  return (
    <group ref={group}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.002, -0.4]} material={glowMat} renderOrder={1}>
        <planeGeometry args={[4.2, 2.4]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0.6]} material={spillMat} renderOrder={1}>
        <planeGeometry args={[7, 4]} />
      </mesh>
      <group ref={shadowPivot}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={shadowMat} renderOrder={1}>
          <planeGeometry args={[2.6, 0.95]} />
        </mesh>
      </group>
    </group>
  )
})

// ── backdrop halo (billboarded behind the tyre) ────────────────────────────

export const Halo = forwardRef(function Halo(_, ref) {
  const mesh = useRef()
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: radialTexture('rgba(120,120,125,1)', 'rgba(0,0,0,0)', 'halo'),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  useImperativeHandle(ref, () => ({ mesh: mesh.current, material: mat }))
  return (
    <mesh ref={mesh} material={mat} renderOrder={0}>
      <planeGeometry args={[10, 10]} />
    </mesh>
  )
})

// ── scanning ring across the tread (technology scene) ─────────────────────

export const ScanRing = forwardRef(function ScanRing(_, ref) {
  const group = useRef()
  const { core, glow } = useMemo(
    () => ({
      core: new THREE.MeshBasicMaterial({
        color: new THREE.Color('#ff2a36').multiplyScalar(3),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      glow: new THREE.MeshBasicMaterial({
        color: '#ff2a36',
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    }),
    [],
  )
  useImperativeHandle(ref, () => ({
    set(strength, time, animate) {
      group.current.visible = strength > 0.005
      group.current.position.z = Math.sin((animate ? time : 0) * 0.9) * 0.27
      core.opacity = strength
      glow.opacity = strength * 0.35
    },
  }))
  return (
    <group ref={group}>
      <mesh material={core}>
        <torusGeometry args={[1.006, 0.0035, 8, 160]} />
      </mesh>
      <mesh material={glow}>
        <torusGeometry args={[1.006, 0.02, 8, 160]} />
      </mesh>
    </group>
  )
})
