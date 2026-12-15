import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

/**
 * Registered route for a page that has not been built yet. Honest about it, and keeps
 * links such as "View Details" from 404-ing while the catalogue pages are developed.
 */
export default function PagePlaceholder({ title }) {
  const { slug } = useParams()
  useEffect(() => {
    window.scrollTo(0, 0)
    document.documentElement.classList.add('tyre-ready')
  }, [])
  return (
    <>
      <Navbar />
      <main className="placeholder-page">
        <div className="container">
          <p className="eyebrow">Coming soon</p>
          <h1 className="section-title">{title}</h1>
          {slug && <p className="section-lead">Product: {slug}</p>}
          <p className="section-lead">This page is planned for the next phase of the website.</p>
          <Link className="btn btn--outline" to="/">
            Back to home
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
