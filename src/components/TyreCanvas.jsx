/**
 * The ONE persistent Three.js canvas.
 *
 * Fixed behind the whole homepage; mounted once and never torn down while the page is open.
 * The <SceneDirector> reads the central story store every frame and applies the sampled
 * keyframe state to the tyre rig, camera, lights and effects. No React state changes on scroll.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { createState, prefersReducedMotion, sampleStory, story } from '../animations/scrollController'
import { SCROLL_DAMPING, getBreakpoint, qualityByBreakpoint } from '../animations/animationConfig'
import { anchorPoints, anchorPositions, emitAnchors } from '../animations/anchors'
import TyreModel from './TyreModel'
import { Floor, GroundFx, Halo, LightArc, ScanRing, Smoke } from './three/Effects'

const tmpV = new THREE.Vector3()
const tmpDir = new THREE.Vector3()

function SceneDirector({ quality }) {
  const state = useMemo(() => createState(), [])
  const reduced = useMemo(() => prefersReducedMotion(), [])

  const rig = useRef()
  const spin = useRef()
  const xray = useRef()
  const arc = useRef()
  const smoke = useRef()
  const floor = useRef()
  const ground = useRef()
  const halo = useRef()
  const scan = useRef()
  const key = useRef()
  const rim = useRef()
  const fill = useRef()
  const rake = useRef()
  const anchors = useRef({})
  const spinAngle = useRef(0)
  const prevIndex = useRef(story.current)
  const announced = useRef(false)

  // Three.js objects are mutated imperatively here, taken from the frame state (not React state).
  useFrame((frame, rawDt) => {
    if (!story.ready) return
    const { camera, gl, scene, size } = frame
    const dt = Math.min(rawDt, 1 / 20)
    const time = performance.now() / 1000

    // 1. Damp toward the scroll target and sample the storyboard.
    story.current = reduced
      ? story.target
      : THREE.MathUtils.damp(story.current, story.target, SCROLL_DAMPING, dt)
    const s = sampleStory(state, story.current)
    const dIndex = story.current - prevIndex.current
    prevIndex.current = story.current

    // 2. Tyre rig: position / yaw / tilt / scale, plus idle sway and rolling spin.
    const sway = reduced ? 0 : Math.sin(time * 0.35) * s.motion.sway
    rig.current.position.fromArray(s.tyre.pos)
    rig.current.rotation.set(s.tyre.tilt, s.tyre.yaw + sway, s.tyre.lean, 'YXZ')
    rig.current.scale.setScalar(s.tyre.scale)
    spinAngle.current -= (reduced ? 0 : s.motion.spin * dt) + dIndex * 1.4
    if (spin.current) spin.current.rotation.z = spinAngle.current

    // 3. Camera with lens shift (slides the frame without perspective distortion).
    camera.position.fromArray(s.cam.pos)
    camera.lookAt(tmpV.fromArray(s.cam.target))
    camera.fov = s.cam.fov
    camera.aspect = size.width / size.height
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = -s.shift[0]
    camera.projectionMatrix.elements[9] = -s.shift[1]
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()

    // 4. Lights and exposure.
    key.current.intensity = 210 * s.light.key
    rim.current.intensity = 150 * s.light.rim
    fill.current.intensity = 60 * s.light.fill
    rake.current.intensity = 120 * s.light.rake
    scene.environmentIntensity = s.light.env
    gl.toneMappingExposure = s.light.exposure

    // 5. Effects.
    const [x, , z] = s.tyre.pos
    arc.current?.group.position.set(x, s.tyre.pos[1], z)
    arc.current?.set(s.fx.arc, time)
    smoke.current?.group.position.set(x, 0, z)
    smoke.current?.set(s.fx.smoke, time, !reduced)
    floor.current?.set(s.fx.floor)
    ground.current?.set(x, z, s.tyre.yaw + sway, s.fx.glow)
    scan.current?.set(s.fx.scan, time, !reduced)
    if (xray.current) {
      xray.current.visible = s.fx.xray > 0.01
      xray.current.children.forEach((m, i) => {
        m.material.opacity = s.fx.xray * [0.4, 0.18, 0.12, 0.5, 0.5][i]
      })
    }
    if (halo.current) {
      tmpDir.copy(rig.current.position).sub(camera.position).normalize()
      halo.current.mesh.position.copy(rig.current.position).addScaledVector(tmpDir, 3)
      halo.current.mesh.quaternion.copy(camera.quaternion)
      halo.current.material.opacity = 0.16 * s.fx.halo
    }

    // 6. Project tyre anchors to viewport pixels for DOM callouts (same frame).
    rig.current.updateMatrixWorld(true)
    for (const id in anchors.current) {
      const obj = anchors.current[id]
      if (!obj) continue
      obj.getWorldPosition(tmpV).project(camera)
      let entry = anchorPositions.get(id)
      if (!entry) anchorPositions.set(id, (entry = {}))
      entry.x = (tmpV.x * 0.5 + 0.5) * size.width
      entry.y = (-tmpV.y * 0.5 + 0.5) * size.height
      entry.visible = tmpV.z < 1
    }
    emitAnchors()

    if (!announced.current) {
      announced.current = true
      window.dispatchEvent(new Event('tyre:ready'))
    }
  })

  return (
    <>
      <color attach="background" args={['#030303']} />
      <fogExp2 attach="fog" args={['#030303', 0.045]} />

      <ambientLight intensity={0.06} />
      <spotLight ref={key} position={[-4, 5, 5]} angle={0.55} penumbra={1} color="#fff3ea" decay={2} />
      <spotLight ref={rim} position={[3.6, 2.4, -3.4]} angle={0.6} penumbra={1} color="#ff1d24" decay={2} />
      <spotLight ref={fill} position={[-4.2, 0.6, -3]} angle={0.6} penumbra={1} color="#ff1010" decay={2} />
      <spotLight ref={rake} position={[3.2, 2.8, 2.4]} angle={0.5} penumbra={0.8} color="#dfe8ff" decay={2} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.6} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#ffffff" position={[-4, 2, 4]} scale={[5, 0.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.2} color="#ff1a1a" position={[5, 1, -3]} scale={[3, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#ff1010" position={[-5, 0.5, -2]} scale={[2, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={0.8} color="#ff2a2a" position={[0, 1, -6]} scale={4} />
      </Environment>

      <Halo ref={halo} />
      <LightArc ref={arc} />
      <Floor ref={floor} reflector={quality.reflector} />
      <GroundFx ref={ground} />
      <Smoke ref={smoke} count={quality.smokeCount} />

      <group ref={rig}>
        <TyreModel spinRef={spin} xrayRef={xray} quality={quality} />
        <ScanRing ref={scan} />
        {Object.entries(anchorPoints).map(([id, pos]) => (
          <object3D key={id} position={pos} ref={(o) => (anchors.current[id] = o)} />
        ))}
      </group>
    </>
  )
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function TyreCanvas() {
  const [bp, setBp] = useState(() => getBreakpoint())
  const quality = qualityByBreakpoint[bp]
  const [dpr, setDpr] = useState(quality.dpr[1])
  const [supported] = useState(webglAvailable)
  const [fontsReady, setFontsReady] = useState(false)

  useEffect(() => {
    const onResize = () => setBp(getBreakpoint())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Sidewall lettering is drawn into a canvas texture: wait briefly for the brand font.
  useEffect(() => {
    let done = false
    const finish = () => !done && ((done = true), setFontsReady(true))
    const t = setTimeout(finish, 1500)
    document.fonts?.load('800 64px "Red Hat Display"').then(finish, finish) ?? finish()
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!supported) window.dispatchEvent(new Event('tyre:ready'))
  }, [supported])

  if (!supported) return <div className="tyre-canvas tyre-canvas--fallback" aria-hidden="true" />

  return (
    <div className="tyre-canvas" aria-hidden="true">
      {fontsReady && (
        <Canvas
          dpr={[1, dpr]}
          camera={{ fov: 30, near: 0.1, far: 60, position: [0, 0.3, 5] }}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
          flat={false}
        >
          <PerformanceMonitor
            onDecline={() => setDpr(1)}
            onIncline={() => setDpr(quality.dpr[1])}
          />
          <SceneDirector quality={quality} />
        </Canvas>
      )}
    </div>
  )
}
