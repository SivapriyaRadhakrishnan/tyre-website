import { Link } from 'react-router-dom'
import TreadGraphic from './TreadGraphic'
import ResponsiveImage from './ResponsiveImage'
import { ArrowRight } from './Icons'

export default function ProductCard({ product, index }) {
  return (
    <article className="product-card" data-reveal data-reveal-delay={(index % 3) * 0.08}>
      <div className="product-card__media">
        {product.image ? (
          <ResponsiveImage image={product.image} />
        ) : (
          <TreadGraphic tread={product.tread} />
        )}
        <span className="product-card__category">{product.category}</span>
      </div>
      <div className="product-card__body">
        <span className="product-card__brand">{product.brand}</span>
        <h3 className="product-card__name">{product.name}</h3>
        <dl className="product-card__spec">
          <div>
            <dt>Size</dt>
            <dd>{product.size}</dd>
          </div>
        </dl>
        <Link className="product-card__cta" to={`/products/${product.slug}`}>
          View Details <ArrowRight />
        </Link>
      </div>
    </article>
  )
}
