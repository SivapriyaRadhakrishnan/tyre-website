/** Small inline icons (stroke = currentColor). */
export const ArrowRight = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
)

export const ChevronDown = (props) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M6 9l6 6 6-6" />
  </svg>
)

export const MouseIcon = (props) => (
  <svg viewBox="0 0 24 36" width="20" height="30" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" {...props}>
    <rect x="1.5" y="1.5" width="21" height="33" rx="10.5" />
    <line className="mouse-wheel" x1="12" y1="8" x2="12" y2="13" strokeLinecap="round" strokeWidth="2" />
  </svg>
)

export const MenuIcon = ({ open, ...props }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" {...props}>
    {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
  </svg>
)
