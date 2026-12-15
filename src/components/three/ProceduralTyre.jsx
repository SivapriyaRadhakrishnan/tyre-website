/**
 * Procedural stand-in tyre + alloy wheel.
 *
 * This is real 3D geometry (not an image) so the whole scroll story can be built and tuned
 * now, but it is NOT a substitute for a production-scanned/modelled GLB. See TyreModel.jsx
 * for how the final asset plugs in.
 *
 * Frame: radius 1, axle along Z, wheel face toward +Z.
 */
import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { capTexture, cordTexture, sidewallTexture } from './textures'

// ── profile ────────────────────────────────────────────────────────────────

const TREAD_R = 0.976 // groove-bottom radius; tread blocks rise to 1.0
const HALF_W = 0.312 // half section width

/** Half profile from bead to tread centre (x = radius, y = axial). */
const HALF_PROFILE = [
  [0.652, 0.252],
  [0.676, 0.284],
  [0.73, 0.304],
  [0.8, HALF_W],
  [0.87, 0.305],
  [0.925, 0.288],
  [0.958, 0.266],
  [0.972, 0.24],
  [TREAD_R, 0.2],
  [TREAD_R, 0.1],
  [TREAD_R, 0],
]

function buildProfile(samples) {
  const pts = [
    ...HALF_PROFILE.map(([r, y]) => new THREE.Vector3(r, y, 0)),
    ...HALF_PROFILE.slice(0, -1)
      .reverse()
      .map(([r, y]) => new THREE.Vector3(r, -y, 0)),
  ]
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
  return curve.getSpacedPoints(samples).map((p) => new THREE.Vector2(p.x, p.y))
}

/** v-ranges (LatheGeometry uv.y = index / (n - 1)) where radius lies in [r0, r1] on each side. */
function bandRange(profile, r0, r1, positiveSide) {
  const n = profile.length - 1
  const idx = profile
    .map((p, j) => ({ p, j }))
    .filter(({ p }) => p.x >= r0 && p.x <= r1 && (positiveSide ? p.y > 0 : p.y < 0))
    .map(({ j }) => j)
  return [Math.min(...idx) / n, Math.max(...idx) / n]
}

// ── tread ──────────────────────────────────────────────────────────────────

function buildTreadMatrices(density) {
  const matrices = []
  const m = new THREE.Matrix4()
  const basis = new THREE.Matrix4()
  const rot = new THREE.Matrix4()
  const scale = new THREE.Matrix4()
  const t = new THREE.Vector3()
  const radial = new THREE.Vector3()
  const axial = new THREE.Vector3(0, 0, 1)

  // rows: [axial centre, axial width, count, tangential fill, lateral angle, radial top]
  const rows = [
    [0.05, 0.085, 110, 0.93, 0.08, 1.0],
    [0.148, 0.085, 70, 0.88, 0.32, 1.0],
    [0.243, 0.07, 56, 0.8, 0, 0.99],
  ]

  for (const [zc, w, baseCount, fill, angle, top] of rows) {
    const count = Math.round(baseCount * density)
    const len = ((Math.PI * 2) / count) * fill
    for (const side of [1, -1]) {
      for (let k = 0; k < count; k++) {
        const phi = ((k + (side > 0 ? 0 : 0.5)) / count) * Math.PI * 2
        radial.set(Math.cos(phi), Math.sin(phi), 0)
        t.set(-Math.sin(phi), Math.cos(phi), 0)
        const h = 0.05
        const rc = top - h / 2
        basis.makeBasis(t, axial, radial).setPosition(radial.x * rc, radial.y * rc, zc * side)
        rot.makeRotationZ(angle * side)
        scale.makeScale(len, w, h)
        m.multiplyMatrices(basis, rot).multiply(scale)
        matrices.push(m.clone())
      }
    }
  }
  return matrices
}

// ── spokes ─────────────────────────────────────────────────────────────────

