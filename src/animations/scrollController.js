/**
 * CENTRAL SCROLL CONTROLLER
 * ---------------------------------------------------------------------------
 * The single source of truth for where we are in the story.
 *
 *  DOM side  : one ScrollTrigger spanning the whole document converts scrollY into a
 *              fractional keyframe index (`story.target`, e.g. 2.4 = 40% of the way
 *              from keyframe 2 to keyframe 3). Keyframe scroll positions are measured
 *              from the section elements and re-measured on every ScrollTrigger refresh.
 *
 *  3D side   : the scene director (components/TyreCanvas.jsx) damps `story.current`
 *              toward `story.target` every frame and calls `sampleStory()` to obtain the
 *              fully interpolated state (tyre, camera, lights, fx). React never re-renders
 *              for scroll; everything is mutated in the render loop.
 *
 * Because sampling is a pure function of the fractional index, scrolling fast, scrolling
 * backwards or reloading mid-page always lands on exactly the same frame: no tween conflicts,
 * no resets, no jumps.
 */
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { baseState, keyframes, getBreakpoint } from './animationConfig'

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

/** Mutable story store shared by the DOM controller and the 3D director. */
export const story = {
  target: 0,
  current: 0,
  breakpoint: typeof window === 'undefined' ? 'desktop' : getBreakpoint(),
  resolved: [], // fully resolved keyframe states for the current breakpoint
  eases: [], // easing function per keyframe (applied on the segment that ends at it)
  positions: [], // scroll positions (px) per keyframe
  ready: false,
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ── state helpers ──────────────────────────────────────────────────────────

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)

function mergeInto(target, src) {
  if (!src) return target
  for (const key of Object.keys(src)) {
    const value = src[key]
    if (Array.isArray(value)) target[key] = value.slice()
    else if (isObj(value)) target[key] = mergeInto(isObj(target[key]) ? target[key] : {}, value)
    else target[key] = value
  }
  return target
}

const STATE_KEYS = Object.keys(baseState)
const pickState = (kf) => Object.fromEntries(STATE_KEYS.filter((k) => k in kf).map((k) => [k, kf[k]]))

/** Resolves every keyframe into a complete state for the given breakpoint. */
export function resolveKeyframes(bp) {
  let prev = structuredClone(baseState)
  return keyframes.map((kf) => {
    const next = mergeInto(structuredClone(prev), pickState(kf))
    if (bp !== 'desktop' && kf[bp]) mergeInto(next, kf[bp])
    prev = next
    return next
  })
}

/** Recursively interpolates numbers / arrays / objects of identical shape into `out`. */
function lerpInto(out, a, b, t) {
  for (const key in a) {
    const va = a[key]
    const vb = b[key]
    if (typeof va === 'number') out[key] = va + (vb - va) * t
    else if (Array.isArray(va)) {
      for (let i = 0; i < va.length; i++) out[key][i] = va[i] + (vb[i] - va[i]) * t
    } else if (isObj(va)) lerpInto(out[key], va, vb, t)
  }
  return out
}

/** A reusable output object with the full state shape. */
export const createState = () => structuredClone(baseState)

/** Writes the interpolated state for a fractional keyframe index into `out`. */
export function sampleStory(out, index) {
  const { resolved, eases } = story
  const last = resolved.length - 1
  if (last < 0) return out
  const clamped = Math.min(Math.max(index, 0), last)
  const i = Math.min(Math.floor(clamped), last - 1)
  if (i < 0) return lerpInto(out, resolved[0], resolved[0], 0)
  const t = clamped - i
  return lerpInto(out, resolved[i], resolved[i + 1], eases[i + 1](t))
}

// ── scroll → story mapping ─────────────────────────────────────────────────

function measurePositions() {
  const vh = window.innerHeight
  const maxScroll = ScrollTrigger.maxScroll(window)
  let prev = -Infinity
  story.positions = keyframes.map((kf, i) => {
    const el = document.getElementById(kf.section)
    let y = 0
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY
      const stage = Math.max(el.offsetHeight - vh, 0)
      y = top + (kf.p ?? 0) * stage + (kf.v ?? 0) * vh
    } else if (import.meta.env.DEV) {
      console.warn(`[story] keyframe "${kf.id}" references missing section #${kf.section}`)
    }
    y = i === 0 ? 0 : Math.min(Math.max(y, 0), maxScroll)
    // Keep strictly increasing so every segment has a non-zero length.
    if (y <= prev) y = prev + 1
    prev = y
    return y
  })
}

function scrollToIndex(y) {
  const pos = story.positions
  if (!pos.length) return 0
  if (y <= pos[0]) return 0
  for (let i = 0; i < pos.length - 1; i++) {
    if (y < pos[i + 1]) return i + (y - pos[i]) / (pos[i + 1] - pos[i])
  }
  return pos.length - 1
}

function applyBreakpoint() {
  story.breakpoint = getBreakpoint()
  story.resolved = resolveKeyframes(story.breakpoint)
  story.eases = keyframes.map((kf) => gsap.parseEase(kf.ease ?? 'power1.inOut'))
}

/**
 * Starts the controller. Call once after the homepage sections are mounted.
 * Returns a cleanup function.
 */
export function initStoryController() {
  applyBreakpoint()

  const update = () => {
    story.target = scrollToIndex(window.scrollY)
  }

  const onRefresh = () => {
    const bp = getBreakpoint()
    if (bp !== story.breakpoint) applyBreakpoint()
    measurePositions()
    update()
  }

  const trigger = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: update,
    onRefresh,
  })

  onRefresh()
  // Land exactly on the right frame on first paint (e.g. reload mid-page).
  story.current = story.target
  story.ready = true

  // Re-measure when late content (fonts, images) changes the layout.
  let refreshTimer
  const queueRefresh = () => {
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120)
  }
  const ro = new ResizeObserver(queueRefresh)
  ro.observe(document.body)
  document.fonts?.ready.then(queueRefresh)

  return () => {
    clearTimeout(refreshTimer)
    ro.disconnect()
    trigger.kill()
    story.ready = false
  }
}

/** Scroll position (px) of a keyframe by id: used by the dot navigation. */
export function keyframeScroll(id) {
  const i = keyframes.findIndex((k) => k.id === id)
  return i >= 0 ? story.positions[i] : 0
}
