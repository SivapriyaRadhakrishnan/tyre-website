/**
 * Tyre categories shown on the homepage.
 *
 * `image` is optional: provide `{ avif, webp, fallback, alt }` paths (e.g. in /public/images/categories/)
 * and the card renders a responsive <picture>. Until real photography is supplied, each card renders
 * a vector tread graphic matching its `tread` pattern.
 */
export const categories = [
  {
    slug: 'passenger-car',
    name: 'Passenger Car',
    blurb: 'Quiet, precise and efficient tyres for everyday driving and spirited touring.',
    tread: 'touring',
    image: null,
  },
  {
    slug: 'suv-4x4',
    name: 'SUV & 4x4',
    blurb: 'Confident on-road manners with the bite to go beyond the tarmac.',
    tread: 'allTerrain',
    image: null,
  },
  {
    slug: 'truck-bus',
    name: 'Truck & Bus',
    blurb: 'Long-haul durability, low rolling resistance and even wear under heavy loads.',
    tread: 'rib',
    image: null,
  },
  {
    slug: 'agricultural',
    name: 'Agricultural',
    blurb: 'Deep-lug traction and soil protection for tractors and farm implements.',
    tread: 'agri',
    image: null,
  },
  {
    slug: 'off-road-otr',
    name: 'Off-Road / OTR',
    blurb: 'Cut-resistant compounds and massive lugs for mining and construction.',
    tread: 'otr',
    image: null,
  },
]
