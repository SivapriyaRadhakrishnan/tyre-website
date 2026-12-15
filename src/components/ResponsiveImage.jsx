/**
 * Lazy, modern-format image: <picture> with AVIF → WebP → fallback sources.
 * image = { avif?, webp?, fallback, alt, width?, height? }
 */
export default function ResponsiveImage({ image, className = '', sizes = '(max-width: 768px) 100vw, 33vw' }) {
  return (
    <picture className={className}>
      {image.avif && <source type="image/avif" srcSet={image.avif} sizes={sizes} />}
      {image.webp && <source type="image/webp" srcSet={image.webp} sizes={sizes} />}
      <img
        src={image.fallback}
        alt={image.alt ?? ''}
        width={image.width}
        height={image.height}
        loading="lazy"
        decoding="async"
      />
    </picture>
  )
}
