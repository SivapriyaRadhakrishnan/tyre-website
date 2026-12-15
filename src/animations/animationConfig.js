/**
 * THE STORYBOARD
 * ---------------------------------------------------------------------------
 * One ordered list of keyframes drives the single tyre, the camera, the lights and
 * the scene effects across the entire homepage.
 *
 * Each keyframe is pinned to a scroll position derived from a section element:
 *
 *     scrollY = section.offsetTop + p * (section.offsetHeight - viewportHeight) + v * viewportHeight
 *
 *   - `p` is progress through a tall (sticky) section: 0 = section top reaches viewport top,
 *     1 = the sticky stage is about to release.
 *   - `v` is an extra offset in viewport heights (negative = before the section reaches the top).
 *
 * Between two keyframes every numeric value is interpolated using the *destination* keyframe's
 * `ease`. Values omitted from a keyframe inherit from the previous keyframe, so each keyframe
 * only needs to describe what changes.
 *
 * `tablet` / `mobile` overrides apply to their own keyframe only (then inherit forward like any
 * other value). If a keyframe changes cam/shift on desktop, give it matching overrides too.
 *
 * Coordinate notes
 *   - The tyre has radius 1 and sits on the floor (y = -1) when tyre.pos.y = 0.
 *   - tyre.yaw is rotation around the vertical axis: 0 = sidewall/wheel face toward camera,
 *     ±π/2 = tread facing camera.
 *   - shift is a lens shift in NDC units ([-1, 1]); it slides the whole image (tyre and floor)
 *     without perspective distortion, which is how the tyre is placed left/right of copy.
 */

const HALF_PI = Math.PI / 2

/** Complete default state: every keyframe resolves against this. */
export const baseState = {
  tyre: { pos: [0, 0, 0], yaw: -0.55, tilt: 0, lean: 0, scale: 1 },
  cam: { pos: [0, 0.3, 5], target: [0, 0.05, 0], fov: 30 },
  shift: [0, 0],
  light: {
    key: 1, // white key spot from upper-front-left
    rim: 1, // red rim from behind-right
    fill: 1, // red kicker from behind-left
    rake: 0, // low grazing white light that reveals tread relief (technology scene)
    env: 1, // environment reflection strength
    exposure: 1,
  },
  fx: {
    arc: 1, // red light trail behind the tyre
    smoke: 1,
    floor: 1, // floor + reflection visibility
    glow: 1, // red floor glow under the tyre
    halo: 0.6, // grey backdrop halo
    xray: 0, // internal construction (belts/plies) overlay
    scan: 0, // scanning ring sweeping across the tread
  },
  motion: {
    sway: 0.1, // idle yaw oscillation amplitude (radians)
    spin: 0.12, // idle rolling speed (rad/s) around the axle
  },
}

/**
 * Desktop keyframes. `tablet` / `mobile` hold partial overrides for those breakpoints.
 */
