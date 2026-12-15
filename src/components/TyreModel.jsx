/**
 * The ONE tyre used across the whole homepage.
 *
 * - With `modelConfig.url` set, a GLB/GLTF is loaded, aligned to the storyboard convention
 *   (axle along Z, wheel face +Z), centred and normalised to radius 1.
 * - Without it, the procedural stand-in is rendered (development only; see config/model.js).
 *
 * The parent passes `spinRef`: the group that rolls around the axle. Everything else
 * (position, yaw, scale) is applied by the scene director to the parent rig.
 */
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { modelConfig } from '../config/model'
import ProceduralTyre from './three/ProceduralTyre'

function GLBTyre({ spinRef }) {
  const { scene } = useGLTF(modelConfig.url, modelConfig.draco ? '/draco/' : false)
  const staticRef = useRef()

  const { inner, statics } = useMemo(() => {
    const root = scene.clone(true)
    const oriented = new THREE.Group()
    oriented.add(root)
    if (modelConfig.axis === 'x') root.rotation.y = -Math.PI / 2
    if (modelConfig.axis === 'y') root.rotation.x = Math.PI / 2
    if (modelConfig.flip) oriented.rotation.y = Math.PI

    const inner = new THREE.Group()
    inner.add(oriented)
    inner.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(inner)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const s = 2 / Math.max(size.x, size.y)
    inner.scale.setScalar(s)
    inner.position.copy(center).multiplyScalar(-s)

    root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
    const statics = []
    root.traverse((o) => modelConfig.staticNodes.includes(o.name) && statics.push(o))
    return { inner, statics }
  }, [scene])

  // Move non-rotating parts (e.g. caliper) out of the spinning group, keeping their world transform.
  useLayoutEffect(() => {
    statics.forEach((node) => staticRef.current?.attach(node))
  }, [statics])

  return (
    <group>
      <group ref={spinRef}>
        <primitive object={inner} />
      </group>
      <group ref={staticRef} />
    </group>
  )
}

export default function TyreModel({ spinRef, xrayRef, quality }) {
  if (modelConfig.url) return <GLBTyre spinRef={spinRef} />
  return <ProceduralTyre spinRef={spinRef} xrayRef={xrayRef} quality={quality} />
}
