import { useRef } from 'react'
import { gsap } from '../animations/scrollController'
import { useGsap, useScrollProgress } from '../animations/hooks'
import Callouts from '../components/Callouts'

const features = [
  {
    anchor: 'tread',
    title: 'Advanced Tread Design',
    text: 'Variable-pitch blocks and 3D sipes cut road noise while biting into wet surfaces.',
  },
  {
    anchor: 'compound',
    title: 'Advanced Rubber Compound',
    text: 'Functionalised polymers and high-dispersion silica balance grip, rolling resistance and wear.',
  },
  {
    anchor: 'sidewall',
    title: 'Sidewall Construction',
    text: 'Optimised sidewall stiffness for steering precision without sacrificing ride comfort.',
  },
  {
    anchor: 'structure',
    title: 'Reinforced Structure',
    text: 'Twin steel belts and a high-tensile bead core hold their shape under load and at speed.',
  },
]

// Close-up callouts are offset from their anchor (in vmin) rather than the tyre centre.
const windows = [
  [0.1, 0.26],
  [0.28, 0.44],
  [0.46, 0.62],
  [0.64, 0.8],
]
const offsets = [
  { side: 1, dx: 0.1, dy: -0.12 },
  { side: 1, dx: 0.1, dy: 0.1 },
  { side: 1, dx: 0.2, dy: -0.08 },
  { side: 1, dx: 0.22, dy: 0.06 },
]
const callouts = features.map((f, i) => ({
  anchor: f.anchor,
  title: f.title,
  relative: 'anchor',
  ...offsets[i],
  start: windows[i][0],
  end: windows[i][1],
}))

export default function TechnologySection() {
  const root = useRef()
  const progress = useScrollProgress(root)

  useGsap(root, (_, { reduced }) => {
    const q = gsap.utils.selector(root)
    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 0.6 },
    })
    tl.set({}, {}, 1)
      .fromTo(q('.stage__eyebrow'), { autoAlpha: 0, x: reduced ? 0 : -30 }, { autoAlpha: 1, x: 0, duration: 0.08 }, 0.02)
      .fromTo(q('.stage__line'), { autoAlpha: 0, yPercent: reduced ? 0 : 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.1, stagger: 0.03 }, 0.05)
      .fromTo(q('.stage__bar'), { scaleX: 0 }, { scaleX: 1, duration: 0.06 }, 0.14)

    // Feature list: each item lights up while its callout draws.
    q('.tech__item').forEach((el, i) => {
      const [s, e] = windows[i]
      tl.fromTo(el, { autoAlpha: 0.0, x: reduced ? 0 : -16 }, { autoAlpha: 1, x: 0, duration: 0.05 }, s)
        .to(el, { '--active': 1, duration: 0.04 }, s)
        .to(el, { '--active': 0, duration: 0.04 }, e + 0.12)
    })
    tl.to(q('.stage__copy'), { autoAlpha: 0, y: reduced ? 0 : -40, duration: 0.06 }, 0.93)
  })

  return (
    <section className="stage stage--technology" id="technology" ref={root} aria-labelledby="technology-title">
      <div className="stage__sticky">
        <div className="stage__scrim" aria-hidden="true" />
        <div className="stage__copy container">
          <p className="stage__eyebrow">Tyre Technology</p>
          <h2 className="stage__title" id="technology-title">
            <span className="stage__mask"><span className="stage__line">Built with</span></span>
            <span className="stage__mask"><span className="stage__line">Innovation</span></span>
          </h2>
          <span className="stage__bar" />
          <ol className="tech__list">
            {features.map((f, i) => (
              <li className="tech__item" key={f.anchor}>
                <span className="tech__num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{f.title}</strong>
                  <span>{f.text}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <Callouts items={callouts} progressRef={progress} />
      </div>
    </section>
  )
}
