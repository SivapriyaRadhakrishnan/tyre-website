import { useEffect, useState } from 'react'
import { ScrollTrigger } from '../animations/scrollController'

/** Right-hand chapter navigation (as in the reference). */
export default function SectionDots({ sections }) {
  const [active, setActive] = useState(sections[0]?.id)

  useEffect(() => {
    const triggers = sections.map(({ id }) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => self.isActive && setActive(id),
      }),
    )
    return () => triggers.forEach((t) => t.kill())
  }, [sections])

  return (
    <nav className="dots" aria-label="Page sections">
      {sections.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          className={`dots__dot ${active === id ? 'is-active' : ''}`}
          aria-label={label}
          aria-current={active === id ? 'true' : undefined}
        >
          <span className="dots__label">{label}</span>
        </a>
      ))}
    </nav>
  )
}
