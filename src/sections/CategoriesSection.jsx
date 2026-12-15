import { useRef } from 'react'
import { useReveal } from '../animations/hooks'
import { categories } from '../data/categories'
import TreadGraphic from '../components/TreadGraphic'
import ResponsiveImage from '../components/ResponsiveImage'
import { ArrowRight } from '../components/Icons'

export default function CategoriesSection() {
  const root = useRef()
  useReveal(root)

  return (
    <section className="section categories" id="categories" ref={root} aria-labelledby="categories-title">
      <div className="container categories__layout">
        <div className="categories__spacer" aria-hidden="true" />
        <div className="categories__content">
          <p className="eyebrow" data-reveal>
            The Range
          </p>
          <h2 className="section-title" id="categories-title" data-reveal>
            A tyre for <em>every</em> road
          </h2>
          <p className="section-lead" data-reveal>
            From city commutes to open-pit mines, every category is engineered around how and where it works.
          </p>

          <ul className="cat-list">
            {categories.map((c, i) => (
              <li key={c.slug} id={`cat-${c.slug}`} data-reveal data-reveal-delay={i * 0.06}>
                <a className="cat-card" href="#products">
                  <span className="cat-card__index">{String(i + 1).padStart(2, '0')}</span>
                  <span className="cat-card__media">
                    {c.image ? <ResponsiveImage image={c.image} sizes="120px" /> : <TreadGraphic tread={c.tread} />}
                  </span>
                  <span className="cat-card__body">
                    <span className="cat-card__name">{c.name}</span>
                    <span className="cat-card__blurb">{c.blurb}</span>
                  </span>
                  <span className="cat-card__arrow">
                    <ArrowRight />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
