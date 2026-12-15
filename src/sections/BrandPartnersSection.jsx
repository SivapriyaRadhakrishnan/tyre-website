import { useRef } from 'react'
import { useReveal } from '../animations/hooks'
import { partners } from '../data/partners'

function Mark({ partner }) {
  return partner.logo ? (
    <img src={partner.logo} alt={partner.name} loading="lazy" decoding="async" />
  ) : (
    <span className="partner__word">{partner.mark}</span>
  )
}

export default function BrandPartnersSection() {
  const root = useRef()
  useReveal(root)
  // Duplicated once for a seamless marquee loop; the copy is hidden from assistive tech.
  return (
    <section className="section partners" id="partners" ref={root} aria-labelledby="partners-title">
      <div className="container">
        <p className="eyebrow" data-reveal>
          Brand Partners
        </p>
        <h2 className="section-title section-title--sm" id="partners-title" data-reveal>
          Trusted by the brands that move the world
        </h2>
      </div>
      <div className="marquee" data-reveal>
        <ul className="marquee__track">
          {partners.map((p) => (
            <li className="partner" key={p.name}>
              <Mark partner={p} />
            </li>
          ))}
          {partners.map((p) => (
            <li className="partner" key={`${p.name}-dup`} aria-hidden="true">
              <Mark partner={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