export const keyframes = [
  // ── 01 HERO ──────────────────────────────────────────────────────────────
  {
    id: 'hero',
    section: 'hero',
    p: 0,
    tyre: { pos: [0, 0, 0], yaw: -0.55, scale: 1 },
    cam: { pos: [0, 0.32, 5.1], target: [0, 0.02, 0] },
    shift: [0.36, -0.06],
    light: { key: 1, rim: 1, fill: 1, rake: 0, env: 1, exposure: 1 },
    fx: { arc: 1, smoke: 1, floor: 1, glow: 1, halo: 0.25 },
    motion: { sway: 0.12, spin: 0.15 },
    tablet: { shift: [0.3, -0.12], cam: { pos: [0, 0.32, 6.2] } },
    mobile: { shift: [0, -0.5], cam: { pos: [0, 0.4, 10.5] } },
  },

  // ── 02 PERFORMANCE (sticky stage) ────────────────────────────────────────
  // Transition: tyre glides to centre and turns toward the tread.
  {
    id: 'performance-enter',
    section: 'performance',
    p: 0,
    ease: 'power2.inOut',
    tyre: { yaw: 0.6 },
    cam: { pos: [0, 0.42, 5.5], target: [0, 0.05, 0] },
    shift: [0.06, -0.04],
    fx: { arc: 0.25, halo: 0.6 },
    motion: { sway: 0.05, spin: 0.1 },
    tablet: { shift: [0.04, -0.04], cam: { pos: [0, 0.42, 6.6] } },
    mobile: { shift: [0, -0.18], cam: { pos: [0, 0.4, 9.2] } },
  },
  // Front-facing tread.
  {
    id: 'performance-front',
    section: 'performance',
    p: 0.28,
    ease: 'power2.inOut',
    tyre: { yaw: HALF_PI - 0.05 },
    cam: { pos: [0, 0.22, 4.9], target: [0, 0.02, 0] },
    shift: [0.1, -0.04],
    fx: { arc: 0, halo: 0.75 },
    motion: { sway: 0.03, spin: 0.25 },
    tablet: { cam: { pos: [0, 0.22, 6.2] } },
    mobile: { shift: [0, -0.16], cam: { pos: [0, 0.3, 9] } },
  },
  // Hold while callouts draw.
  {
    id: 'performance-hold',
    section: 'performance',
    p: 0.68,
    ease: 'none',
    tyre: { yaw: HALF_PI - 0.12 },
    cam: { pos: [0, 0.26, 4.95] },
    tablet: { cam: { pos: [0, 0.26, 6.25] } },
    mobile: { cam: { pos: [0, 0.32, 9.05] } },
  },
  // Turn back to reveal the wheel, as in the final reference frames.
  {
    id: 'performance-exit',
    section: 'performance',
    p: 1,
    ease: 'power1.inOut',
    tyre: { yaw: 0.95 },
    cam: { pos: [0, 0.3, 5.05] },
    fx: { halo: 0.8 },
    tablet: { cam: { pos: [0, 0.3, 6.3] } },
    mobile: { cam: { pos: [0, 0.34, 9.1] } },
  },

  // ── 03 TECHNOLOGY (sticky stage, close-ups) ──────────────────────────────
  // Tyre sits on the right with its sidewall turned toward the camera-right, so the
  // tread runs down its left edge; the camera then pushes in on the tread.
  {
    id: 'technology-enter',
    section: 'technology',
    p: 0,
    ease: 'power2.inOut',
    tyre: { yaw: 0.55 },
    cam: { pos: [0.55, 0.6, 3.5], target: [0, 0.22, 0], fov: 32 },
    shift: [0.42, -0.08],
    light: { key: 0.6, rim: 0.5, fill: 0.4, rake: 1, env: 0.8 },
    fx: { arc: 0, smoke: 0.4, glow: 0.35, halo: 0.2, scan: 1, xray: 0 },
    motion: { sway: 0.02, spin: 0.08 },
    tablet: { shift: [0, -0.3], cam: { pos: [0.6, 0.7, 5] } },
    mobile: { shift: [0, -0.28], cam: { pos: [1, 1.1, 9.4] } },
  },
  {
    id: 'technology-mid',
    section: 'technology',
    p: 0.5,
    ease: 'power1.inOut',
    tyre: { yaw: 0.45 },
    cam: { pos: [0.9, 0.45, 3.05], target: [-0.1, 0.12, 0], fov: 32 },
    shift: [0.4, -0.06],
    fx: { xray: 1, scan: 1 },
    tablet: { shift: [0, -0.3], cam: { pos: [1, 0.5, 4.6] } },
    mobile: { shift: [0, -0.28], cam: { pos: [1.5, 0.8, 8.8] } },
  },
  {
    id: 'technology-exit',
    section: 'technology',
    p: 1,
    ease: 'power1.inOut',
    tyre: { yaw: 0.3 },
    cam: { pos: [0.7, 0.3, 3.6], target: [0, 0.05, 0] },
    shift: [0.42, -0.08],
    fx: { xray: 0.4, scan: 0.4 },
    tablet: { shift: [0, -0.3], cam: { pos: [0.8, 0.35, 5.2] } },
    mobile: { shift: [0, -0.28], cam: { pos: [1.2, 0.5, 9.6] } },
  },

  // ── 04 CATEGORIES: tyre parks on the left beside the range ───────────────
  {
    id: 'categories',
    section: 'categories',
    p: 0,
    v: 0,
    ease: 'power2.inOut',
    tyre: { yaw: -0.4 },
    cam: { pos: [0, 0.4, 6.4], target: [0, 0.05, 0], fov: 30 },
    shift: [-0.52, -0.05],
    light: { key: 0.9, rim: 1, fill: 1, rake: 0, env: 1, exposure: 0.85 },
    fx: { arc: 0.6, smoke: 0.8, glow: 0.8, halo: 0.3, xray: 0, scan: 0 },
    motion: { sway: 0.1, spin: 0.2 },
    tablet: { shift: [0, 0.35], cam: { pos: [0, 0.4, 9] }, light: { exposure: 0.55 } },
    mobile: { shift: [0, 0.45], cam: { pos: [0, 0.4, 11] }, light: { exposure: 0.45 } },
  },
  {
    id: 'categories-end',
    section: 'categories',
    p: 1,
    ease: 'none',
    tyre: { yaw: -0.05 },
  },

  // ── 05 PRODUCTS: tyre recedes into the background behind the grid ────────
  {
    id: 'products',
    section: 'products',
    p: 0,
    v: 0.1,
    ease: 'power2.inOut',
    tyre: { yaw: 1.2 },
    cam: { pos: [0, 1.5, 9.5], target: [0, 0.2, 0] },
    shift: [0, 0.12],
    light: { key: 0.5, rim: 0.6, fill: 0.6, env: 0.6, exposure: 0.42 },
    fx: { arc: 0.2, smoke: 0.5, glow: 0.4, halo: 0.2 },
    motion: { sway: 0.15, spin: 0.25 },
    tablet: { cam: { pos: [0, 1.5, 11] } },
    mobile: { cam: { pos: [0, 1.5, 13] } },
  },
  {
    id: 'products-end',
    section: 'products',
    p: 1,
    ease: 'none',
    tyre: { yaw: 1.6 },
  },

  // ── 06 PARTNERS: tyre rolls out to the right ─────────────────────────────
  {
    id: 'partners',
    section: 'partners',
    p: 0,
    v: -0.2,
    ease: 'power2.inOut',
    tyre: { yaw: 0.4 },
    cam: { pos: [0, 0.6, 7.5], target: [0, 0.1, 0] },
    shift: [0.6, -0.4],
    light: { key: 0.8, rim: 0.9, fill: 0.8, env: 0.8, exposure: 0.6 },
    fx: { arc: 0.5, smoke: 0.7, glow: 0.7, halo: 0.2 },
    tablet: { shift: [0.5, -0.45] },
    mobile: { shift: [0.45, -0.5], cam: { pos: [0, 0.6, 10] } },
  },

  // ── 07 ABOUT: dramatic sidewall portrait on the right ────────────────────
  {
    id: 'about',
    section: 'about',
    p: 0,
    v: 0,
    ease: 'power2.inOut',
    tyre: { yaw: -0.3 },
    cam: { pos: [0, 0.25, 4.7], target: [0, 0.02, 0] },
    shift: [0.5, -0.06],
    light: { key: 0.7, rim: 1.4, fill: 1.2, env: 1, exposure: 0.95 },
    fx: { arc: 1, smoke: 1, glow: 1, halo: 0.2 },
    motion: { sway: 0.1, spin: 0.15 },
    tablet: { shift: [0.35, -0.1], cam: { pos: [0, 0.3, 6] }, light: { exposure: 0.7 } },
    mobile: { shift: [0, -0.4], cam: { pos: [0, 0.35, 9] }, light: { exposure: 0.6 } },
  },

  // ── 08 ENQUIRY: tyre faces the visitor, low in frame under the headline ──
  {
    id: 'enquiry',
    section: 'enquiry',
    p: 0,
    v: 0,
    ease: 'power2.inOut',
    tyre: { yaw: 1.15 },
    cam: { pos: [0, 0.2, 6.2], target: [0, 0, 0] },
    shift: [0, -0.74],
    light: { key: 0.8, rim: 1.2, fill: 1.2, env: 0.9, exposure: 0.8 },
    fx: { arc: 0, smoke: 1, glow: 1, halo: 0.6 },
    motion: { sway: 0.04, spin: 0.35 },
    tablet: { cam: { pos: [0, 0.2, 7.2] } },
    mobile: { shift: [0, -0.7], cam: { pos: [0, 0.2, 9.5] } },
  },

  // ── 09 FOOTER: tyre settles small and dim between the last call-to-action and the footer
  {
    id: 'end',
    section: 'site-footer',
    p: 1,
    v: 1,
    ease: 'power1.inOut',
    tyre: { yaw: 0.6 },
    cam: { pos: [0, 0.45, 8.5], target: [0, 0.1, 0] },
    shift: [0, 0.28],
    light: { exposure: 0.55 },
    fx: { smoke: 0.6, glow: 0.6, halo: 0.3 },
    motion: { sway: 0.1, spin: 0.12 },
    tablet: { cam: { pos: [0, 0.45, 10] } },
    mobile: { cam: { pos: [0, 0.45, 12] } },
  },
]

/** Breakpoints used to pick keyframe overrides and rendering quality. */
export const breakpoints = { mobile: 768, tablet: 1100 }

export function getBreakpoint(width = window.innerWidth) {
  if (width < breakpoints.mobile) return 'mobile'
  if (width < breakpoints.tablet) return 'tablet'
  return 'desktop'
}

/** Rendering quality per breakpoint. */
export const qualityByBreakpoint = {
  desktop: { dpr: [1, 1.75], reflector: true, smokeCount: 14, segments: 160, treadDensity: 1 },
  tablet: { dpr: [1, 1.5], reflector: true, smokeCount: 10, segments: 128, treadDensity: 0.8 },
  mobile: { dpr: [1, 1.25], reflector: false, smokeCount: 6, segments: 96, treadDensity: 0.6 },
}

/** Smoothing factor (per second) used to damp the sampled story toward the scroll target. */
export const SCROLL_DAMPING = 5.5