function buildSpokeGeometry() {
  const r0 = 0.13
  const r1 = 0.625
  const w0 = 0.062
  const w1 = 0.03
  const bend = 0.05
  const steps = 14
  const left = []
  const right = []
  for (let i = 0; i <= steps; i++) {
    const s = i / steps
    const x = r0 + (r1 - r0) * s
    const c = Math.sin(Math.PI * s) * bend
    const hw = w0 + (w1 - w0) * s
    left.push(new THREE.Vector2(x, c + hw))
    right.push(new THREE.Vector2(x, c - hw))
  }
  const shape = new THREE.Shape([...left, ...right.reverse()])
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 4,
  })
  // Concave dish: hub sits deeper than the spoke ends at the rim.
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const r = Math.hypot(x, y)
    const s = THREE.MathUtils.clamp((r - r0) / (r1 - r0), 0, 1)
    const dish = 0.1 + 0.12 * (1 - (1 - s) * (1 - s))
    pos.setZ(i, pos.getZ(i) + dish)
  }
  geo.computeVertexNormals()
  return geo
}

// ── component ──────────────────────────────────────────────────────────────

export default function ProceduralTyre({ spinRef, quality, xrayRef }) {
  const segments = quality.segments
  const assets = useMemo(() => {
    const profile = buildProfile(90)
    const outerBand = bandRange(profile, 0.72, 0.9, true)
    const innerBand = bandRange(profile, 0.72, 0.9, false)
    const stripe = bandRange(profile, 0.682, 0.694, true)

    const carcass = new THREE.LatheGeometry(profile, segments)
    carcass.rotateX(Math.PI / 2)

    const rubberMap = sidewallTexture({ outer: outerBand, inner: innerBand, rimStripe: stripe })

    const rubber = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      map: rubberMap,
      bumpMap: rubberMap,
      bumpScale: 1.2,
      roughness: 0.78,
      metalness: 0,
      sheen: 0.4,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color('#3a3a3a'),
      clearcoat: 0.06,
      clearcoatRoughness: 0.7,
    })
    const treadRubber = new THREE.MeshPhysicalMaterial({
      color: '#0e0e0e',
      roughness: 0.72,
      sheen: 0.35,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color('#444'),
    })

    const block = new RoundedBoxGeometry(1, 1, 1, 2, 0.16)
    const treadMatrices = buildTreadMatrices(quality.treadDensity)

    const alloy = new THREE.MeshPhysicalMaterial({
      color: '#18181b',
      metalness: 1,
      roughness: 0.24,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    })
    const alloyDark = new THREE.MeshStandardMaterial({ color: '#0a0a0b', metalness: 0.8, roughness: 0.55 })
    const disc = new THREE.MeshStandardMaterial({ color: '#4a4a4f', metalness: 1, roughness: 0.38 })
    const caliper = new THREE.MeshPhysicalMaterial({
      color: '#7c0a12',
      roughness: 0.32,
      metalness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    })
    const stripeMat = new THREE.MeshBasicMaterial({ color: '#ff1f2d', toneMapped: false })
    const capMat = new THREE.MeshPhysicalMaterial({
      map: capTexture(),
      metalness: 0.6,
      roughness: 0.3,
      clearcoat: 1,
    })

    // Rim: flange lip + barrel (lathe, axle Y → Z)
    const barrel = new THREE.LatheGeometry(
      [[0.6, -0.26], [0.6, 0.2]].map(([r, y]) => new THREE.Vector2(r, y)),
      segments,
    )
    barrel.rotateX(Math.PI / 2)
    const rimProfile = [
      [0.6, 0.2],
      [0.628, 0.238],
      [0.66, 0.258],
      [0.676, 0.272],
      [0.668, 0.284],
      [0.635, 0.282],
      [0.61, 0.262],
    ].map(([r, y]) => new THREE.Vector2(r, y))
    const rim = new THREE.LatheGeometry(rimProfile, segments)
    rim.rotateX(Math.PI / 2)

    // X-ray construction layers
    const cords = cordTexture()
    const xrayMat = (color, opacity) =>
      new THREE.MeshBasicMaterial({
        color,
        map: cords,
        transparent: true,
        opacity,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
        toneMapped: false,
      })
    const beltGeo = new THREE.CylinderGeometry(0.955, 0.955, 0.44, segments, 1, true)
    beltGeo.rotateX(Math.PI / 2)
    const belt2Geo = new THREE.CylinderGeometry(0.935, 0.935, 0.4, segments, 1, true)
    belt2Geo.rotateX(Math.PI / 2)
    const plyGeo = new THREE.LatheGeometry(
      profile.map((p) => new THREE.Vector2(p.x * 0.985 - 0.006, p.y * 0.9)),
      Math.round(segments / 2),
    )
    plyGeo.rotateX(Math.PI / 2)

    return {
      carcass,
      rubber,
      treadRubber,
      block,
      treadMatrices,
      caliperGeo: new RoundedBoxGeometry(0.09, 0.22, 0.09, 3, 0.03),
      spoke: buildSpokeGeometry(),
      rim,
      barrel,
      barrelMat: new THREE.MeshStandardMaterial({ color: '#060606', metalness: 0.6, roughness: 0.7, side: THREE.DoubleSide }),
      alloy,
      alloyDark,
      disc,
      caliper,
      stripeMat,
      capMat,
      beltGeo,
      belt2Geo,
      plyGeo,
      beltMat: xrayMat('#ff2a36', 0.55),
      belt2Mat: xrayMat('#ffffff', 0.25),
      plyMat: xrayMat('#ff5a5a', 0.18),
      beadMat: new THREE.MeshBasicMaterial({
        color: '#ff3a44',
        transparent: true,
        opacity: 0.6,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    }
  }, [segments, quality.treadDensity])

  const spokeAngles = useMemo(() => {
    const out = []
    for (let k = 0; k < 5; k++) {
      const base = (k / 5) * Math.PI * 2 + Math.PI / 2
      out.push(base - 0.13, base + 0.13)
    }
    return out
  }, [])

  const lugs = [0, 1, 2, 3, 4].map((k) => (k / 5) * Math.PI * 2 + Math.PI / 2 + Math.PI / 5)

  return (
    <group>
      <group ref={spinRef}>
        {/* Carcass with sidewall lettering */}
        <mesh geometry={assets.carcass} material={assets.rubber} castShadow receiveShadow />

        {/* Tread blocks */}
        <instancedMesh
          args={[assets.block, assets.treadRubber, assets.treadMatrices.length]}
          ref={(mesh) => {
            if (!mesh) return
            assets.treadMatrices.forEach((mat, i) => mesh.setMatrixAt(i, mat))
            mesh.instanceMatrix.needsUpdate = true
            mesh.computeBoundingSphere()
          }}
          castShadow
        />

        {/* Rim */}
        <mesh geometry={assets.rim} material={assets.alloy} />
        <mesh geometry={assets.barrel} material={assets.barrelMat} />
        <mesh position={[0, 0, 0.262]} material={assets.stripeMat}>
          <torusGeometry args={[0.64, 0.0032, 6, segments]} />
        </mesh>

        {/* Spokes */}
        {spokeAngles.map((a, i) => (
          <mesh key={i} geometry={assets.spoke} material={assets.alloy} rotation={[0, 0, a]} />
        ))}

        {/* Hub, lug nuts, centre cap */}
        <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]} material={assets.alloy}>
          <cylinderGeometry args={[0.16, 0.175, 0.08, 40]} />
        </mesh>
        {lugs.map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.105, Math.sin(a) * 0.105, 0.19]}
            rotation={[Math.PI / 2, 0, 0]}
            material={assets.disc}
          >
            <cylinderGeometry args={[0.016, 0.016, 0.03, 6]} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.192]} material={assets.capMat}>
          <circleGeometry args={[0.058, 40]} />
        </mesh>

        {/* Brake disc + inner shadow plate */}
        <mesh position={[0, 0, -0.02]} rotation={[Math.PI / 2, 0, 0]} material={assets.disc}>
          <cylinderGeometry args={[0.5, 0.5, 0.035, 64]} />
        </mesh>
        <mesh position={[0, 0, -0.06]} material={assets.alloyDark}>
          <circleGeometry args={[0.6, 48]} />
        </mesh>

        {/* X-ray construction layers (opacity driven by the scene director) */}
        <group ref={xrayRef} visible={false}>
          <mesh geometry={assets.beltGeo} material={assets.beltMat} renderOrder={10} />
          <mesh geometry={assets.belt2Geo} material={assets.belt2Mat} renderOrder={10} />
          <mesh geometry={assets.plyGeo} material={assets.plyMat} renderOrder={10} />
          {[0.27, -0.27].map((z) => (
            <mesh key={z} position={[0, 0, z]} material={assets.beadMat} renderOrder={11}>
              <torusGeometry args={[0.662, 0.006, 6, segments]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Brake caliper does not rotate with the wheel */}
      <mesh position={[-0.32, 0.32, -0.01]} rotation={[0, 0, (Math.PI * 3) / 4]} geometry={assets.caliperGeo} material={assets.caliper} />
    </group>
  )
}
