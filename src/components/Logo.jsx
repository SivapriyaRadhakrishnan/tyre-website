import { site } from '../config/site'

/** Slanted "N" mark + wordmark. PLACEHOLDER until the client's logo files are supplied. */
export default function Logo({ className = '' }) {
  return (
    <span className={`logo ${className}`}>
      <svg className="logo__mark" viewBox="0 0 48 36" aria-hidden="true">
        <path d="M2 34 L12 2 H20 L28 22 L34 2 H46 L36 34 H28 L20 14 L14 34 Z" fill="currentColor" />
      </svg>
      <span className="logo__word">{site.brand}</span>
    </span>
  )
}
