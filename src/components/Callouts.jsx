/**
 * Animated technical callouts glued to points on the 3D tyre.
 *
 * Every frame (right after the 3D camera moves) the projected anchor positions arrive via
 * the anchor bus; this component positions the dots, labels and SVG leader lines and draws
 * them according to the parent section's scroll progress. Nothing re-renders in React.
 *
 * item: {
 *   anchor     id from anchorPoints
 *   title, text
 *   side       -1 left | 1 right (label placement)
 *   relative   'tyre' (offset in tyre radii from the tyre centre) | 'anchor' (offset in vmin from the anchor)
 *   dx, dy     label offset (dy positive = down)
 *   start, end section-progress window in which the callout draws
 * }
 */
import { useEffect, useRef } from 'react'
import { anchorPositions, onAnchorsUpdate } from '../animations/anchors'

const clamp01 = (v) => Math.min(Math.max(v, 0), 1)

export default function Callouts({ items, progressRef, ring, fadeOut = [0.93, 1], numbered = true }) {
  const root = useRef()
  const svg = useRef()
  const refs = useRef([])
  const ringRefs = useRef([])

  useEffect(() => {
    const widths = []
    const heights = []
    const measure = () => {
      refs.current.forEach((r, i) => {
        widths[i] = r?.label?.offsetWidth || 160
        heights[i] = r?.label?.offsetHeight || 24
      })
    }
    measure()
    window.addEventListener('resize', measure)

    const off = onAnchorsUpdate(() => {
      const el = root.current
      if (!el) return
      const p = progressRef.current ?? 0
      const fade = 1 - clamp01((p - fadeOut[0]) / (fadeOut[1] - fadeOut[0]))
      const visible = fade > 0 && p > 0
      el.style.visibility = visible ? 'visible' : 'hidden'
      if (!visible) return

      const rect = el.getBoundingClientRect()
      const c = anchorPositions.get('center')
      const top = anchorPositions.get('top')
      if (!c || !top) return
      const cx = c.x - rect.left
      const cy = c.y - rect.top
      const R = Math.hypot(top.x - c.x, top.y - c.y)
      const vmin = Math.min(window.innerWidth, window.innerHeight)
      const compact = window.innerWidth < 1100

      el.style.opacity = fade
      svg.current.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`)

      items.forEach((item, i) => {
        const r = refs.current[i]
        const a = anchorPositions.get(item.anchor)
        if (!r || !a) return
        const pr = clamp01((p - item.start) / (item.end - item.start))
        const ax = a.x - rect.left
        const ay = a.y - rect.top

        // Dot on the tyre
        r.dot.style.transform = `translate(${ax}px, ${ay}px) scale(${pr > 0 ? 1 : 0})`
        r.dot.style.opacity = clamp01(pr * 4)
        if (compact) {
          r.line.style.opacity = 0
          r.label.style.opacity = 0
          r.marker.style.opacity = 0
          return
        }

        // Label anchor point (inner end of the underline)
        const unit = item.relative === 'anchor' ? vmin : R
        const bx = item.relative === 'anchor' ? ax : cx
        const by = item.relative === 'anchor' ? ay : cy
        const w = widths[i] + 28
        // Keep labels inside the safe area (below the navbar, inside the viewport).
        const lx = Math.min(
          Math.max(bx + item.dx * unit * (item.relative === 'anchor' ? 1 : item.side), w + 24),
          rect.width - w - 24,
        )
        const ly = Math.min(Math.max(by + item.dy * unit, 110 + heights[i]), rect.height - 40)
        const outer = lx + item.side * w

        // Draw: diagonal from dot to marker first, then the underline outward.
        const pLine = clamp01(pr * 1.6)
        const pUnder = clamp01(pr * 1.6 - 0.6)
        const mx = ax + (lx - ax) * pLine
        const my = ay + (ly - ay) * pLine
        const ux = lx + (outer - lx) * pUnder
        r.line.setAttribute(
          'd',
          pUnder > 0 ? `M${ax},${ay} L${lx},${ly} L${ux},${ly}` : `M${ax},${ay} L${mx},${my}`,
        )
        r.line.style.opacity = pr > 0 ? 1 : 0
        r.end.setAttribute('cx', ux)
        r.end.setAttribute('cy', ly)
        r.end.style.opacity = pUnder > 0.95 ? 1 : 0

        r.marker.style.transform = `translate(${lx}px, ${ly}px) scale(${clamp01(pr * 1.6 - 0.45)})`
        r.marker.style.opacity = pLine >= 1 ? 1 : 0

        const labelX = item.side > 0 ? lx + 22 : lx - 22 - widths[i]
        r.label.style.transform = `translate(${labelX}px, ${ly - heights[i] - 10}px)`
        r.label.style.opacity = pUnder
        r.label.style.setProperty('--reveal', pUnder)
      })

      // HUD rings around the tyre
      if (ring) {
        const pr = clamp01((p - ring.start) / (ring.end - ring.start))
        ringRefs.current.forEach((circle, k) => {
          if (!circle) return
          const radius = R * (ring.scale ?? 1.2) + k * 10
          circle.setAttribute('cx', cx)
          circle.setAttribute('cy', cy)
          circle.setAttribute('r', radius)
          const len = 2 * Math.PI * radius
          const arcLen = len * (k === 0 ? 0.36 : 0.22) * pr
          circle.style.strokeDasharray = `${arcLen} ${len}`
          circle.style.opacity = pr > 0 ? (k === 0 ? 0.9 : 0.4) : 0
        })
      }
    })

    return () => {
      off()
      window.removeEventListener('resize', measure)
    }
  }, [items, progressRef, ring, fadeOut])

  return (
    <div className="callouts" ref={root} aria-hidden="true">
      <svg className="callouts__svg" ref={svg} preserveAspectRatio="none">
        {ring &&
          [0, 1, 2, 3].map((k) => (
            <circle
              key={k}
              ref={(c) => (ringRefs.current[k] = c)}
              className={`callouts__ring callouts__ring--${k % 2 ? 'b' : 'a'}`}
              style={{ transform: `rotate(${[200, 236, 20, 56][k]}deg)` }}
            />
          ))}
        {items.map((item, i) => (
          <g key={item.anchor}>
            <path
              className="callouts__line"
              ref={(el) => (refs.current[i] = { ...refs.current[i], line: el })}
            />
            <circle
              className="callouts__end"
              r="3"
              ref={(el) => (refs.current[i] = { ...refs.current[i], end: el })}
            />
          </g>
        ))}
      </svg>
      {items.map((item, i) => (
        <div key={item.anchor}>
          <span className="callouts__dot" ref={(el) => (refs.current[i] = { ...refs.current[i], dot: el })}>
            {numbered && <span className="callouts__num">{i + 1}</span>}
          </span>
          <span className="callouts__marker" ref={(el) => (refs.current[i] = { ...refs.current[i], marker: el })} />
          <div
            className={`callouts__label callouts__label--${item.side > 0 ? 'right' : 'left'}`}
            ref={(el) => (refs.current[i] = { ...refs.current[i], label: el })}
          >
            <span className="callouts__title">{item.title}</span>
            {item.text && <span className="callouts__text">{item.text}</span>}
          </div>
        </div>
      ))}
    </div>
  )
}
