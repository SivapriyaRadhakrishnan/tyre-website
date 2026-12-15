import { useRef } from 'react'
import { gsap } from '../animations/scrollController'
import { useGsap, useScrollProgress } from '../animations/hooks'
import Callouts from '../components/Callouts'

const features = [
  { anchor: 'grip', title: 'Superior Grip', text: 'Optimised contact patch and silica-rich compound for confident braking, wet or dry.' },
  { anchor: 'control', title: 'Enhanced Control', text: 'Rigid shoulder blocks deliver precise steering response through every corner.' },
  { anchor: 'durability', title: 'Long-lasting Durability', text: 'Even pressure distribution and wear-resistant rubber for more kilometres per tyre.' },
  { anchor: 'weather', title: 'All-Weather Safety', text: 'Wide circumferential grooves evacuate water to resist aquaplaning.' },
]

// Label placement around the front-facing tyre (offsets in tyre radii), and draw windows.
const callouts = [
  { ...features[0], side: -1, dx: 1.32, dy: -0.56, start: 0.3, end: 0.44 },
  { ...features[1], side: -1, dx: 1.32, dy: 0.62, start: 0.38, end: 0.52 },
  { ...features[2], side: 1, dx: 1.32, dy: -0.56, start: 0.46, end: 0.6 },
  { ...features[3], side: 1, dx: 1.32, dy: 0.62, start: 0.54, end: 0.68 },
].map((c) => ({ ...c, text: undefined }))

const ring = { start: 0.32, end: 0.76, scale: 1.24 }

export default function PerformanceSection() {
  const root = useRef()
  const progress = useScrollProgress(root)

  useGsap(root, (_, { reduced }) => {
    const q = gsap.utils.selector(root)
    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 0.6 },
    })
    // Positions are fractions of the sticky stage (timeline length = 1).
    tl.set({}, {}, 1)
      .fromTo(q('.stage__eyebrow'), { autoAlpha: 0, x: reduced ? 0 : -30 }, { autoAlpha: 1, x: 0, duration: 0.1 }, 0.04)
      .fromTo(q('.stage__line'), { autoAlpha: 0, yPercent: reduced ? 0 : 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.12, stagger: 0.03 }, 0.12)
      .fromTo(q('.stage__bar'), { scaleX: 0 }, { scaleX: 1, duration: 0.08 }, 0.24)
      .fromTo(q('.stage__list li'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.08, stagger: 0.08 }, 0.3)
      .to(q('.stage__copy'), { autoAlpha: 0, y: reduced ? 0 : -40, duration: 0.07 }, 0.92)
  })

  return (
    <section className="stage stage--performance" id="performance" ref={root} aria-labelledby="performance-title">
      <div className="stage__sticky">
        <div className="stage__copy container">
          <p className="stage__eyebrow">Premium Performance</p>
          <h2 className="stage__title" id="performance-title">
            <span className="stage__mask"><span className="stage__line">Engineered for</span></span>
            <span className="stage__mask"><span className="stage__line">Ultimate</span></span>
            <span className="stage__mask"><span className="stage__line">Performance</span></span>
          </h2>
          <span className="stage__bar" />
          {/* Readable list for small screens, where leader lines are replaced by numbered markers. */}
          <ol className="stage__list">
            {features.map((f) => (
              <li key={f.anchor}>
                <strong>{f.title}</strong>
                <span>{f.text}</span>
              </li>
            ))}
          </ol>
        </div>
        <Callouts items={callouts} progressRef={progress} ring={ring} />
      </div>
    </section>
  )
}
