import { useEffect, useRef, useState } from 'react'
import Logo from './Logo'
import { ArrowRight, ChevronDown, MenuIcon } from './Icons'
import { enquiryHref, navLinks } from '../config/site'
import { categories } from '../data/categories'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const dropdownRef = useRef()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the dropdown on outside click / Escape.
  useEffect(() => {
    if (!productsOpen && !menuOpen) return
    const onDown = (e) => {
      if (!dropdownRef.current?.contains(e.target)) setProductsOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setProductsOpen(false)
        setMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [productsOpen, menuOpen])

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen)
  }, [menuOpen])

  const close = () => {
    setMenuOpen(false)
    setProductsOpen(false)
  }

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''} ${menuOpen ? 'nav--open' : ''}`}>
      <div className="nav__inner">
        <a href="/#hero" className="nav__logo" aria-label="Home" onClick={close}>
          <Logo />
        </a>

        <nav className="nav__links" aria-label="Primary">
          <div className="nav__dropdown" ref={dropdownRef}>
            <button
              type="button"
              className="nav__link nav__dropdown-toggle"
              aria-expanded={productsOpen}
              aria-controls="products-menu"
              onClick={() => setProductsOpen((v) => !v)}
            >
              Products <ChevronDown />
            </button>
            <div id="products-menu" className={`nav__menu ${productsOpen ? 'is-open' : ''}`}>
              {categories.map((c) => (
                <a key={c.slug} href={`/#cat-${c.slug}`} onClick={close}>
                  {c.name}
                </a>
              ))}
              <a className="nav__menu-all" href="/#products" onClick={close}>
                Featured tyres <ArrowRight />
              </a>
            </div>
          </div>
          {navLinks.map((l) => (
            <a key={l.href} className="nav__link" href={l.href} onClick={close}>
              {l.label}
            </a>
          ))}
          <a className="btn btn--solid nav__mobile-cta" href={enquiryHref()} onClick={close}>
            Enquire Now <ArrowRight />
          </a>
        </nav>

        <a className="btn btn--outline nav__cta" href={enquiryHref()}>
          Enquire Now <ArrowRight />
        </a>

        <button
          type="button"
          className="nav__burger"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <MenuIcon open={menuOpen} />
        </button>
      </div>
    </header>
  )
}
