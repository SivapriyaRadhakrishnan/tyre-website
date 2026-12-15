/**
 * Vector stand-in imagery: a tyre seen tread-on, with a pattern per category.
 * Used until real product photography is supplied (see data/*.js `image`).
 */
import { useId } from 'react'

const patterns = {
  // Passenger touring: 4 circumferential grooves + angled sipes
  touring: (
    <>
      <rect width="100" height="40" fill="#151515" />
      {[18, 38, 62, 82].map((x) => (
        <rect key={x} x={x - 2.5} width="5" height="40" fill="#050505" />
      ))}
      {[0, 20].map((y) => (
        <g key={y} stroke="#050505" strokeWidth="2.2">
          <line x1="0" y1={y + 6} x2="15" y2={y + 12} />
          <line x1="21" y1={y + 2} x2="35" y2={y + 10} />
          <line x1="41" y1={y + 4} x2="59" y2={y + 4} />
          <line x1="65" y1={y + 10} x2="79" y2={y + 2} />
          <line x1="85" y1={y + 12} x2="100" y2={y + 6} />
        </g>
      ))}
    </>
  ),
  // All-terrain: staggered chunky blocks
  allTerrain: (
    <>
      <rect width="100" height="40" fill="#050505" />
      {[
        [2, 2, 22, 15], [28, 6, 18, 14], [52, 2, 18, 15], [76, 6, 22, 14],
        [2, 22, 18, 15], [24, 24, 22, 14], [50, 22, 22, 15], [76, 24, 22, 14],
      ].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="2" fill="#161616" />
      ))}
    </>
  ),
  // Truck rib: straight ribs with zig-zag grooves
  rib: (
    <>
      <rect width="100" height="40" fill="#161616" />
      {[16, 33, 50, 67, 84].map((x) => (
        <path key={x} d={`M${x} 0 l3 5 l-3 5 l3 5 l-3 5 l3 5 l-3 5 l3 5 l-3 5`} stroke="#050505" strokeWidth="4" fill="none" />
      ))}
    </>
  ),
  // Agricultural: deep chevron lugs
  agri: (
    <>
      <rect width="100" height="40" fill="#050505" />
      <path d="M0 16 L50 2 L100 16 L100 26 L50 12 L0 26 Z" fill="#171717" />
      <path d="M0 36 L50 22 L100 36 L100 46 L50 32 L0 46 Z" fill="#171717" />
      <path d="M0 -4 L50 -18 L100 -4 L100 6 L50 -8 L0 6 Z" fill="#171717" />
    </>
  ),
  // OTR: massive lug blocks
  otr: (
    <>
      <rect width="100" height="40" fill="#040404" />
      <rect x="2" y="3" width="44" height="15" rx="3" fill="#171717" />
      <rect x="54" y="3" width="44" height="15" rx="3" fill="#171717" />
      <rect x="20" y="22" width="60" height="15" rx="3" fill="#171717" />
    </>
  ),
}

export default function TreadGraphic({ tread = 'touring', className = '' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`tread-graphic ${className}`} viewBox="0 0 160 240" role="img" aria-label="Tyre tread illustration">
      <defs>
        <pattern id={`p-${id}`} width="100" height="40" patternUnits="userSpaceOnUse" patternTransform="translate(30 0)">
          {patterns[tread] ?? patterns.touring}
        </pattern>
        <linearGradient id={`shade-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.95" />
          <stop offset="0.18" stopColor="#000" stopOpacity="0.4" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="0.82" stopColor="#000" stopOpacity="0.4" />
          <stop offset="1" stopColor="#000" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`vert-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.9" />
          <stop offset="0.2" stopColor="#000" stopOpacity="0" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`rim-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff1f2d" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ff1f2d" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff1f2d" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`clip-${id}`}>
          <rect x="30" y="8" width="100" height="224" rx="26" />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip-${id})`}>
        <rect x="30" y="8" width="100" height="224" fill={`url(#p-${id})`} />
        <rect x="30" y="8" width="100" height="224" fill={`url(#shade-${id})`} />
        <rect x="30" y="8" width="100" height="224" fill={`url(#vert-${id})`} />
      </g>
      <rect x="127" y="40" width="2.5" height="160" rx="1.2" fill={`url(#rim-${id})`} />
    </svg>
  )
}
