import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useReveal } from '../animations/hooks'
import { featuredProducts } from '../data/products'
import ProductCard from '../components/ProductCard'
import { ArrowRight } from '../components/Icons'

export default function FeaturedProductsSection() {
  const root = useRef()
  useReveal(root)

  return (
    <section className="section products" id="products" ref={root} aria-labelledby="products-title">
      <div className="container">
        <header className="section-head">
          <div>
            <p className="eyebrow" data-reveal>
              Featured Tyres
            </p>
            <h2 className="section-title" id="products-title" data-reveal>
              Engineered to <em>lead</em>
            </h2>
          </div>
          <Link className="text-link" to="/products" data-reveal>
            View all products <ArrowRight />
          </Link>
        </header>

        <div className="product-grid">
          {featuredProducts.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
