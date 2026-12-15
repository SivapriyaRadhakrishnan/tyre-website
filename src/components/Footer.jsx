import Logo from './Logo'
import { enquiryHref, navLinks, site } from '../config/site'
import { categories } from '../data/categories'

export default function Footer() {
  const socials = site.social.filter((s) => s.href)
  return (
    <footer className="footer" id="site-footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <Logo />
          <p>{site.tagline}</p>
          <a className="btn btn--outline" href={enquiryHref()}>
            Enquire Now
          </a>
        </div>

        <nav className="footer__col" aria-label="Footer navigation">
          <h4>Navigate</h4>
          <a href="/#hero">Home</a>
          <a href="/#products">Products</a>
          {navLinks.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        <nav className="footer__col" aria-label="Tyre categories">
          <h4>Categories</h4>
          {categories.map((c) => (
            <a key={c.slug} href={`/#cat-${c.slug}`}>
              {c.name}
            </a>
          ))}
        </nav>

        <div className="footer__col">
          <h4>Contact</h4>
          <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
          <a href={`tel:${site.contact.phoneHref}`}>{site.contact.phone}</a>
          <address>
            {site.contact.address.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
          <span className="footer__muted">{site.contact.hours}</span>
        </div>
      </div>

      <div className="footer__bar">
        <span>
          © {new Date().getFullYear()} {site.brand}. All rights reserved.
        </span>
        {socials.length > 0 ? (
          <div className="footer__social">
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer noopener">
                {s.label}
              </a>
            ))}
          </div>
        ) : (
          import.meta.env.DEV && <span className="footer__muted">Dev note: add social URLs in src/config/site.js</span>
        )}
      </div>
    </footer>
  )
}
