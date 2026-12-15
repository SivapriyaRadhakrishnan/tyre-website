import { useRef } from 'react'
import { useReveal } from '../animations/hooks'
import { about } from '../data/about'

export default function AboutSection() {
  const root = useRef()
  useReveal(root)

  return (
    <section className="section about" id="about" ref={root} aria-labelledby="about-title">
      <div className="container about__layout">
        <div className="about__content">
          <p className="eyebrow" data-reveal>
            About Us
          </p>
          <h2 className="section-title" id="about-title" data-reveal>
            Driven by innovation.
            <br />
            <em>Built for every journey.</em>
          </h2>
          {about.paragraphs.map((p, i) => (
            <p className="section-lead" key={i} data-reveal>
              {p}
            </p>
          ))}
          <dl className="stats">
            {about.stats.map((s) => (
              <div className="stat" key={s.label} data-reveal>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
